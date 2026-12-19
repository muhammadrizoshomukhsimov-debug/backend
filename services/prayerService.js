const fs = require('fs');
const path = require('path');
const { getRegionById } = require('../data/regions');

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const prayerCache = new Map();
const overpassCache = new Map();

const CUSTOM_MOSQUES_FILE = path.join(__dirname, '..', 'data', 'customMosques.json');

function loadCustomMosques() {
  try {
    if (!fs.existsSync(CUSTOM_MOSQUES_FILE)) return [];
    const raw = fs.readFileSync(CUSTOM_MOSQUES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomMosques(list) {
  try {
    fs.writeFileSync(CUSTOM_MOSQUES_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (err) {
    console.error('Custom masjid saqlashda xatolik:', err.message);
  }
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseMinutes(hhmm) {
  const clean = String(hhmm || '00:00').split(' ')[0];
  const [h, m] = clean.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatMinutes(totalMinutes) {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function addMinutesToTime(hhmm, deltaMinutes) {
  return formatMinutes(parseMinutes(hhmm) + Number(deltaMinutes || 0));
}

function getDatePartsInTimezone(timezone) {
  const now = new Date();
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'Asia/Tashkent',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      weekday: 'short'
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(now).map((p) => [p.type, p.value])
    );
    return {
      day: Number(parts.day),
      month: Number(parts.month),
      year: Number(parts.year),
      hour: Number(parts.hour === '24' ? '0' : parts.hour),
      minute: Number(parts.minute),
      second: Number(parts.second),
      weekday: parts.weekday,
      aladhanDate: `${parts.day}-${parts.month}-${parts.year}`,
      isoDate: `${parts.year}-${parts.month}-${parts.day}`
    };
  } catch {
    return {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
      weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()],
      aladhanDate: `${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}`,
      isoDate: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
    };
  }
}

/**
 * Deterministic astronomical prayer time fallback (Hanafi Asr, 18°/17° Fajr/Isha)
 * used only when external AlAdhan API is unavailable.
 */
function calculateFallbackTimings(lat, lon, dateParts, timezoneOffsetHours = 5) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const startOfYear = Date.UTC(dateParts.year, 0, 0);
  const current = Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day);
  const dayOfYear = Math.floor((current - startOfYear) / 86400000);

  const g = (2 * Math.PI * (dayOfYear - 1)) / 365;
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));

  const solarNoonMin = 720 - 4 * lon - eqTime + timezoneOffsetHours * 60;

  function hourAngleMinutes(angleDeg) {
    const cosH =
      (Math.sin(angleDeg * rad) - Math.sin(lat * rad) * Math.sin(decl)) /
      (Math.cos(lat * rad) * Math.cos(decl));
    const clamped = Math.max(-0.999, Math.min(0.999, cosH));
    return (Math.acos(clamped) * deg) / 15 * 60;
  }

  const sunriseDiff = hourAngleMinutes(-0.833);
  const fajrDiff = hourAngleMinutes(-16.0);
  const ishaDiff = hourAngleMinutes(-15.5);

  const asrShadowFactor = 2; // Hanafi
  const asrAlt = Math.atan(1 / (asrShadowFactor + Math.tan(Math.abs(lat * rad - decl)))) * deg;
  const asrDiff = hourAngleMinutes(asrAlt);

  return {
    bomdod: formatMinutes(solarNoonMin - fajrDiff),
    quyosh: formatMinutes(solarNoonMin - sunriseDiff),
    peshin: formatMinutes(solarNoonMin + 5),
    asr: formatMinutes(solarNoonMin + asrDiff),
    shom: formatMinutes(solarNoonMin + sunriseDiff + 3),
    xufton: formatMinutes(solarNoonMin + ishaDiff)
  };
}

async function fetchLivePrayerTimings(lat, lon, timezone, dateParts) {
  const cacheKey = `${lat.toFixed(3)}:${lon.toFixed(3)}:${dateParts.aladhanDate}`;
  const cached = prayerCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const url = `https://api.aladhan.com/v1/timings/${dateParts.aladhanDate}?latitude=${lat}&longitude=${lon}&method=3&school=1&timezonestring=${encodeURIComponent(timezone || 'Asia/Tashkent')}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`AlAdhan status ${res.status}`);
    const json = await res.json();
    const t = json?.data?.timings;
    if (!t) throw new Error('AlAdhan invalid response');

    const clean = (val) => String(val).split(' ')[0];
    const data = {
      source: 'live',
      hijriDate: json?.data?.date?.hijri
        ? `${json.data.date.hijri.day} ${json.data.date.hijri.month?.en || ''}, ${json.data.date.hijri.year}`
        : null,
      timings: {
        bomdod: clean(t.Fajr),
        quyosh: clean(t.Sunrise),
        peshin: clean(t.Dhuhr),
        asr: clean(t.Asr),
        shom: clean(t.Maghrib),
        xufton: clean(t.Isha)
      }
    };
    prayerCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  } catch {
    const fallbackTimings = calculateFallbackTimings(lat, lon, dateParts, 5);
    const data = {
      source: 'calculated',
      hijriDate: null,
      timings: fallbackTimings
    };
    prayerCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  }
}

async function fetchNearbyOverpassMosques(lat, lon) {
  const cacheKey = `${lat.toFixed(2)}:${lon.toFixed(2)}`;
  const cached = overpassCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const query = `[out:json][timeout:4];(node["amenity"="place_of_worship"]["religion"="muslim"](around:7000,${lat},${lon});way["amenity"="place_of_worship"]["religion"="muslim"](around:7000,${lat},${lon}););out center 12;`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) return [];
    const json = await res.json();
    const elements = Array.isArray(json?.elements) ? json.elements : [];

    const mapped = elements
      .filter((el) => el.tags && (el.tags['name:uz'] || el.tags.name))
      .slice(0, 8)
      .map((el) => {
        const mLat = el.lat ?? el.center?.lat ?? lat;
        const mLon = el.lon ?? el.center?.lon ?? lon;
        return {
          id: `osm-${el.id}`,
          name: el.tags['name:uz'] || el.tags.name,
          district: el.tags['addr:district'] || el.tags['addr:city'] || 'Yaqin atrof',
          address: el.tags['addr:street']
            ? `${el.tags['addr:street']} ${el.tags['addr:housenumber'] || ''}`.trim()
            : 'OpenStreetMap xaritasi orqali topilgan',
          lat: mLat,
          lon: mLon,
          type: 'Hududiy masjid (OSM)',
          khutbaTime: '12:35',
          jumaTime: '13:05',
          iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
          amenities: ['Tahoratxona'],
          note: 'Jamoat vaqti standart hududiy jadval asosida hisoblangan; mahalliy farqlar bo‘lishi mumkin.',
          fromOsm: true
        };
      });

    overpassCache.set(cacheKey, { ts: Date.now(), data: mapped });
    return mapped;
  } catch {
    return [];
  }
}

const PRAYER_META = [
  { key: 'bomdod', label: 'Bomdod', arabic: 'Fajr', hasJamoat: true },
  { key: 'quyosh', label: 'Quyosh', arabic: 'Shuruq', hasJamoat: false },
  { key: 'peshin', label: 'Peshin', arabic: 'Dhuhr', hasJamoat: true },
  { key: 'asr', label: 'Asr', arabic: 'Asr', hasJamoat: true },
  { key: 'shom', label: 'Shom', arabic: 'Maghrib', hasJamoat: true },
  { key: 'xufton', label: 'Xufton', arabic: 'Isha', hasJamoat: true }
];

function computeNextPrayer(schedule, nowMinutes) {
  for (const item of schedule) {
    const azonMin = parseMinutes(item.azon);
    if (azonMin > nowMinutes) {
      return {
        key: item.key,
        label: item.label,
        type: 'azon',
        time: item.azon,
        jamoatTime: item.jamoat,
        minutesLeft: azonMin - nowMinutes
      };
    }
    if (item.hasJamoat && item.jamoat) {
      const jamoatMin = parseMinutes(item.jamoat);
      if (jamoatMin > nowMinutes) {
        return {
          key: item.key,
          label: item.label,
          type: 'jamoat',
          time: item.jamoat,
          jamoatTime: item.jamoat,
          minutesLeft: jamoatMin - nowMinutes
        };
      }
    }
  }

  const first = schedule[0];
  const tomorrowMin = parseMinutes(first.azon) + 1440;
  return {
    key: first.key,
    label: first.label,
    type: 'azon',
    time: first.azon,
    jamoatTime: first.jamoat,
    minutesLeft: tomorrowMin - nowMinutes
  };
}

function enrichMosqueSchedule(mosque, timings, dateParts) {
  const offsets = mosque.iqamatOffsets || {
    bomdod: 25,
    peshin: 20,
    asr: 15,
    shom: 5,
    xufton: 15
  };

  const schedule = PRAYER_META.map((meta) => {
    const azon = timings[meta.key];
    const offset = meta.hasJamoat ? (offsets[meta.key] ?? 15) : 0;
    const jamoat = meta.hasJamoat ? addMinutesToTime(azon, offset) : null;
    return {
      key: meta.key,
      label: meta.label,
      arabic: meta.arabic,
      hasJamoat: meta.hasJamoat,
      azon,
      jamoat,
      offsetMinutes: offset
    };
  });

  const nowMinutes = dateParts.hour * 60 + dateParts.minute;
  const nextPrayer = computeNextPrayer(schedule, nowMinutes);

  return {
    ...mosque,
    isFriday: dateParts.weekday === 'Fri',
    schedule,
    nextPrayer
  };
}

async function getPrayerAndMosqueData({ regionId, mosqueId, lat, lon, includeNearby }) {
  const region = getRegionById(regionId);
  const targetLat = lat !== undefined ? Number(lat) : region.lat;
  const targetLon = lon !== undefined ? Number(lon) : region.lon;
  const dateParts = getDatePartsInTimezone(region.timezone);

  const liveData = await fetchLivePrayerTimings(targetLat, targetLon, region.timezone, dateParts);
  const customMosques = loadCustomMosques().filter((m) => m.regionId === region.id);

  let mosques = [...region.mosques, ...customMosques];

  if (includeNearby) {
    const osmMosques = await fetchNearbyOverpassMosques(targetLat, targetLon);
    const existingNames = new Set(mosques.map((m) => m.name.toLowerCase()));
    for (const osm of osmMosques) {
      if (!existingNames.has(osm.name.toLowerCase())) {
        mosques.push({ ...osm, regionId: region.id });
      }
    }
  }

  const enrichedMosques = mosques.map((m) =>
    enrichMosqueSchedule(m, liveData.timings, dateParts)
  );

  const selectedMosque =
    enrichedMosques.find((m) => m.id === mosqueId) || enrichedMosques[0] || null;

  return {
    region: {
      id: region.id,
      name: region.name,
      shortName: region.shortName,
      lat: targetLat,
      lon: targetLon,
      timezone: region.timezone
    },
    date: {
      iso: dateParts.isoDate,
      weekday: dateParts.weekday,
      isFriday: dateParts.weekday === 'Fri',
      currentTime: `${pad2(dateParts.hour)}:${pad2(dateParts.minute)}`,
      hijri: liveData.hijriDate
    },
    source: liveData.source,
    regionTimings: PRAYER_META.map((meta) => ({
      key: meta.key,
      label: meta.label,
      arabic: meta.arabic,
      time: liveData.timings[meta.key]
    })),
    selectedMosque,
    mosques: enrichedMosques
  };
}

function addCustomMosque(payload) {
  const region = getRegionById(payload.regionId);
  const customList = loadCustomMosques();
  const newMosque = {
    id: `custom-${Date.now()}`,
    regionId: region.id,
    name: String(payload.name || '').trim(),
    district: String(payload.district || region.shortName).trim(),
    address: String(payload.address || 'Foydalanuvchi qo‘shgan manzil').trim(),
    lat: region.lat,
    lon: region.lon,
    type: 'Mahalla masjidi',
    khutbaTime: String(payload.khutbaTime || '12:35'),
    jumaTime: String(payload.jumaTime || '13:05'),
    iqamatOffsets: {
      bomdod: Number(payload.iqamatOffsets?.bomdod ?? 25),
      peshin: Number(payload.iqamatOffsets?.peshin ?? 20),
      asr: Number(payload.iqamatOffsets?.asr ?? 15),
      shom: Number(payload.iqamatOffsets?.shom ?? 5),
      xufton: Number(payload.iqamatOffsets?.xufton ?? 15)
    },
    amenities: ['Tahoratxona'],
    note: String(payload.note || 'Foydalanuvchi tomonidan qo‘shilgan jamoat jadvali.'),
    isCustom: true
  };
  customList.push(newMosque);
  saveCustomMosques(customList);
  return newMosque;
}

module.exports = {
  getPrayerAndMosqueData,
  addCustomMosque
};
