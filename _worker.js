// SOGIP Group - Cloudflare Pages : site + admin
// Les appels /.netlify/* (connexion admin + enregistrement GitHub) sont relayés vers Netlify.
const NETLIFY = 'https://sogipgroup-site.netlify.app';
const REDIR = {
  '/soleil-guinee': '/sogip-energie', '/cef-conseil': '/sogip-academy', '/telechargements': '/documentation'
};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/.netlify/')) {
      const h = new Headers(req.headers);
      ['host', 'origin', 'referer', 'cf-connecting-ip', 'cf-ipcountry', 'cf-ray', 'cf-visitor', 'x-forwarded-proto', 'x-real-ip'].forEach(k => h.delete(k));
      const init = { method: req.method, headers: h, redirect: 'manual' };
      if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.arrayBuffer();
      const r = await fetch(NETLIFY + url.pathname + url.search, init);
      const out = new Response(r.body, r);
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }
    const p = url.pathname.replace(/\.html$/, '');
    if (REDIR[p]) return Response.redirect(url.origin + REDIR[p], 301);
    if (url.pathname.startsWith('/assets/video/')) return video(req, env, url);
    const res = await env.ASSETS.fetch(req);
    if (url.pathname.startsWith('/data/') || url.pathname.startsWith('/admin')) {
      const r2 = new Response(res.body, res);
      r2.headers.set('Cache-Control', 'no-cache');
      return r2;
    }
    return res;
  }
};

// Vidéos : lecture par morceaux (indispensable pour iPhone / Safari)
async function video(req, env, url) {
  const a = await env.ASSETS.fetch(new Request(url.origin + url.pathname, { method: 'GET' }));
  if (!a.ok) return a;
  const buf = await a.arrayBuffer(), size = buf.byteLength;
  const h = new Headers({
    'Content-Type': a.headers.get('Content-Type') || 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400'
  });
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('Range') || '');
  if (!m) { h.set('Content-Length', size); return new Response(req.method === 'HEAD' ? null : buf, { status: 200, headers: h }); }
  let s = m[1] === '' ? size - parseInt(m[2] || '0', 10) : parseInt(m[1], 10);
  let e = m[1] !== '' && m[2] !== '' ? parseInt(m[2], 10) : size - 1;
  if (isNaN(s) || s < 0) s = 0;
  if (e >= size) e = size - 1;
  if (s > e) { h.set('Content-Range', 'bytes */' + size); return new Response(null, { status: 416, headers: h }); }
  h.set('Content-Range', 'bytes ' + s + '-' + e + '/' + size);
  h.set('Content-Length', e - s + 1);
  return new Response(req.method === 'HEAD' ? null : buf.slice(s, e + 1), { status: 206, headers: h });
}
