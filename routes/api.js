const express = require('express');
const { REGIONS } = require('../data/regions');
const { getPrayerAndMosqueData, addCustomMosque } = require('../services/prayerService');
const { getWeather, searchCities } = require('../services/weatherService');
const { getCurrencyRates, convertCurrency } = require('../services/currencyService');
const { verifyTelegramInitData } = require('../utils/telegramAuth');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'telegram-webapp-backend',
    timestamp: new Date().toISOString()
  });
});

router.get('/regions', (_req, res) => {
  res.json({
    regions: REGIONS.map((r) => ({
      id: r.id,
      name: r.name,
      shortName: r.shortName,
      lat: r.lat,
      lon: r.lon,
      timezone: r.timezone,
      mosqueCount: r.mosques.length
    }))
  });
});

router.get('/prayer', async (req, res) => {
  try {
    const { regionId = 'toshkent', mosqueId, lat, lon, nearby } = req.query;
    const data = await getPrayerAndMosqueData({
      regionId: String(regionId),
      mosqueId: mosqueId ? String(mosqueId) : undefined,
      lat: lat !== undefined ? Number(lat) : undefined,
      lon: lon !== undefined ? Number(lon) : undefined,
      includeNearby: nearby === '1' || nearby === 'true'
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Namoz vaqtlarini olishda xatolik', detail: err.message });
  }
});

router.get('/mosques', async (req, res) => {
  try {
    const { regionId = 'toshkent', q = '', nearby } = req.query;
    const data = await getPrayerAndMosqueData({
      regionId: String(regionId),
      includeNearby: nearby === '1' || nearby === 'true'
    });
    const query = String(q).trim().toLowerCase();
    const filtered = query
      ? data.mosques.filter(
          (m) =>
            m.name.toLowerCase().includes(query) ||
            m.district.toLowerCase().includes(query) ||
            m.address.toLowerCase().includes(query)
        )
      : data.mosques;
    res.json({
      region: data.region,
      date: data.date,
      mosques: filtered
    });
  } catch (err) {
    res.status(500).json({ error: 'Masjidlar ro‘yxatini olishda xatolik', detail: err.message });
  }
});

router.post('/mosques/custom', async (req, res) => {
  try {
    const { regionId, name } = req.body || {};
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Masjid nomini kamida 2 ta harf bilan kiriting' });
    }
    const created = addCustomMosque(req.body);
    const data = await getPrayerAndMosqueData({
      regionId: regionId || created.regionId,
      mosqueId: created.id
    });
    res.status(201).json({ created, prayerData: data });
  } catch (err) {
    res.status(500).json({ error: 'Masjid qo‘shishda xatolik', detail: err.message });
  }
});

router.get('/weather', async (req, res) => {
  try {
    const { regionId = 'toshkent', lat, lon, name } = req.query;
    const data = await getWeather({
      regionId: String(regionId),
      lat: lat !== undefined ? Number(lat) : undefined,
      lon: lon !== undefined ? Number(lon) : undefined,
      name: name ? String(name) : undefined
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Ob-havo ma’lumotini olishda xatolik', detail: err.message });
  }
});

router.get('/weather/search', async (req, res) => {
  try {
    const results = await searchCities(req.query.q || '');
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: 'Shaharlarni qidirishda xatolik', detail: err.message });
  }
});

router.get('/currency/rates', async (_req, res) => {
  try {
    const data = await getCurrencyRates();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Valyuta kurslarini olishda xatolik', detail: err.message });
  }
});

router.get('/currency/convert', async (req, res) => {
  try {
    const { amount = 1, from = 'USD', to = 'UZS' } = req.query;
    const data = await convertCurrency({
      amount: Number(amount),
      from: String(from),
      to: String(to)
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Valyuta konvertatsiyasida xatolik', detail: err.message });
  }
});

router.post('/telegram/verify', (req, res) => {
  const { initData } = req.body || {};
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    return res.json({
      verified: false,
      mode: 'preview',
      message: 'BOT_TOKEN sozlanmagan — Mini App preview rejimida ishlamoqda.'
    });
  }
  const result = verifyTelegramInitData(initData, botToken);
  res.json({
    verified: result.valid,
    user: result.user,
    reason: result.reason
  });
});

module.exports = router;
