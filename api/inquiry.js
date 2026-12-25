/* 목회AI솔루션 문의 접수 -> 목회AI연구소 서버(/api/submissions)로 전달.
   연구소 서버가 실패하면 예비로 church1(mai_inquiries)에 저장해 문의가 사라지지 않게 합니다. */
const LAB = 'https://www.ministry-ai-lap.org/api/submissions';
const BACKUP_URL = 'https://qudmqnchqotcairtgsce.supabase.co/rest/v1/mai_inquiries';
const BACKUP_KEY = 'sb_publishable_JohZlaHGp95WK8YTztBv9w_yZpoA2VP';
const ALLOWED = ['solutions.ministry-ai-lap.org', 'ministry-ai-solutions.vercel.app'];
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.json({ ok: false }); }
  let host = '';
  try { host = new URL(req.headers.origin || req.headers.referer || '').host; } catch (e) { /* ignore */ }
  if (ALLOWED.indexOf(host) < 0) { res.statusCode = 403; return res.json({ ok: false }); }

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const name = clean(b.name, 80), org = clean(b.org, 120), phone = clean(b.contact, 40), email = clean(b.email, 160).toLowerCase();
  const ref = clean(b.ref, 40), timing = clean(b.timing, 60), note = clean(b.message, 3000);
  const sols = Array.isArray(b.solutions) ? b.solutions.slice(0, 12).map((s) => clean(s, 60)) : [];
  if (b.consent !== true || !name || !phone || !/^\S+@\S+\.\S+$/.test(email) || !sols.length) {
    res.statusCode = 400; return res.json({ ok: false, message: 'invalid' });
  }
  const message = '[목회AI솔루션 문의]\n접수번호: ' + ref + '\n문의 솔루션: ' + sols.join(', ') + '\n희망 시기: ' + timing + '\n\n상황과 요청:\n' + (note || '(작성하지 않음)');

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  try {
    const r = await fetch(LAB, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': clean(req.headers['user-agent'], 200) + ' ' + ip },
      body: JSON.stringify({ type: 'application', payload: { kind: 'inquiry', name, church: org, role: '', phone, email, message, consent: true, website: '' } })
    });
    if (r.status === 201) { res.statusCode = 201; return res.json({ ok: true, via: 'lab' }); }
    console.error('lab status', r.status);
  } catch (e) { console.error('lab error', String(e).slice(0, 120)); }

  try {
    const r2 = await fetch(BACKUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: BACKUP_KEY, Prefer: 'return=minimal' },
      body: JSON.stringify({ ref, name, org, contact: (phone + ' / ' + email).slice(0, 120), timing, solutions: sols, message: note, consent: true, page: 'via-api-backup' })
    });
    if (r2.ok) { res.statusCode = 201; return res.json({ ok: true, via: 'backup' }); }
  } catch (e) { /* ignore */ }
  res.statusCode = 502; return res.json({ ok: false });
};
