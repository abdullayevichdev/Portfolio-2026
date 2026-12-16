// Vercel Function: portfoliodagi ariza formasini Telegram'ga yuboradi.
// Kerakli env o'zgaruvchilar (Vercel → Project → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN — @BotFather bergan token
//   TELEGRAM_CHAT_ID   — arizalar keladigan chat/kanal ID si
// Token faqat serverda turadi, brauzerga hech qachon chiqmaydi.

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request): Promise<Response> {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json(400, { ok: false, error: 'bad_json' });
  }

  // Honeypot: bot to'ldirgan bo'lsa, jim "muvaffaqiyat" qaytaramiz.
  if (str(data.website, 200)) return json(200, { ok: true });

  const name = str(data.name, 60);
  const phone = str(data.phone, 20);
  const topic = str(data.topic, 40);
  const message = str(data.message, 500);
  const lang = data.lang === 'en' ? 'en' : 'uz';

  if (name.length < 2) return json(400, { ok: false, error: 'name' });
  if (!/^\+998\d{9}$/.test(phone)) return json(400, { ok: false, error: 'phone' });
  if (data.consent !== true) return json(400, { ok: false, error: 'consent' });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return json(500, { ok: false, error: 'not_configured' });

  const pretty = phone.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4');
  const time = new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', hour12: false });

  const text = [
    '🆕 <b>Yangi ariza — portfolio</b>',
    '',
    `👤 <b>Ism:</b> ${escapeHtml(name)}`,
    `📞 <b>Telefon:</b> <a href="tel:${phone}">${pretty}</a>`,
    topic ? `🎯 <b>Yo'nalish:</b> ${escapeHtml(topic)}` : '',
    message ? `💬 <b>Savol:</b>\n${escapeHtml(message)}` : '',
    '',
    `✅ Maxfiylik siyosatiga rozilik berilgan`,
    `🌐 Til: ${lang.toUpperCase()} · 🕒 ${time}`,
  ].filter((l, i, arr) => l !== '' || (arr[i - 1] ?? '') !== '').join('\n');

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    });
    if (!tg.ok) return json(502, { ok: false, error: 'telegram' });
  } catch {
    return json(502, { ok: false, error: 'telegram' });
  }

  return json(200, { ok: true });
}
