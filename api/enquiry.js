// Sends each website enquiry by email through Resend.
// Vercel environment variables:
//   RESEND_API_KEY  (required)  your Resend API key
//   MAIL_TO         (optional)  where enquiries go. Default: hello@bechosen.studio
//   MAIL_CC         (optional)  copy, comma separated. Default: studiobechosen@gmail.com
//   MAIL_FROM       (optional)  sender. Default: BeChosen Website <onboarding@resend.dev>

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(500).json({ ok: false, error: 'RESEND_API_KEY missing' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.company_site) return res.status(200).json({ ok: true }); // spam trap

  const name = clip(b.name, 120);
  const email = clip(b.email, 200);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ ok: false, error: 'Name and email needed' });

  const d = {
    Name: name,
    Business: clip(b.business, 160),
    Email: email,
    Phone: clip(b.phone, 40),
    Services: Array.isArray(b.services) ? b.services.slice(0, 10).map((s) => clip(s, 40)).join(', ') : '',
    Budget: clip(b.budget, 40),
    Message: clip(b.message, 4000),
    Page: clip(b.page, 120),
  };
  const rows = Object.entries(d).filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:8px 14px 8px 0;color:#5b6b69;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;color:#0d2b29;white-space:pre-wrap">${esc(v)}</td></tr>`).join('');
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px"><h2 style="color:#05504c;margin:0 0 12px">New enquiry from ${esc(name)}</h2><table style="border-collapse:collapse;font-size:15px">${rows}</table><p style="color:#5b6b69;font-size:13px;margin-top:18px">Reply to this email to answer ${esc(name)} directly.</p></div>`;
  const text = Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');

  const payload = {
    from: process.env.MAIL_FROM || 'BeChosen Website <onboarding@resend.dev>',
    to: list(process.env.MAIL_TO || 'hello@bechosen.studio'),
    cc: list(process.env.MAIL_CC ?? 'studiobechosen@gmail.com'),
    reply_to: email,
    subject: `New enquiry: ${name}${d.Business ? ' (' + d.Business + ')' : ''}`,
    html,
    text,
  };
  if (!payload.cc.length) delete payload.cc;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ ok: false, error: out.message || 'Email failed' });
    return res.status(200).json({ ok: true, id: out.id });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'Email failed' });
  }
}
