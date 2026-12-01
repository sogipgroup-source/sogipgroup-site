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
    if (req.method === 'POST' && /^\/merci(\.html)?$/.test(url.pathname)) return form(req, url);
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

// Formulaires du site : chaque demande est envoyée par e-mail à sogipgroup@gmail.com
const MAIL = 'sogipgroup@gmail.com';
const FORMS = {
  'contact': 'Message de contact', 'devis-btp': 'Demande de devis SOGIP BTP', 'devis-energie': 'Demande de devis SOGIP Énergie',
  'academy-demande': 'Demande SOGIP Academy', 'leproprio-annonce': 'Annonce LeProprio', 'leproprio-signalement': 'Signalement LeProprio',
  'leproprio-accompagnement': 'Accompagnement LeProprio', 'partenariat': 'Demande de partenariat', 'investisseurs': 'Contact investisseur',
  'candidature': 'Candidature'
};
async function form(req, url) {
  const merci = Response.redirect(url.origin + '/merci.html', 303);
  let fd;
  try { fd = await req.formData(); } catch (e) { return echec(url); }
  if (String(fd.get('bot') || '').trim()) return merci;
  const nom = String(fd.get('form-name') || '');
  const out = new FormData();
  let fichier = false;
  for (const [k, v] of fd.entries()) {
    if (k === 'bot' || k === 'form-name') continue;
    if (typeof v === 'object') { if (v.size) { out.append(k, v, v.name); fichier = true; } continue; }
    if (String(v).trim()) out.append(k, v);
  }
  const nomClient = String(fd.get('nom') || '').trim();
  out.append('_subject', 'Site SOGIP Group – ' + (FORMS[nom] || 'Formulaire') + (nomClient ? ' – ' + nomClient : ''));
  out.append('_template', 'table');
  out.append('_captcha', 'false');
  const ref = req.headers.get('referer') || (url.origin + '/');
  try {
    const r = await fetch('https://formsubmit.co/' + (fichier ? '' : 'ajax/') + MAIL, {
      method: 'POST', body: out, redirect: 'manual',
      headers: { 'Referer': ref, 'Origin': url.origin, 'Accept': fichier ? 'text/html' : 'application/json' }
    });
    if (r.status >= 400) return echec(url);
    return merci;
  } catch (e) { return echec(url); }
}
function echec(url) {
  return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Envoi impossible · SOGIP Group</title><body style="font-family:system-ui,sans-serif;max-width:520px;margin:15vh auto;padding:0 24px;text-align:center;color:#0B2446"><h1 style="font-size:1.4rem">Votre message n\'a pas pu être envoyé</h1><p>Merci de réessayer dans un instant, ou de nous écrire directement à <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p><p><a href="' + url.origin + '/contact.html">Retour au formulaire</a></p></body></html>', { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
