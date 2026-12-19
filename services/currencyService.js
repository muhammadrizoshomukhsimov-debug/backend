const CURRENCY_TTL_MS = 15 * 60 * 1000;
let ratesCache = null;

const SUPPORTED_CURRENCIES = [
  { code: 'UZS', nameUz: 'O‘zbek so‘mi', symbol: 'so‘m', flag: '🇺🇿' },
  { code: 'USD', nameUz: 'AQSH dollari', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', nameUz: 'Yevro', symbol: '€', flag: '🇪🇺' },
  { code: 'RUB', nameUz: 'Rossiya rubli', symbol: '₽', flag: '🇷🇺' },
  { code: 'GBP', nameUz: 'Angliya funt sterlingi', symbol: '£', flag: '🇬🇧' },
  { code: 'TRY', nameUz: 'Turkiya lirasi', symbol: '₺', flag: '🇹🇷' },
  { code: 'KZT', nameUz: 'Qozog‘iston tengesi', symbol: '₸', flag: '🇰🇿' },
  { code: 'AED', nameUz: 'BAA dirhami', symbol: 'AED', flag: '🇦🇪' },
  { code: 'SAR', nameUz: 'Saudiya riyoli', symbol: 'SAR', flag: '🇸🇦' },
  { code: 'CNY', nameUz: 'Xitoy yuani', symbol: '¥', flag: '🇨🇳' },
  { code: 'KRW', nameUz: 'Koreya voni', symbol: '₩', flag: '🇰🇷' },
  { code: 'JPY', nameUz: 'Yaponiya iyenasi', symbol: '¥', flag: '🇯🇵' }
];

const FALLBACK_RATES_IN_UZS = {
  UZS: 1,
  USD: 12850,
  EUR: 13520,
  RUB: 128.4,
  GBP: 16210,
  TRY: 368.5,
  KZT: 24.8,
  AED: 3498.5,
  SAR: 3424.0,
  CNY: 1765.0,
  KRW: 8.95,
  JPY: 83.4
};

async function fetchCbuRates() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  const res = await fetch('https://cbu.uz/uz/arkhiv-kursov-valyut/json/', {
    signal: controller.signal
  });
  clearTimeout(timer);

  if (!res.ok) throw new Error(`CBU status ${res.status}`);
  const list = await res.json();
  if (!Array.isArray(list)) throw new Error('Invalid CBU payload');

  const byCode = new Map();
  for (const item of list) {
    const nominal = Number(item.Nominal || 1);
    const rate = Number(item.Rate || 0);
    const diff = Number(item.Diff || 0);
    if (item.Ccy && rate > 0) {
      byCode.set(item.Ccy, {
        rateInUzs: rate / nominal,
        diffInUzs: diff / nominal,
        date: item.Date || null,
        cbuName: item.CcyNm_UZ || item.CcyNm_UZC
      });
    }
  }

  const currencies = SUPPORTED_CURRENCIES.map((meta) => {
    if (meta.code === 'UZS') {
      return { ...meta, rateInUzs: 1, diffInUzs: 0 };
    }
    const found = byCode.get(meta.code);
    return {
      ...meta,
      rateInUzs: found ? Number(found.rateInUzs.toFixed(4)) : FALLBACK_RATES_IN_UZS[meta.code],
      diffInUzs: found ? Number(found.diffInUzs.toFixed(2)) : 0
    };
  });

  const sampleDate = list[0]?.Date || new Date().toISOString().slice(0, 10);

  return {
    source: 'cbu.uz',
    updatedAt: sampleDate,
    currencies
  };
}

async function fetchOpenErRates() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  const res = await fetch('https://open.er-api.com/v6/latest/UZS', {
    signal: controller.signal
  });
  clearTimeout(timer);

  if (!res.ok) throw new Error(`OpenER status ${res.status}`);
  const json = await res.json();
  if (json.result !== 'success' || !json.rates) throw new Error('Invalid OpenER payload');

  const currencies = SUPPORTED_CURRENCIES.map((meta) => {
    if (meta.code === 'UZS') {
      return { ...meta, rateInUzs: 1, diffInUzs: 0 };
    }
    const perUzs = json.rates[meta.code];
    const rateInUzs = perUzs ? 1 / perUzs : FALLBACK_RATES_IN_UZS[meta.code];
    return {
      ...meta,
      rateInUzs: Number(rateInUzs.toFixed(4)),
      diffInUzs: 0
    };
  });

  return {
    source: 'open.er-api.com',
    updatedAt: new Date().toISOString().slice(0, 10),
    currencies
  };
}

async function getCurrencyRates() {
  if (ratesCache && Date.now() - ratesCache.ts < CURRENCY_TTL_MS) {
    return ratesCache.data;
  }

  let data;
  try {
    data = await fetchCbuRates();
  } catch {
    try {
      data = await fetchOpenErRates();
    } catch {
      data = {
        source: 'fallback',
        updatedAt: new Date().toISOString().slice(0, 10),
        currencies: SUPPORTED_CURRENCIES.map((meta) => ({
          ...meta,
          rateInUzs: FALLBACK_RATES_IN_UZS[meta.code],
          diffInUzs: 0
        }))
      };
    }
  }

  ratesCache = { ts: Date.now(), data };
  return data;
}

async function convertCurrency({ amount = 1, from = 'USD', to = 'UZS' }) {
  const ratesData = await getCurrencyRates();
  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  const fromEntry =
    ratesData.currencies.find((c) => c.code === String(from).toUpperCase()) ||
    ratesData.currencies[1];
  const toEntry =
    ratesData.currencies.find((c) => c.code === String(to).toUpperCase()) ||
    ratesData.currencies[0];

  const amountInUzs = safeAmount * fromEntry.rateInUzs;
  const converted = amountInUzs / toEntry.rateInUzs;
  const unitRate = fromEntry.rateInUzs / toEntry.rateInUzs;

  return {
    amount: safeAmount,
    from: fromEntry.code,
    to: toEntry.code,
    result: Number(converted.toFixed(toEntry.code === 'UZS' ? 2 : 4)),
    unitRate: Number(unitRate.toFixed(6)),
    source: ratesData.source,
    updatedAt: ratesData.updatedAt
  };
}

module.exports = {
  getCurrencyRates,
  convertCurrency
};
