// Reply inbox: a tiny Cloudflare Worker + D1 database (both on the free tier).
// Replies land here with status 'pending'. Nothing is public until the editor
// picks one and adds it to src/content/answers.
//
// Setup (once, after the hosting decision):
//   npx wrangler d1 create mounamozhi-replies
//   npx wrangler d1 execute mounamozhi-replies --file=server/schema.sql
//   npx wrangler deploy server/reply-worker.js
// Then set PUBLIC_REPLY_ENDPOINT to the worker URL when building the site.
//
// Privacy: no IP address, no cookies, no email stored. Check DPDP Act rules
// with a lawyer before adding any email field.

const ALLOWED_ORIGIN = 'https://mounamozhi.in';

export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': ALLOWED_ORIGIN, 'access-control-allow-headers': 'content-type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });
    let body;
    try { body = await req.json(); } catch { return new Response('bad json', { status: 400, headers: cors }); }
    const text = String(body.text || '').trim().slice(0, 280);
    const question = String(body.question || '').slice(0, 80);
    const handle = String(body.handle || '').trim().slice(0, 40);
    const lang = ['ta', 'hi', 'en', 'rom'].includes(body.lang) ? body.lang : 'ta';
    if (!text || !question) return new Response('missing', { status: 400, headers: cors });
    await env.DB.prepare('INSERT INTO replies (question, text, handle, lang, status, created) VALUES (?, ?, ?, ?, "pending", datetime("now"))')
      .bind(question, text, handle, lang).run();
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, 'content-type': 'application/json' } });
  },
};
