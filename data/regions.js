const REGIONS = [
  {
    id: 'toshkent',
    name: 'Toshkent shahri',
    shortName: 'Toshkent',
    lat: 41.2995,
    lon: 69.2401,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'toshkent-minor',
        name: 'Minor jome masjidi',
        district: 'Yunusobod tumani',
        address: 'Minor ko‘chasi, Anhor bo‘yi',
        lat: 41.3269,
        lon: 69.2772,
        type: 'Jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh', 'Kutubxona'],
        note: 'Shahar markazidagi yirik jome masjidi; jamoat vaqtlari mavsumga qarab belgilanadi.'
      },
      {
        id: 'toshkent-hazrati-imom',
        name: 'Hazrati Imom (Hastimom) masjidi',
        district: 'Olmazor tumani',
        address: 'Qorasaroy ko‘chasi, 45',
        lat: 41.3374,
        lon: 69.2402,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:30',
        jumaTime: '13:00',
        iqamatOffsets: { bomdod: 30, peshin: 20, asr: 15, shom: 5, xufton: 20 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh', 'Muzey majmuasi'],
        note: 'Tarixiy majmuadagi bosh jome masjidi.'
      },
      {
        id: 'toshkent-shayx-zayniddin',
        name: 'Shayx Zayniddin (Ko‘kcha) masjidi',
        district: 'Shayxontohur tumani',
        address: 'Mannon Uyg‘ur ko‘chasi, 378',
        lat: 41.3204,
        lon: 69.2111,
        type: 'Jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 15, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh', 'Sovutish tizimi'],
        note: 'Ko‘kcha dahasidagi gavjum jome masjidi.'
      },
      {
        id: 'toshkent-novza',
        name: 'Novza jome masjidi',
        district: 'Chilonzor tumani',
        address: 'Bunyodkor shoh ko‘chasi, 18',
        lat: 41.2918,
        lon: 69.2227,
        type: 'Jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 20, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Metro yaqinida'],
        note: 'Novza metro bekatiga yaqin qulay joylashuv.'
      },
      {
        id: 'toshkent-islom-ota',
        name: 'Islom ota jome masjidi',
        district: 'Yashnobod tumani',
        address: 'Farg‘ona yo‘li ko‘chasi, 59',
        lat: 41.2782,
        lon: 69.3092,
        type: 'Jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Keng hovli va zamonaviy tahoratxonaga ega.'
      }
    ]
  },
  {
    id: 'samarqand',
    name: 'Samarqand viloyati',
    shortName: 'Samarqand',
    lat: 39.6542,
    lon: 66.9597,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'samarqand-xoja-ahror',
        name: 'Xo‘ja Ahror Valiy jome masjidi',
        district: 'Samarqand tumani',
        address: 'Xo‘ja Ahror Valiy mahallasi',
        lat: 39.6197,
        lon: 66.9739,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:40',
        jumaTime: '13:10',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh', 'Tarixiy majmua'],
        note: 'Samarqandning eng mashhur jome masjidlaridan biri.'
      },
      {
        id: 'samarqand-hazrati-xizr',
        name: 'Hazrati Xizr jome masjidi',
        district: 'Samarqand shahri',
        address: 'Toshkent ko‘chasi, Shohi Zinda yonida',
        lat: 39.6634,
        lon: 66.9834,
        type: 'Tarixiy jome masjidi',
        khutbaTime: '12:40',
        jumaTime: '13:10',
        iqamatOffsets: { bomdod: 20, peshin: 15, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Manzarali ayvon'],
        note: 'Tepalikda joylashgan qadimiy masjid.'
      },
      {
        id: 'samarqand-imom-buxoriy',
        name: 'Imom al-Buxoriy jome masjidi',
        district: 'Payariq tumani',
        address: 'Xartang qishlog‘i',
        lat: 39.8147,
        lon: 66.9394,
        type: 'Majmua masjidi',
        khutbaTime: '12:40',
        jumaTime: '13:10',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh', 'Mehmonxona'],
        note: 'Ziyoratchilar uchun barcha sharoitlar mavjud.'
      }
    ]
  },
  {
    id: 'buxoro',
    name: 'Buxoro viloyati',
    shortName: 'Buxoro',
    lat: 39.7747,
    lon: 64.4286,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'buxoro-masjidi-kalon',
        name: 'Masjidi Kalon (Poi Kalon)',
        district: 'Buxoro shahri',
        address: 'Poi Kalon maydoni',
        lat: 39.7758,
        lon: 64.4147,
        type: 'Bosh jome masjidi',
        khutbaTime: '12:45',
        jumaTime: '13:15',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Tarixiy majmua', 'Keng hovli'],
        note: 'Buxoro viloyatining bosh jome masjidi.'
      },
      {
        id: 'buxoro-bahauddin',
        name: 'Bahouddin Naqshband masjidi',
        district: 'Kogon tumani',
        address: 'Qasri Orifon qishlog‘i',
        lat: 39.8012,
        lon: 64.5364,
        type: 'Ziyoratgoh masjidi',
        khutbaTime: '12:45',
        jumaTime: '13:15',
        iqamatOffsets: { bomdod: 20, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Qasri Orifondagi markaziy masjid.'
      }
    ]
  },
  {
    id: 'andijon',
    name: 'Andijon viloyati',
    shortName: 'Andijon',
    lat: 40.7821,
    lon: 72.3442,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'andijon-devonaboy',
        name: 'Devonaboy jome masjidi',
        district: 'Andijon shahri',
        address: 'Oltinko‘l ko‘chasi, Eski shahar',
        lat: 40.7931,
        lon: 72.3578,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:25',
        jumaTime: '12:55',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Andijon viloyatining asosiy jome masjidi.'
      },
      {
        id: 'andijon-uygurcha',
        name: 'Abu Bakr Siddiq jome masjidi',
        district: 'Andijon shahri',
        address: 'Bobur shoh ko‘chasi',
        lat: 40.7689,
        lon: 72.3412,
        type: 'Jome masjidi',
        khutbaTime: '12:25',
        jumaTime: '12:55',
        iqamatOffsets: { bomdod: 20, peshin: 15, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh'],
        note: 'Shahar markaziga yaqin masjid.'
      }
    ]
  },
  {
    id: 'fargona',
    name: 'Farg‘ona viloyati',
    shortName: 'Farg‘ona',
    lat: 40.3842,
    lon: 71.7843,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'fargona-ahmad-al-fargoniy',
        name: 'Ahmad al-Farg‘oniy jome masjidi',
        district: 'Farg‘ona shahri',
        address: 'Al-Farg‘oniy ko‘chasi',
        lat: 40.3892,
        lon: 71.7865,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:25',
        jumaTime: '12:55',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Farg‘ona shahridagi asosiy jome.'
      },
      {
        id: 'qoqon-jome',
        name: 'Qo‘qon Jome masjidi',
        district: 'Qo‘qon shahri',
        address: 'Chorsu maydoni',
        lat: 40.5317,
        lon: 70.9355,
        type: 'Tarixiy jome masjidi',
        khutbaTime: '12:30',
        jumaTime: '13:00',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Keng xonaqoh', 'Tarixiy obida'],
        note: 'Qo‘qon shahrining tarixiy markaziy masjidi.'
      }
    ]
  },
  {
    id: 'namangan',
    name: 'Namangan viloyati',
    shortName: 'Namangan',
    lat: 40.9983,
    lon: 71.6726,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'namangan-mulla-qirgiz',
        name: 'Mulla Qirg‘iz (Ota Valixon) masjidi',
        district: 'Namangan shahri',
        address: 'Uychi ko‘chasi, Chorsu',
        lat: 41.0011,
        lon: 71.6789,
        type: 'Jome masjidi',
        khutbaTime: '12:25',
        jumaTime: '12:55',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh', 'Tarixiy bezaklar'],
        note: 'Namangandagi mashhur qadimiy masjid.'
      },
      {
        id: 'namangan-yusufxon',
        name: 'Yusufxon o‘g‘li Qosimxon jome masjidi',
        district: 'Namangan shahri',
        address: 'Islom Karimov ko‘chasi',
        lat: 41.0056,
        lon: 71.6512,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:25',
        jumaTime: '12:55',
        iqamatOffsets: { bomdod: 25, peshin: 15, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Zamonaviy keng sig‘imli jome masjidi.'
      }
    ]
  },
  {
    id: 'xorazm',
    name: 'Xorazm viloyati',
    shortName: 'Urganch / Xiva',
    lat: 41.5500,
    lon: 60.6333,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'xorazm-oxun-bobo',
        name: 'Oxun bobo jome masjidi',
        district: 'Urganch shahri',
        address: 'Al-Xorazmiy ko‘chasi',
        lat: 41.5535,
        lon: 60.6311,
        type: 'Markaziy jome masjidi',
        khutbaTime: '13:05',
        jumaTime: '13:35',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Xorazm viloyatida quyosh vaqti Toshkentga nisbatan ~35 daqiqa kechroq.'
      },
      {
        id: 'xiva-juma',
        name: 'Xiva Juma masjidi',
        district: 'Xiva shahri',
        address: 'Ichan Qal’a',
        lat: 41.3783,
        lon: 60.3596,
        type: 'Tarixiy masjid',
        khutbaTime: '13:05',
        jumaTime: '13:35',
        iqamatOffsets: { bomdod: 20, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', '213 ustunli qadimiy zal'],
        note: 'Ichan Qal’a ichidagi tarixiy jome.'
      }
    ]
  },
  {
    id: 'qashqadaryo',
    name: 'Qashqadaryo viloyati',
    shortName: 'Qarshi',
    lat: 38.8606,
    lon: 65.7891,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'qarshi-kok-gumbaz',
        name: 'Ko‘k gumbaz jome masjidi',
        district: 'Qarshi shahri',
        address: 'Nasaf ko‘chasi, Eski shahar',
        lat: 38.8705,
        lon: 65.7985,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:45',
        jumaTime: '13:15',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Qarshi shahrining bosh jome masjidi.'
      }
    ]
  },
  {
    id: 'surxondaryo',
    name: 'Surxondaryo viloyati',
    shortName: 'Termiz',
    lat: 37.2242,
    lon: 67.2783,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'termiz-hakim-termiziy',
        name: 'Hakim at-Termiziy jome masjidi',
        district: 'Termiz shahri',
        address: 'At-Termiziy shoh ko‘chasi',
        lat: 37.2624,
        lon: 67.1904,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:40',
        jumaTime: '13:10',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Termizdagi eng yirik jome masjidi.'
      }
    ]
  },
  {
    id: 'jizzax',
    name: 'Jizzax viloyati',
    shortName: 'Jizzax',
    lat: 40.1158,
    lon: 67.8422,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'jizzax-xoja-nurobod',
        name: 'Xo‘ja Nuriddin jome masjidi',
        district: 'Jizzax shahri',
        address: 'Sharof Rashidov shoh ko‘chasi',
        lat: 40.1202,
        lon: 67.8415,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh'],
        note: 'Jizzax shahridagi markaziy masjid.'
      }
    ]
  },
  {
    id: 'navoiy',
    name: 'Navoiy viloyati',
    shortName: 'Navoiy',
    lat: 40.0844,
    lon: 65.3792,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'navoiy-alisher-navoiy',
        name: 'Alisher Navoiy jome masjidi',
        district: 'Navoiy shahri',
        address: 'Me’morlar ko‘chasi',
        lat: 40.0921,
        lon: 65.3745,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:45',
        jumaTime: '13:15',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Navoiy shahridagi bosh masjid.'
      }
    ]
  },
  {
    id: 'sirdaryo',
    name: 'Sirdaryo viloyati',
    shortName: 'Guliston',
    lat: 40.4897,
    lon: 68.7842,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'guliston-tavhid',
        name: 'Tavhid jome masjidi',
        district: 'Guliston shahri',
        address: 'O‘zbekiston shoh ko‘chasi',
        lat: 40.4911,
        lon: 68.7819,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh'],
        note: 'Guliston shahri markaziy masjidi.'
      }
    ]
  },
  {
    id: 'qoraqalpogiston',
    name: 'Qoraqalpog‘iston Respublikasi',
    shortName: 'Nukus',
    lat: 42.4531,
    lon: 59.6103,
    timezone: 'Asia/Samarkand',
    mosques: [
      {
        id: 'nukus-imom-eshon',
        name: 'Imom Eshon Muhammad jome masjidi',
        district: 'Nukus shahri',
        address: 'Allayar Do‘snazarov ko‘chasi',
        lat: 42.4602,
        lon: 59.6164,
        type: 'Markaziy jome masjidi',
        khutbaTime: '13:10',
        jumaTime: '13:40',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Nukus shahridagi bosh jome masjidi.'
      }
    ]
  },
  {
    id: 'toshkent-vil',
    name: 'Toshkent viloyati',
    shortName: 'Chirchiq / Nurafshon',
    lat: 41.4689,
    lon: 69.5822,
    timezone: 'Asia/Tashkent',
    mosques: [
      {
        id: 'chirchiq-markaziy',
        name: 'Chirchiq Markaziy jome masjidi',
        district: 'Chirchiq shahri',
        address: 'Navoiy shoh ko‘chasi',
        lat: 41.4694,
        lon: 69.5844,
        type: 'Markaziy jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Avtoturargoh'],
        note: 'Chirchiq shahri bosh masjidi.'
      },
      {
        id: 'zangiota-masjidi',
        name: 'Zangiota majmuasi jome masjidi',
        district: 'Zangiota tumani',
        address: 'Zangiota ziyoratgohi',
        lat: 41.2016,
        lon: 69.1463,
        type: 'Tarixiy jome masjidi',
        khutbaTime: '12:35',
        jumaTime: '13:05',
        iqamatOffsets: { bomdod: 25, peshin: 20, asr: 15, shom: 5, xufton: 15 },
        amenities: ['Tahoratxona', 'Ayollar xonasi', 'Avtoturargoh'],
        note: 'Zangiota ziyoratgohidagi jome masjidi.'
      }
    ]
  }
];

function getRegionById(regionId) {
  return REGIONS.find((r) => r.id === regionId) || REGIONS[0];
}

module.exports = {
  REGIONS,
  getRegionById
};
