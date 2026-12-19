/**
 * Telegram Bot (Web App launcher) — qo'shimcha kutubxonalarsiz (Node 18+ fetch).
 * Ishga tushirish:
 *   BOT_TOKEN=123456:ABC... WEBAPP_URL=https://sizning-domeningiz.uz node bot.js
 */

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'http://localhost:5173';

if (!BOT_TOKEN) {
  console.error('Xatolik: BOT_TOKEN muhit o‘zgaruvchisini kiriting.');
  process.exit(1);
}

const API_BASE = `https://api.telegram.org/bot${BOT_TOKEN}`;
let offset = 0;

async function tgCall(method, body) {
  const res = await fetch(`${API_BASE}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const firstName = msg.from?.first_name || 'do‘stim';
  const text = msg.text || '';

  if (text.startsWith('/start')) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        `Assalomu alaykum, ${firstName}!\n\n` +
        `Quyidagi Web App orqali siz:\n` +
        `• Tanlagan hudud va masjiddagi namoz vaqtlari (Azon + Jamoat)\n` +
        `• Jonli ob-havo ma’lumotlari\n` +
        `• Markaziy bank valyuta konverteridan foydalanishingiz mumkin.`,
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🌙 Ilovani ochish',
              web_app: { url: WEBAPP_URL }
            }
          ]
        ]
      }
    });
  }
}

async function poll() {
  console.log(`Telegram bot ishga tushdi. WebApp URL: ${WEBAPP_URL}`);
  while (true) {
    try {
      const data = await tgCall('getUpdates', {
        offset,
        timeout: 25,
        allowed_updates: ['message']
      });
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          if (update.message) {
            await handleMessage(update.message);
          }
        }
      }
    } catch (err) {
      console.error('Polling xatoligi:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

poll();
