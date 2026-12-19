const { getRegionById, REGIONS } = require('../data/regions');

const WEATHER_TTL_MS = 15 * 60 * 1000;
const weatherCache = new Map();

const WMO_LABELS = {
  0: { label: 'Ochiq havo', icon: 'sun' },
  1: { label: 'Asosan ochiq', icon: 'sun-cloud' },
  2: { label: 'Qisman bulutli', icon: 'cloud-sun' },
  3: { label: 'Bulutli', icon: 'cloud' },
  45: { label: 'Tuman', icon: 'fog' },
  48: { label: 'Qirovli tuman', icon: 'fog' },
  51: { label: 'Yengil mayda yomg‘ir', icon: 'drizzle' },
  53: { label: 'Mayda yomg‘ir', icon: 'drizzle' },
  55: { label: 'Kuchli mayda yomg‘ir', icon: 'rain' },
  61: { label: 'Yengil yomg‘ir', icon: 'rain' },
  63: { label: 'Yomg‘ir', icon: 'rain' },
  65: { label: 'Kuchli yomg‘ir', icon: 'rain' },
  71: { label: 'Yengil qor', icon: 'snow' },
  73: { label: 'Qor', icon: 'snow' },
  75: { label: 'Kuchli qor', icon: 'snow' },
  77: { label: 'Qor donalari', icon: 'snow' },
  80: { label: 'Qisqa muddatli yomg‘ir', icon: 'rain' },
  81: { label: 'Jala yomg‘ir', icon: 'rain' },
  82: { label: 'Kuchli jala', icon: 'storm' },
  85: { label: 'Qor yog‘ishi', icon: 'snow' },
  86: { label: 'Kuchli qor yog‘ishi', icon: 'snow' },
  95: { label: 'Momaqaldiroq', icon: 'storm' },
  96: { label: 'Do‘lli momaqaldiroq', icon: 'storm' },
  99: { label: 'Kuchli do‘l va chaqmoq', icon: 'storm' }
};

function describeWmo(code) {
  return WMO_LABELS[code] || { label: 'O‘zgaruvchan havo', icon: 'cloud-sun' };
}

function buildFallbackWeather(locationName, lat, lon) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const isWinter = month === 12 || month <= 2;
  const baseTemp = isWinter ? 4 : month >= 6 && month <= 8 ? 31 : 18;
  const wmoCode = isWinter ? 2 : 0;
  const desc = describeWmo(wmoCode);

  const hourly = Array.from({ length: 8 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 3600000);
    const hour = String(d.getHours()).padStart(2, '0') + ':00';
    const delta = Math.round(Math.sin((d.getHours() - 6) * (Math.PI / 12)) * 3);
    return {
      time: hour,
      temp: baseTemp + delta,
      code: wmoCode,
      icon: desc.icon,
      precipProb: isWinter ? 20 : 5
    };
  });

  const daily = Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 86400000);
    return {
      date: d.toISOString().slice(0, 10),
      tempMax: baseTemp + 4 - (idx % 2),
      tempMin: baseTemp - 5 + (idx % 2),
      code: wmoCode,
      label: desc.label,
      icon: desc.icon,
      precipProbMax: isWinter ? 25 : 5
    };
  });

  return {
    source: 'fallback',
    location: { name: locationName, lat, lon },
    current: {
      temp: baseTemp,
      feelsLike: baseTemp - 1,
      humidity: isWinter ? 64 : 42,
      windSpeed: 11,
      pressure: 1018,
      isDay: now.getHours() >= 6 && now.getHours() <= 18,
      code: wmoCode,
      label: desc.label,
      icon: desc.icon
    },
    hourly,
    daily
  };
}

async function getWeather({ regionId, lat, lon, name }) {
  const region = getRegionById(regionId);
  const targetLat = lat !== undefined ? Number(lat) : region.lat;
  const targetLon = lon !== undefined ? Number(lon) : region.lon;
  const locationName = name || region.shortName;

  const cacheKey = `${targetLat.toFixed(2)}:${targetLon.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < WEATHER_TTL_MS) {
    return {
      ...cached.data,
      location: { ...cached.data.location, name: locationName }
    };
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure` +
    `&hourly=temperature_2m,weather_code,precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max` +
    `&timezone=auto&forecast_days=5`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Open-Meteo status ${res.status}`);
    const json = await res.json();

    const cur = json.current;
    const curDesc = describeWmo(cur.weather_code);

    const nowMs = Date.now();
    const hourlyTimes = json.hourly?.time || [];
    let startIdx = hourlyTimes.findIndex((t) => new Date(t).getTime() >= nowMs - 3600000);
    if (startIdx < 0) startIdx = 0;

    const hourly = hourlyTimes.slice(startIdx, startIdx + 10).map((t, i) => {
      const idx = startIdx + i;
      const code = json.hourly.weather_code[idx];
      const info = describeWmo(code);
      return {
        time: t.slice(11, 16),
        temp: Math.round(json.hourly.temperature_2m[idx]),
        code,
        icon: info.icon,
        precipProb: json.hourly.precipitation_probability?.[idx] ?? 0
      };
    });

    const daily = (json.daily?.time || []).map((date, idx) => {
      const code = json.daily.weather_code[idx];
      const info = describeWmo(code);
      return {
        date,
        tempMax: Math.round(json.daily.temperature_2m_max[idx]),
        tempMin: Math.round(json.daily.temperature_2m_min[idx]),
        code,
        label: info.label,
        icon: info.icon,
        precipProbMax: json.daily.precipitation_probability_max?.[idx] ?? 0,
        sunrise: json.daily.sunrise?.[idx]?.slice(11, 16),
        sunset: json.daily.sunset?.[idx]?.slice(11, 16)
      };
    });

    const data = {
      source: 'live',
      location: {
        name: locationName,
        lat: targetLat,
        lon: targetLon,
        timezone: json.timezone
      },
      current: {
        temp: Math.round(cur.temperature_2m),
        feelsLike: Math.round(cur.apparent_temperature),
        humidity: Math.round(cur.relative_humidity_2m),
        windSpeed: Math.round(cur.wind_speed_10m),
        pressure: Math.round(cur.surface_pressure || 1015),
        isDay: cur.is_day === 1,
        code: cur.weather_code,
        label: curDesc.label,
        icon: curDesc.icon
      },
      hourly,
      daily
    };

    weatherCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  } catch {
    return buildFallbackWeather(locationName, targetLat, targetLon);
  }
}

async function searchCities(query) {
  const q = String(query || '').trim();
  if (!q) {
    return REGIONS.map((r) => ({
      id: r.id,
      name: r.shortName,
      sublabel: r.name,
      lat: r.lat,
      lon: r.lon,
      regionId: r.id
    }));
  }

  const localMatches = REGIONS.filter(
    (r) =>
      r.name.toLowerCase().includes(q.toLowerCase()) ||
      r.shortName.toLowerCase().includes(q.toLowerCase())
  ).map((r) => ({
    id: r.id,
    name: r.shortName,
    sublabel: r.name,
    lat: r.lat,
    lon: r.lon,
    regionId: r.id
  }));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return localMatches;
    const json = await res.json();
    const remote = (json.results || []).map((item) => ({
      id: `geo-${item.id}`,
      name: item.name,
      sublabel: [item.admin1, item.country].filter(Boolean).join(', '),
      lat: item.latitude,
      lon: item.longitude,
      regionId: null
    }));

    const seen = new Set(localMatches.map((m) => m.name.toLowerCase()));
    return [
      ...localMatches,
      ...remote.filter((r) => !seen.has(r.name.toLowerCase()))
    ].slice(0, 8);
  } catch {
    return localMatches;
  }
}

module.exports = {
  getWeather,
  searchCities
};
