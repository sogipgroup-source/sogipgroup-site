// SOGIP Group - Cloudflare Pages : site + admin
// Les appels /.netlify/* (connexion admin + enregistrement GitHub) sont relayés vers Netlify.
const NETLIFY = 'https://sogipgroup-site.netlify.app';
const REDIR = {
  '/soleil-guinee': '/sogip-energie', '/cef-conseil': '/sogip-academy', '/telechargements': '/documentation'
};
// Envoi des e-mails : script Google (compte sogipgroup@gmail.com)
const MAIL_URL = 'https://script.google.com/macros/s/AKfycbzEu6Ocvj_gdzweg_Mj1MxJfYsBX6iMT2f3THbyQL592ELIxiVKA28PZSmOavi9XJ4vyg/exec';
const BOX = 'sogipgroup@gmail.com';

// En-têtes de sécurité et de mise en cache appliqués à tout le site
const SEC = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self), payment=()',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests"
};
function finish(res, url) {
  const r = new Response(res.body, res);
  for (const k in SEC) r.headers.set(k, SEC[k]);
  const p = url.pathname;
  if (res.status === 200 && p.startsWith('/assets/') && !r.headers.get('Cache-Control')?.includes('no-')) {
    if (/\.(webp|png|jpe?g|svg|gif|ico|avif|woff2?|ttf|otf)$/i.test(p)) r.headers.set('Cache-Control', 'public, max-age=2592000');
    else if (/\.(css|js|json)$/i.test(p)) r.headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=604800');
  }
  return r;
}

export default {
  async fetch(req, env) {
    {const __u=new URL(req.url);if(__u.hostname==='www.sogipgroup.com'){__u.hostname='sogipgroup.com';return Response.redirect(__u.toString(),301)}}
    const url = new URL(req.url);
    if (url.pathname.startsWith('/.netlify/')) return route(req, env, url);
    const res = finish(await route(req, env, url), url);
    if (res.status === 200 && env.PRESENCE && !url.pathname.startsWith('/admin') && (res.headers.get('content-type') || '').includes('text/html'))
      return new HTMLRewriter().on('body', { element(el) { el.append(LIVE_JS, { html: true }); } }).transform(res);
    return res;
  }
};

// Statistiques de visites (Cloudflare Web Analytics, script ajouté automatiquement par Cloudflare Pages)
const CF_ACCOUNT = 'a230903e1cd46130858ee8946a0a9b2e';
const CF_SITE = '6cd2b8fe6cfe4e0d86153db2d85015ad';
async function stats(env) {
  if (!env.CF_STATS_TOKEN) return json({ error: 'config' }, 503);
  // Les 7 derniers jours sont lus à part : sur 30 jours, Cloudflare n'a pas encore les visites les plus récentes.
  const now = new Date(), d7 = new Date(now.getTime() - 7 * 864e5), d30 = new Date(now.getTime() - 30 * 864e5);
  const f = (s, e) => `{siteTag: "${CF_SITE}", datetime_geq: "${s.toISOString()}", datetime_lt: "${e.toISOString()}", requestPath_notlike: "/admin%"}`;
  const jours = (s, e) => `rumPageloadEventsAdaptiveGroups(filter: ${f(s, e)}, limit: 40, orderBy: [date_ASC]) { count sum { visits } dimensions { date } }`;
  const q = `{ viewer { accounts(filter: {accountTag: "${CF_ACCOUNT}"}) {
    ancien: ${jours(d30, d7)}
    recent: ${jours(d7, now)}
    pages: rumPageloadEventsAdaptiveGroups(filter: ${f(d7, now)}, limit: 8, orderBy: [count_DESC]) { count dimensions { requestPath } }
    pays: rumPageloadEventsAdaptiveGroups(filter: ${f(d7, now)}, limit: 8, orderBy: [count_DESC]) { count sum { visits } dimensions { countryName } }
    appareils: rumPageloadEventsAdaptiveGroups(filter: ${f(d7, now)}, limit: 5, orderBy: [count_DESC]) { count dimensions { deviceType } }
  } } }`;
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + env.CF_STATS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q })
  });
  const j = await r.json().catch(() => ({}));
  const a = j && j.data && j.data.viewer && j.data.viewer.accounts && j.data.viewer.accounts[0];
  if (!a) return json({ error: 'cloudflare', detail: (j.errors || []).map(x => x.message).join(' ; ') }, 502);
  const J = {};
  for (const x of a.ancien.concat(a.recent)) {
    const k = x.dimensions.date, o = J[k] || (J[k] = { d: k, vues: 0, visites: 0 });
    o.vues += x.count; o.visites += x.sum.visits;
  }
  return json({
    jours: Object.values(J).sort((x, y) => x.d.localeCompare(y.d)),
    pages: a.pages.map(x => ({ p: x.dimensions.requestPath, vues: x.count })),
    pays: a.pays.map(x => ({ p: x.dimensions.countryName, visites: x.sum.visits })),
    appareils: a.appareils.map(x => ({ t: x.dimensions.deviceType, vues: x.count }))
  });
}

// Visiteurs en direct : chaque page du site ouvre une connexion vers le service « sogip-direct » (Durable Object).
// L'admin reçoit la liste à jour à l'arrivée, au changement de page et au départ de chaque visiteur.
const LIVE_JS = `<script>(function(){if(!window.WebSocket||navigator.webdriver)return;var w,t,n=0;function go(){try{w=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/api/live/ws?p='+encodeURIComponent(location.pathname))}catch(e){return}w.onopen=function(){n=0;t=setInterval(function(){try{w.send('ping')}catch(e){}},25000)};w.onclose=function(){clearInterval(t);if(n++<5)setTimeout(go,3000*n)}}go();addEventListener('pagehide',function(){try{w&&w.close()}catch(e){}})})();</script>`;
function appareil(ua) { return /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop'; }
async function enDirect(req, env, url, role) {
  if (!env.PRESENCE) return json({ error: 'config' }, 503);
  if (req.headers.get('Upgrade') !== 'websocket') return json({ error: 'websocket attendu' }, 426);
  const u = new URL('https://direct/');
  if (role === 'admin') u.searchParams.set('role', 'admin');
  else {
    const cf = req.cf || {};
    u.searchParams.set('p', (url.searchParams.get('p') || '/').slice(0, 200));
    u.searchParams.set('c', cf.country || '');
    u.searchParams.set('v', cf.city || '');
    u.searchParams.set('d', appareil(req.headers.get('user-agent') || ''));
  }
  const stub = env.PRESENCE.get(env.PRESENCE.idFromName('sogip'));
  return stub.fetch(new Request(u.toString(), req));
}

async function route(req, env, url) {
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
    if (url.pathname.startsWith('/api/')) return api(req, env, url);
    if (url.pathname.startsWith('/direct/')) return new Response('Introuvable', { status: 404 });
    if (req.method === 'POST' && /^\/merci(\.html)?$/.test(url.pathname)) return form(req, env, url);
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

// Vidéos : lecture par morceaux (indispensable pour iPhone / Safari)
async function video(req, env, url) {
  const a = await env.ASSETS.fetch(new Request(url.origin + url.pathname, { method: 'GET' }));
  if (!a.ok) return a;
  const buf = await a.arrayBuffer(), size = buf.byteLength;
  const h = new Headers({
    'Content-Type': a.headers.get('Content-Type') || 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=604800'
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

// ============ Formulaires du site ============
const FORMS = {
  'contact': ['Contact', 'Nouveau message'],
  'devis-btp': ['SOGIP BTP', 'Demande de devis'],
  'devis-energie': ['SOGIP Énergie', 'Demande de devis'],
  'academy-demande': ['SOGIP Academy', 'Demande de formation'],
  'academy-inscription': ['SOGIP Academy', 'Nouvelle inscription'],
  'academy-achat': ['SOGIP Academy', 'Achat de formation pré-enregistrée'],
  'leproprio-annonce': ['LeProprio', 'Nouvelle annonce à valider'],
  'leproprio-signalement': ['LeProprio', 'Signalement d\'une annonce'],
  'leproprio-accompagnement': ['LeProprio', 'Demande d\'accompagnement'],
  'partenariat': ['Partenariats', 'Proposition de partenariat'],
  'investisseurs': ['Investisseurs', 'Contact investisseur'],
  'candidature': ['Recrutement', 'Nouvelle candidature']
};
const LABELS = {
  nom: 'Nom et prénom', telephone: 'Téléphone', email: 'E-mail', sujet: 'Sujet', message: 'Message', profil: 'Profil',
  transaction: 'Transaction', categorie: 'Catégorie', formule: 'Formule souhaitée', quartier: 'Quartier / ville', gps: 'Localisation', besoin: 'Besoin',
  annonce: 'Annonce concernée', motif: 'Motif', organisation: 'Organisation', entreprise: 'Entreprise', type: 'Type', poste: 'Poste souhaité',
  prix: 'Prix', devise: 'Devise', chambres: 'Chambres', surface: 'Surface (m²)', salons: 'Salons', filiale: 'Expertise', formation: 'Formation', budget: 'Budget', ville: 'Ville', delai: 'Délai', projet: 'Projet', fonction: 'Fonction', pays: 'Pays',
  whatsapp: 'Numéro WhatsApp', paiement: 'Mode de paiement souhaité', montant: 'Montant à régler'
};
const GPS = /^-?\d{1,2}(\.\d+)?, ?-?\d{1,3}(\.\d+)?$/;
const MAX_PHOTOS = 20, MAX_IMG = 4 * 1024 * 1024;

async function form(req, env, url) {
  let fd;
  try { fd = await req.formData(); } catch (e) { return echec(url); }
  if (String(fd.get('bot') || '').trim()) return Response.redirect(url.origin + '/merci.html', 303);
  const nomForm = String(fd.get('form-name') || 'contact');
  const [rubrique, titre] = FORMS[nomForm] || ['Site', 'Nouveau message'];
  const champs = [], fichiers = [], photos = [];
  for (const [k, v] of fd.entries()) {
    if (k === 'bot' || k === 'form-name') continue;
    if (typeof v === 'object' && v) {
      if (!v.size) continue;
      if (k === 'photos' && /^image\//.test(v.type || 'image/jpeg') && photos.length < MAX_PHOTOS && v.size <= MAX_IMG) photos.push(v);
      else if (k !== 'photos' && v.size <= 8 * 1024 * 1024) fichiers.push(v);
      continue;
    }
    const s = String(v).trim().slice(0, 5000);
    if (k === 'gps' && !GPS.test(s)) continue;
    if (s) champs.push([k, s]);
  }
  if (champs.some(c => c[0] === 'prix')) {
    const dv = (champs.find(c => c[0] === 'devise') || [])[1] || 'GNF';
    champs.forEach(c => { if (c[0] === 'prix') { const d = c[1].replace(/\D/g, ''); c[1] = d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : c[1]; } });
    if (champs.find(c => c[0] === 'devise')) champs.find(c => c[0] === 'devise')[1] = { GNF: 'GNF (franc guinéen)', USD: '$ US (dollar américain)', CAD: '$ CA (dollar canadien)', EUR: '€ (euro)', XOF: 'F CFA (franc CFA)' }[dv] || dv;
  }
  const get = k => (champs.find(c => c[0] === k) || [])[1] || '';
  const annonce = nomForm === 'leproprio-annonce';
  const inscription = nomForm === 'academy-inscription';
  const achat = nomForm === 'academy-achat';
  const id = (annonce || inscription || achat) ? Date.now().toString(36) + Math.random().toString(36).slice(2, 7) : '';

  // images (encodées une seule fois)
  const imgs = [];
  for (let i = 0; i < photos.length; i++) {
    const buf = await photos[i].arrayBuffer();
    imgs.push({ buf, type: photos[i].type || 'image/jpeg', b64: b64(buf), cid: 'photo' + (i + 1), name: 'photo-' + (i + 1) + '.jpg' });
  }

  // annonce : enregistrée en attente de validation
  if (annonce && env.ANNONCES) {
    const rec = { id, date: new Date().toISOString(), photos: imgs.length };
    champs.forEach(([k, v]) => { rec[k] = v; });
    const ttl = { expirationTtl: 60 * 60 * 24 * 120 };
    for (let i = 0; i < imgs.length; i++) await env.ANNONCES.put('img:' + id + ':' + i, imgs[i].buf, { ...ttl, metadata: { type: imgs[i].type } });
    await env.ANNONCES.put('a:' + id, JSON.stringify(rec), ttl);
  }

  // inscription à une formation : conservée pour l'espace admin
  if (inscription && env.ANNONCES) {
    const rec = { id, date: new Date().toISOString() };
    champs.forEach(([k, v]) => { rec[k] = v; });
    await env.ANNONCES.put('ins:' + id, JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 365 });
  }

  // achat d'une formation pré-enregistrée : commande suivie dans l'espace admin
  if (achat && env.ANNONCES) {
    const rec = { id, date: new Date().toISOString(), statut: 'attente' };
    champs.forEach(([k, v]) => { rec[k] = v; });
    await env.ANNONCES.put('cmd:' + id, JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 365 });
  }

  const nom = get('nom');
  const sujet = (annonce
    ? 'Nouvelle annonce LeProprio en attente – ' + [get('categorie'), get('transaction').toLowerCase()].filter(Boolean).join(' ') + (get('quartier') ? ' à ' + get('quartier') : '')
    : inscription
      ? 'Nouvelle inscription – ' + (get('formation') || 'SOGIP Academy')
      : achat
        ? '🎬 Formation achetée – ' + (get('formation') || 'SOGIP Academy')
        : titre + ' · ' + rubrique) + (nom ? ' – ' + nom : '');
  const html = mailEquipe({ url, rubrique, titre, champs, imgs, annonce, fichiers });
  const att = fichiers.length ? await Promise.all(fichiers.map(async f => ({ b64: b64(await f.arrayBuffer()), type: f.type || 'application/octet-stream', name: f.name || 'fichier' }))) : [];
  const ok = await envoyer({
    type: 'equipe', subject: sujet, html, replyTo: /@/.test(get('email')) ? get('email') : '',
    images: imgs.map(i => ({ b64: i.b64, type: i.type, name: i.name, cid: i.cid })).concat(att)
  });
  if (!ok && !((annonce || inscription || achat) && env.ANNONCES)) return echec(url);
  return Response.redirect(url.origin + '/merci.html' + (annonce ? '?t=annonce' : inscription ? '?t=inscription' : achat ? '?t=achat' : ''), 303);
}

async function envoyer(payload) {
  if (!/^https:\/\/script\.google\.com\//.test(MAIL_URL)) return false;
  try {
    const r = await fetch(MAIL_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), redirect: 'follow' });
    const t = await r.text();
    return r.ok && /"ok"\s*:\s*true/.test(t);
  } catch (e) { return false; }
}

function b64(buf) {
  const u = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function wa(tel) {
  let d = String(tel || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 9 && d[0] === '6') d = '224' + d;
  return d.length >= 9 ? 'https://wa.me/' + d : '';
}
function dateFr() {
  return new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Conakry', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ---------- gabarit e-mail aux couleurs SOGIP Group ----------
const NAVY = '#0B2545', GOLD = '#C9972B', INK = '#1E2A3A', MUT = '#5A6B82', LINE = '#E6EAF0', BG = '#F2F5F9';
function cadre(url, { eyebrow, titre, intro, corps, pied }) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${BG};font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG};padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${LINE}">
<tr><td style="padding:26px 32px 22px;background:#ffffff" align="left"><img src="${url.origin}/assets/group.png" width="170" alt="SOGIP Group" style="display:block;width:170px;height:auto;border:0"></td></tr>
<tr><td style="height:4px;background:${GOLD};line-height:4px;font-size:0">&nbsp;</td></tr>
<tr><td style="background:${NAVY};padding:28px 32px 30px">
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${GOLD};font-weight:700">${esc(eyebrow)}</div>
<div style="font-size:24px;line-height:1.3;color:#ffffff;font-weight:700;margin-top:8px">${esc(titre)}</div>
${intro ? `<div style="font-size:14px;line-height:1.6;color:#C9D6E6;margin-top:10px">${intro}</div>` : ''}
</td></tr>
<tr><td style="padding:28px 32px 8px">${corps}</td></tr>
<tr><td style="padding:8px 32px 30px">${pied || ''}</td></tr>
<tr><td style="background:${NAVY};padding:22px 32px;text-align:center">
<div style="color:#ffffff;font-weight:700;font-size:14px">SOGIP Group</div>
<div style="color:${GOLD};font-size:11px;letter-spacing:2px;margin-top:4px">VISION • INNOVATION • RÉALISATION</div>
<div style="color:#8FA3BD;font-size:12px;margin-top:10px;line-height:1.6">Bluezone, Dixinn · Conakry, Guinée<br>+224 614 99 00 78 · ${BOX}</div>
</td></tr></table></td></tr></table></body></html>`;
}
function bouton(href, texte, plein) {
  return `<a href="${esc(href)}" style="display:inline-block;margin:6px 8px 6px 0;padding:13px 22px;border-radius:10px;font-weight:700;font-size:14px;text-decoration:none;${plein ? `background:${GOLD};color:#1b1405` : `background:${NAVY};color:#ffffff`}">${esc(texte)}</a>`;
}
function tableau(champs) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">` +
    champs.filter(c => c[0] !== 'message').map(([k, v]) => {
      let val = esc(v);
      if (k === 'telephone') val = `<a href="tel:${esc(v.replace(/\s/g, ''))}" style="color:${NAVY};font-weight:700;text-decoration:none">${esc(v)}</a>`;
      if (k === 'email') val = `<a href="mailto:${esc(v)}" style="color:${NAVY};font-weight:700;text-decoration:none">${esc(v)}</a>`;
      if (k === 'gps') val = `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}" style="color:${NAVY};font-weight:700">Voir sur la carte</a><br><span style="color:${MUT};font-weight:400">${esc(v)}</span>`;
      return `<tr><td style="padding:11px 0;border-bottom:1px solid ${LINE};color:${MUT};width:40%;padding-right:14px;vertical-align:top">${esc(LABELS[k] || (k.charAt(0).toUpperCase() + k.slice(1)))}</td><td style="padding:11px 0;border-bottom:1px solid ${LINE};font-weight:600;vertical-align:top">${val}</td></tr>`;
    }).join('') + `</table>`;
}
function grille(imgs) {
  if (!imgs.length) return '';
  let h = `<div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${GOLD};font-weight:700;margin:26px 0 12px">Photos du bien (${imgs.length})</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">`;
  for (let i = 0; i < imgs.length; i += 2) {
    h += '<tr>' + [imgs[i], imgs[i + 1]].map(im => `<td width="50%" style="padding:0 ${im === imgs[i] ? '6px' : '0'} 12px ${im === imgs[i] ? '0' : '6px'};vertical-align:top">${im ? `<img src="cid:${im.cid}" width="262" alt="" style="display:block;width:100%;max-width:262px;height:auto;border-radius:10px;border:0">` : ''}</td>`).join('') + '</tr>';
  }
  return h + '</table>';
}
function mailEquipe({ url, rubrique, titre, champs, imgs, annonce, fichiers }) {
  if (champs.some(c => c[0] === 'prix')) {
    const dv = (champs.find(c => c[0] === 'devise') || [])[1] || 'GNF';
    champs.forEach(c => { if (c[0] === 'prix') { const d = c[1].replace(/\D/g, ''); c[1] = d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : c[1]; } });
    if (champs.find(c => c[0] === 'devise')) champs.find(c => c[0] === 'devise')[1] = { GNF: 'GNF (franc guinéen)', USD: '$ US (dollar américain)', CAD: '$ CA (dollar canadien)', EUR: '€ (euro)', XOF: 'F CFA (franc CFA)' }[dv] || dv;
  }
  const get = k => (champs.find(c => c[0] === k) || [])[1] || '';
  const msg = get('message');
  let corps = annonce
    ? `<div style="display:inline-block;background:#FFF4DC;color:#8A5A00;border:1px solid #F1DDA6;border-radius:30px;padding:6px 14px;font-size:12.5px;font-weight:700;margin-bottom:18px">⏳ En attente de votre validation</div>`
    : '';
  corps += tableau(champs);
  if (msg) corps += `<div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${GOLD};font-weight:700;margin:26px 0 10px">${annonce ? 'Description du bien' : 'Message'}</div><div style="background:${BG};border-left:4px solid ${GOLD};border-radius:8px;padding:16px 18px;font-size:14.5px;line-height:1.65;white-space:pre-wrap">${esc(msg)}</div>`;
  corps += grille(imgs);
  if (fichiers.length) corps += `<div style="margin-top:22px;font-size:14px;color:${MUT}">📎 Pièce jointe : <b style="color:${INK}">${fichiers.map(f => esc(f.name)).join(', ')}</b></div>`;
  const w = wa(get('telephone'));
  let pied = '';
  if (annonce) pied += bouton(url.origin + '/admin/#recues', 'Ouvrir l\'admin et valider', true);
  if (w) pied += bouton(w, 'Répondre sur WhatsApp', false);
  if (!annonce && /@/.test(get('email'))) pied += bouton('mailto:' + get('email'), 'Répondre par e-mail', false);
  if (annonce) pied += `<div style="font-size:13px;color:${MUT};line-height:1.6;margin-top:14px">Contactez l'annonceur pour le tarif et le paiement, puis ouvrez l'admin (rubrique « Annonces reçues ») pour vérifier la description et publier l'annonce.</div>`;
  return cadre(url, {
    eyebrow: rubrique + ' · Site web', titre,
    intro: 'Reçu le ' + esc(dateFr()) + ' depuis le site SOGIP Group.',
    corps, pied
  });
}
function mailClient(url, rec, lien, photo) {
  const corps = `<p style="font-size:15px;line-height:1.7;margin:0 0 16px">Bonjour${rec.nom ? ' ' + esc(rec.nom) : ''},</p>
<p style="font-size:15px;line-height:1.7;margin:0 0 20px">Bonne nouvelle : votre annonce a été vérifiée et elle est maintenant <b>en ligne sur LeProprio</b>.</p>
${photo ? `<img src="${esc(photo)}" width="536" alt="" style="display:block;width:100%;height:auto;border-radius:12px;border:0;margin-bottom:18px">` : ''}
<div style="background:${BG};border-radius:12px;padding:16px 18px;font-size:15px"><b>${esc(rec.titre || 'Votre annonce')}</b>${rec.quartier ? `<div style="color:${MUT};font-size:13.5px;margin-top:4px">${esc(rec.quartier)}</div>` : ''}</div>`;
  const pied = bouton(lien, 'Voir mon annonce', true) + `<div style="font-size:13px;color:${MUT};line-height:1.6;margin-top:14px">Pour toute question ou modification, écrivez-nous sur WhatsApp au +224 614 99 00 78.<br>Merci de votre confiance,<br><b style="color:${INK}">L'équipe LeProprio · SOGIP Group</b></div>`;
  return cadre(url, { eyebrow: 'LeProprio · SOGIP Immobilier', titre: 'Votre annonce est en ligne', intro: '', corps, pied });
}
function echec(url) {
  return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Envoi impossible · SOGIP Group</title><body style="font-family:system-ui,sans-serif;max-width:520px;margin:15vh auto;padding:0 24px;text-align:center;color:#0B2545"><h1 style="font-size:1.4rem">Votre message n\'a pas pu être envoyé</h1><p>Merci de réessayer dans un instant, ou de nous écrire sur WhatsApp au <a href="https://wa.me/224614990078">+224 614 99 00 78</a>.</p><p><a href="' + url.origin + '/contact.html">Retour au formulaire</a></p></body></html>', { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

// ============ API admin : annonces reçues ============
function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }
async function admin(req) {
  const h = req.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+/.test(h)) return false;
  try { const r = await fetch(NETLIFY + '/.netlify/identity/user', { headers: { Authorization: h } }); return r.ok; } catch (e) { return false; }
}
// Lien raccourci Google Maps (bouton « Partager ») -> "latitude, longitude". Seules les adresses de Google sont suivies.
async function lienCarte(u) {
  const N = '(-?\\d{1,3}\\.\\d+)', court = /^(maps\.app\.goo\.gl|goo\.gl)$/, google = /^((www|maps|consent)\.)?google\.[a-z.]{2,6}$/;
  const formes = ['!3d' + N + '!4d' + N, '[?&](?:q|ll|query|destination|daddr|center)=(?:loc:)?\\s*' + N + '\\s*,\\s*' + N, '/(?:search|place|dir)/(?:[^/]*/)?' + N + '\\s*,\\s*' + N, '@' + N + ',' + N].map(x => new RegExp(x));
  try {
    for (let i = 0; i < 4; i++) {
      const x = new URL(u);
      if (x.protocol !== 'https:' || !(court.test(x.hostname) || google.test(x.hostname))) return '';
      let t = u; try { t = decodeURIComponent(decodeURIComponent(u)); } catch (e) { }
      t = t.replace(/\+/g, ' ');
      for (const r of formes) { const m = t.match(r); if (m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180) return (+m[1]) + ', ' + (+m[2]); }
      if (!court.test(x.hostname)) return '';
      const r = await fetch(u, { redirect: 'manual' });
      const l = r.headers.get('location');
      if (!l) return '';
      u = new URL(l, u).toString();
    }
  } catch (e) { }
  return '';
}
async function api(req, env, url) {
  const p = url.pathname.split('/').filter(Boolean); // ['api', ...]
  // lecture unique du message de validation par le script d'envoi
  if (p[1] === 'valide' && p[2] && req.method === 'GET') {
    if (!env.ANNONCES) return json({ error: 'stockage' }, 503);
    const v = await env.ANNONCES.get('ok:' + p[2], 'json');
    if (!v) return json({ error: 'introuvable' }, 404);
    await env.ANNONCES.delete('ok:' + p[2]);
    return json(v);
  }
  if (p[1] === 'gps' && req.method === 'GET') return json({ gps: await lienCarte(url.searchParams.get('u') || '') });
  if (p[1] === 'stats' && req.method === 'GET') {
    if (!(await admin(req))) return json({ error: 'non autorisé' }, 401);
    return stats(env);
  }
  if (p[1] === 'live' && p[2] === 'ws') return enDirect(req, env, url, 'visiteur');
  if (p[1] === 'live' && p[2] === 'admin') {
    const t = url.searchParams.get('t') || '';
    if (!(await admin(new Request(req.url, { headers: { authorization: 'Bearer ' + t } })))) return json({ error: 'non autorisé' }, 401);
    return enDirect(req, env, url, 'admin');
  }
  if (p[1] === 'inscriptions') {
    if (!(await admin(req))) return json({ error: 'non autorisé' }, 401);
    if (!env.ANNONCES) return json({ error: 'stockage', inscriptions: [] }, 200);
    const iid = p[2];
    if (!iid && req.method === 'GET') {
      const L = [];
      let cur;
      do {
        const r = await env.ANNONCES.list({ prefix: 'ins:', cursor: cur });
        for (const k of r.keys) { const v = await env.ANNONCES.get(k.name, 'json'); if (v) L.push(v); }
        cur = r.list_complete ? null : r.cursor;
      } while (cur);
      L.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      return json({ inscriptions: L });
    }
    if (!/^[a-z0-9]{6,20}$/.test(iid || '')) return json({ error: 'identifiant' }, 400);
    if (req.method === 'DELETE') { await env.ANNONCES.delete('ins:' + iid); return json({ ok: true }); }
    return json({ error: 'méthode' }, 405);
  }
  // commandes de formations pré-enregistrées
  if (p[1] === 'commandes') {
    if (!(await admin(req))) return json({ error: 'non autorisé' }, 401);
    if (!env.ANNONCES) return json({ error: 'stockage', commandes: [] }, 200);
    const cid = p[2];
    if (!cid && req.method === 'GET') {
      const L = [];
      let cur;
      do {
        const r = await env.ANNONCES.list({ prefix: 'cmd:', cursor: cur });
        for (const k of r.keys) { const v = await env.ANNONCES.get(k.name, 'json'); if (v) L.push(v); }
        cur = r.list_complete ? null : r.cursor;
      } while (cur);
      L.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      return json({ commandes: L });
    }
    if (!/^[a-z0-9]{6,20}$/.test(cid || '')) return json({ error: 'identifiant' }, 400);
    if (req.method === 'DELETE') { await env.ANNONCES.delete('cmd:' + cid); return json({ ok: true }); }
    if (p[3] === 'statut' && req.method === 'POST') {
      let b = {};
      try { b = await req.json(); } catch (e) { }
      const st = String(b.statut || '');
      if (!/^(attente|paye|envoyee)$/.test(st)) return json({ error: 'statut' }, 400);
      const rec = await env.ANNONCES.get('cmd:' + cid, 'json');
      if (!rec) return json({ error: 'introuvable' }, 404);
      rec.statut = st;
      if (st === 'paye') rec.datePaie = new Date().toISOString();
      if (st === 'envoyee') rec.dateEnvoi = new Date().toISOString();
      await env.ANNONCES.put('cmd:' + cid, JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 365 });
      return json({ ok: true, statut: st });
    }
    return json({ error: 'méthode' }, 405);
  }
  if (p[1] !== 'annonces') return json({ error: 'introuvable' }, 404);
  if (!(await admin(req))) return json({ error: 'non autorisé' }, 401);
  if (!env.ANNONCES) return json({ error: 'stockage', annonces: [] }, 200);
  const id = p[2];
  if (!id && req.method === 'GET') {
    const L = [];
    let cur;
    do {
      const r = await env.ANNONCES.list({ prefix: 'a:', cursor: cur });
      for (const k of r.keys) { const v = await env.ANNONCES.get(k.name, 'json'); if (v) L.push(v); }
      cur = r.list_complete ? null : r.cursor;
    } while (cur);
    L.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return json({ annonces: L });
  }
  if (!/^[a-z0-9]{6,20}$/.test(id || '')) return json({ error: 'identifiant' }, 400);
  if (p[3] === 'photo' && req.method === 'GET') {
    const n = parseInt(p[4], 10) || 0;
    const r = await env.ANNONCES.getWithMetadata('img:' + id + ':' + n, 'arrayBuffer');
    if (!r.value) return json({ error: 'introuvable' }, 404);
    return new Response(r.value, { headers: { 'Content-Type': (r.metadata && r.metadata.type) || 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } });
  }
  const rec = await env.ANNONCES.get('a:' + id, 'json');
  if (!rec) return json({ error: 'introuvable' }, 404);
  if (p[3] === 'valider' && req.method === 'POST') {
    let b = {};
    try { b = await req.json(); } catch (e) { }
    let client = false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.email || '')) {
      const photo = b.photo ? (/^https?:/.test(b.photo) ? b.photo : url.origin + '/' + String(b.photo).replace(/^\//, '')) : '';
      const r2 = Object.assign({}, rec, { titre: b.titre || '', quartier: b.quartier || rec.quartier });
      await env.ANNONCES.put('ok:' + id, JSON.stringify({
        to: rec.email, subject: 'LeProprio – Votre annonce est en ligne',
        html: mailClient(url, r2, url.origin + '/leproprio.html', photo)
      }), { expirationTtl: 3600 });
      client = await envoyer({ type: 'valide', id, origin: url.origin });
    }
    await supprimer(env, id, rec);
    return json({ ok: true, client, email: rec.email || '' });
  }
  if (req.method === 'DELETE') { await supprimer(env, id, rec); return json({ ok: true }); }
  return json({ error: 'méthode' }, 405);
}
async function supprimer(env, id, rec) {
  for (let i = 0; i < (rec.photos || 0); i++) await env.ANNONCES.delete('img:' + id + ':' + i);
  await env.ANNONCES.delete('a:' + id);
}
