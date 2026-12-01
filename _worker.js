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
    const res = await env.ASSETS.fetch(req);
    if (url.pathname.startsWith('/data/') || url.pathname.startsWith('/admin')) {
      const r2 = new Response(res.body, res);
      r2.headers.set('Cache-Control', 'no-cache');
      return r2;
    }
    return res;
  }
};
