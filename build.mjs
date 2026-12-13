// Yandess : genere le site statique a la racine du depot. Lancer : node build.mjs
// Principe : chaque page est UN SEUL fichier HTML (CSS + JS integres, aucune image, aucune police
// externe). Une visite = une requete. esbuild (optionnel) minifie ; sans lui le site marche aussi.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { ORDER, ICON, JS, SITE, ABOUT, TOOLS } from './src/data.mjs';
import { icon, FAVICON } from './src/icons.mjs';

const ROOT = process.env.OUT || path.dirname(new URL(import.meta.url).pathname);
const BASE = (process.env.SITE_URL || 'https://yandess.pages.dev').replace(/\/+$/, '');
const MANI = path.join(ROOT, '.build-manifest.json');
const written = [];

let mj = (s) => s, mc = (s) => s;
try {
  const e = await import('esbuild');
  mj = (s) => e.transformSync(s, { minify: true, loader: 'js', target: 'es2017' }).code;
  mc = (s) => e.transformSync(s, { minify: true, loader: 'css' }).code;
} catch (err) { console.log('esbuild absent : pages non minifiees (le site marche quand meme)'); }

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/\x22/g, '&quot;').replace(/</g, '&lt;');
const strip = (s) => s.replace(/<[^>]+>/g, '');
const norm = (s) => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g, '');

// nettoyer l'ancienne generation
if (fs.existsSync(MANI)) for (const f of JSON.parse(fs.readFileSync(MANI, 'utf8'))) fs.rmSync(path.join(ROOT, f), { force: true });
function put(rel, data) { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); written.push(rel); }

// Texte du bouton "Installer" (accueil)
const INST = {
  fr: { t: 'Installer Yandess', d: 'Comme une appli, sur ton écran d’accueil. Gratuit.', ios: 'Sur iPhone : touche le bouton Partager, puis « Sur l’écran d’accueil ».', and: 'Ouvre le menu ⋮ de ton navigateur, puis touche « Installer l’application » ou « Ajouter à l’écran d’accueil ».' },
  en: { t: 'Install Yandess', d: 'Like an app, on your home screen. Free.', ios: 'On iPhone: tap the Share button, then “Add to Home Screen”.', and: 'Open your browser menu ⋮, then tap “Install app” or “Add to Home screen”.' },
};

// ressources integrees dans chaque page
const CSS = mc(fs.readFileSync('src/css/style.css', 'utf8'));
const CORE = mj(fs.readFileSync('src/js/core.js', 'utf8'));
const TOOLJS = Object.fromEntries(ORDER.map((k) => [k, mj(fs.readFileSync(`src/js/${JS[k]}.js`, 'utf8'))]));
// precharge la page d'un lien au toucher / survol : la page suivante s'ouvre presque instantanement
const PREFETCH = mj(`(function(){var s={};function p(e){var a=e.target.closest&&e.target.closest('a'),h=a&&a.getAttribute('href');if(!h||h[0]!='/'||s[h])return;s[h]=1;var l=document.createElement('link');l.rel='prefetch';l.href=h;document.head.appendChild(l)}addEventListener('touchstart',p,{passive:true});addEventListener('mouseover',p)})()`);
const homeJs = (lang) => mj(`(function(){var q=document.getElementById('q'),c=document.querySelectorAll('#g .t'),n=document.getElementById('no');q.addEventListener('input',function(){var v=q.value.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),k=0;c.forEach(function(e){var m=!v||e.getAttribute('data-s').indexOf(v)>-1;e.hidden=!m;if(m)k++});n.hidden=k>0});
var w=document.getElementById('inst'),b=document.getElementById('ib'),h=document.getElementById('ih'),d=null,T=${JSON.stringify(INST[lang])};
if(w&&!(matchMedia('(display-mode: standalone)').matches||navigator.standalone)){w.hidden=false;addEventListener('beforeinstallprompt',function(e){e.preventDefault();d=e});addEventListener('appinstalled',function(){w.hidden=true});
b.onclick=function(){if(d){d.prompt();d=null}else{h.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?T.ios:T.and;h.hidden=!h.hidden}}}})()`);
const ver = crypto.createHash('sha1').update(CSS + CORE + PREFETCH + homeJs('fr') + homeJs('en') + Object.values(TOOLJS).join('')).digest('hex').slice(0, 8);

// Icones d'installation (PNG) dessinees ici meme : fond noir, Y blanc, point rouge. Aucune dependance.
const CRCT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRCT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
function iconPng(size) {
  const row = size * 3 + 1, raw = Buffer.alloc(row * size), k = 64 / size;
  const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = (x + 0.5) * k, py = (y + 0.5) * k;
    const dw = Math.min(seg(px, py, 17, 16, 32, 36), seg(px, py, 47, 16, 32, 36), seg(px, py, 32, 36, 32, 50)) - 4.5;
    const cw = Math.max(0, Math.min(1, 0.5 - dw / k)), cr = Math.max(0, Math.min(1, 0.5 - (Math.hypot(px - 50, py - 50) - 6) / k));
    let r = 11 + 244 * cw, g = 11 + 244 * cw, bl = 12 + 243 * cw;
    r += (226 - r) * cr; g += (35 - g) * cr; bl += (26 - bl) * cr;
    const o = y * row + 1 + x * 3; raw[o] = r; raw[o + 1] = g; raw[o + 2] = bl;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}


// Allege le CSS de chaque page : on retire les regles dont aucune classe n'apparait dans la page.
const DQ = String.fromCharCode(34);
function blocks(css) {
  const r = []; let d = 0, s = 0, q = null;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (q) { if (ch === q) q = null; continue; }
    if (ch === "'" || ch === DQ) { q = ch; continue; }
    if (ch === '{') d++;
    else if (ch === '}') { d--; if (d === 0) { r.push(css.slice(s, i + 1)); s = i + 1; } }
  }
  if (s < css.length) r.push(css.slice(s));
  return r;
}
function purge(css, text) {
  return blocks(css).map((b) => {
    const i = b.indexOf('{');
    if (b.startsWith('@media') || b.startsWith('@supports')) { const k = purge(b.slice(i + 1, -1), text); return k ? b.slice(0, i + 1) + k + '}' : ''; }
    if (b[0] === '@') return b;
    const m = b.slice(0, i).match(/[.][a-z_][a-z0-9_-]*/gi);
    return !m || m.some((c) => text.has(c.slice(1))) ? b : '';
  }).join('');
}

const FAV = 'data:image/svg+xml,' + encodeURIComponent(FAVICON).replace(/'/g, '%27');

const url = (lang, slug, sub) => (lang === 'en' ? '/en/' : '/') + (slug ? slug + '/' : '') + (sub ? sub + '/' : '');
const T = (id, lang) => TOOLS[id][lang];

function shell({ lang, title, desc, path: p, alt, body, ld = [], scripts = '' }) {
  const S = SITE[lang], canon = BASE + p;
  const hl = alt ? `<link rel='alternate' hreflang='${lang}' href='${canon}'>` + Object.entries(alt).filter(([l]) => l !== lang).map(([l, u]) => `<link rel='alternate' hreflang='${l}' href='${BASE + u}'>`).join('') + `<link rel='alternate' hreflang='x-default' href='${BASE + (lang === 'fr' ? p : alt.fr)}'>` : '';
  const sw = alt ? (lang === 'fr' ? `<div class='lang'><span>FR</span><a href='${alt.en}' hreflang='en' lang='en'>EN</a></div>` : `<div class='lang'><a href='${alt.fr}' hreflang='fr' lang='fr'>FR</a><span>EN</span></div>`) : '';
  const nav = ORDER.map((k) => `<a href='${url(lang, T(k, lang).slug)}'>${esc(T(k, lang).name)}</a>`).join('');
  return `<!doctype html><html lang='${lang}'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>${esc(title)}</title><meta name='description' content='${esc(desc)}'><link rel='canonical' href='${canon}'>${hl}<meta name='theme-color' content='#0b0b0c'><link rel='icon' href='${FAV}'><link rel='manifest' href='/manifest.webmanifest'><link rel='apple-touch-icon' href='/icon-192.png'><meta name='apple-mobile-web-app-title' content='Yandess'><meta property='og:type' content='website'><meta property='og:site_name' content='Yandess'><meta property='og:title' content='${esc(title)}'><meta property='og:description' content='${esc(desc)}'><meta property='og:url' content='${canon}'><meta property='og:locale' content='${lang === 'fr' ? 'fr_FR' : 'en_US'}'><meta name='twitter:card' content='summary'><style>${purge(CSS, new Set((body + scripts + sw + ' w top logo lang foot ic').split(/[^A-Za-z0-9_-]+/)))}</style>${ld.map((j) => `<script type='application/ld+json'>${JSON.stringify(j)}</script>`).join('')}</head><body><div class='w'><header class='top'><a class='logo' href='${url(lang)}' aria-label='Yandess'>Yandess<i>.</i></a>${sw}</header></div>${body}<footer class='foot'><div class='w'><a class='logo' href='${url(lang)}'>Yandess<i>.</i></a><p>${esc(S.ftxt)}</p><nav>${nav}<a href='${url(lang, S.aboutSlug)}'>${esc(S.about)}</a></nav></div></footer><script>${scripts}</script></body></html>`;
}

const card = (id, lang, n, feat, find = true) => {
  const t = T(id, lang), S = SITE[lang], num = String(n + 1).padStart(2, '0');
  const ds = find ? ` data-s='${esc(norm([t.name, t.q, TOOLS[id].kw].join(' ')))}'` : '';
  return feat
    ? `<a class='t f' href='${url(lang, t.slug)}'${ds}><span class='n'>${num}</span>${icon(ICON[id])}<span><b>${esc(t.name)}</b><span class='d'>${esc(t.q)}</span><span class='go'>${esc(S.go)} &rarr;</span></span></a>`
    : `<a class='t' href='${url(lang, t.slug)}'${ds}><span class='n'>${num}</span>${icon(ICON[id])}<b>${esc(t.name)}</b><span class='d'>${esc(t.q)}</span></a>`;
};

// accueil
for (const lang of ['fr', 'en']) {
  const S = SITE[lang], p = url(lang);
  const body = `<main><section class='w hero'><h1>${S.tag}</h1><p class='sub'>${esc(S.sub)}</p><ul class='pts'>${S.pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class='inst' id='inst' hidden><button type='button' id='ib'>${icon('install')}<span><b>${esc(INST[lang].t)}</b><span class='d'>${esc(INST[lang].d)}</span></span></button><p class='msg' id='ih' hidden></p></div><div class='find'><input id='q' type='search' placeholder='${esc(S.find)}' aria-label='${esc(S.find)}' autocomplete='off'></div></section>
<section class='w sec' id='outils'><div class='hd'><h2>${esc(S.all)}</h2><span>${ORDER.length}</span></div><div class='grid' id='g'>${ORDER.map((k, i) => card(k, lang, i, i === 0)).join('')}</div><p class='none' id='no' hidden>${esc(S.none)}</p></section>
<section class='band'><div class='w'><div class='why'>${S.why.map((w) => `<div><b>${esc(w[0])}</b><span>${esc(w[1])}</span></div>`).join('')}</div></div></section></main>`;
  put(lang === 'fr' ? 'index.html' : 'en/index.html', shell({ lang, title: S.htitle, desc: S.hdesc, path: p, alt: { fr: url('fr'), en: url('en') }, body, scripts: CORE + ';' + homeJs(lang) + ';' + PREFETCH, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Yandess', url: BASE + '/', inLanguage: lang }] }));
}

// pages outils + pages d'exemples
const sitemap = [];
for (const id of ORDER) {
  const tool = TOOLS[id];
  for (const lang of ['fr', 'en']) {
    const t = tool[lang], S = SITE[lang], alt = { fr: url('fr', tool.fr.slug), en: url('en', tool.en.slug) };
    const variants = [{ s: null, title: t.title, desc: t.desc, h1: t.h1, lead: t.lead, v: null }].concat(lang === 'fr' ? (tool.presets || []).map((p) => ({ s: p.s, title: p.t, desc: p.d, h1: p.h1, lead: p.lead, v: p.v })) : []);
    for (const v of variants) {
      const p = url(lang, t.slug, v.s), crumbs = [['Yandess', url(lang)], [t.name, url(lang, t.slug)]].concat(v.s ? [[v.h1, p]] : []);
      const faq = t.faq.map((f) => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
      const rel = tool.rel.map((r) => card(r, lang, ORDER.indexOf(r), false, false)).join('');
      const body = `<main class='w'><nav class='crumb' aria-label='breadcrumb'><a href='${url(lang)}'>Yandess</a> / ${v.s ? `<a href='${url(lang, t.slug)}'>${esc(t.name)}</a> / ` : ''}${esc(v.s ? strip(v.h1) : t.name)}</nav>
<div class='th'>${icon(ICON[id])}<h1>${esc(v.h1)}</h1></div><p class='lead'>${esc(v.lead)}</p>
<div class='tool' id='app'><noscript><p class='msg'>${lang === 'fr' ? 'Active JavaScript pour utiliser cet outil.' : 'Turn on JavaScript to use this tool.'}</p></noscript></div>
<div class='doc'><h2>${esc(S.how)}</h2><ol>${t.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><h2>${esc(S.faq)}</h2>${faq}</div>
<h2 class='more'>${esc(S.more)}</h2><div class='rel'>${rel}</div></main>`;
      const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, description: v.desc, url: BASE + p, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: lang, offers: { '@type': 'Offer', price: '0', priceCurrency: 'XOF' } },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: strip(c[0]), item: BASE + c[1] })) }];
      const yp = v.v && Object.keys(v.v).length ? `window.YP=${JSON.stringify(v.v)};` : '';
      put((lang === 'fr' ? '' : 'en/') + t.slug + '/' + (v.s ? v.s + '/' : '') + 'index.html', shell({ lang, title: v.title, desc: v.desc, path: p, alt: v.s ? { fr: p, en: alt.en } : alt, body, ld, scripts: yp + CORE + ';' + TOOLJS[id] + ';' + PREFETCH }));
      sitemap.push({ p, alt: v.s ? null : alt, pri: v.s ? '0.6' : id === 'pret' ? '1.0' : '0.8' });
    }
  }
}

// a propos
for (const lang of ['fr', 'en']) {
  const A = ABOUT[lang], S = SITE[lang], alt = { fr: url('fr', SITE.fr.aboutSlug), en: url('en', SITE.en.aboutSlug) };
  put((lang === 'fr' ? '' : 'en/') + S.aboutSlug + '/index.html', shell({ lang, title: A.title + ' | Yandess', desc: A.p[0], path: alt[lang], alt, scripts: PREFETCH, body: `<main class='w'><h1 class='ah'>${esc(A.h1)}</h1><div class='doc'>${A.p.map((x) => `<p>${esc(x)}</p>`).join('')}</div></main>` }));
  sitemap.push({ p: alt[lang], alt, pri: '0.3' });
}
for (const lang of ['fr', 'en']) sitemap.push({ p: url(lang), alt: { fr: url('fr'), en: url('en') }, pri: lang === 'fr' ? '1.0' : '0.9' });

// sitemap, robots, 404, service worker, en-tetes
const day = new Date().toISOString().slice(0, 10);
const alts = (a) => a ? `<xhtml:link rel='alternate' hreflang='fr' href='${BASE + a.fr}'/><xhtml:link rel='alternate' hreflang='en' href='${BASE + a.en}'/><xhtml:link rel='alternate' hreflang='x-default' href='${BASE + a.fr}'/>` : '';
put('sitemap.xml', `<?xml version='1.0' encoding='UTF-8'?>
<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9' xmlns:xhtml='http://www.w3.org/1999/xhtml'>
${sitemap.map((s) => `<url><loc>${BASE + s.p}</loc><lastmod>${day}</lastmod><priority>${s.pri}</priority>${alts(s.alt)}</url>`).join('\n')}
</urlset>
`);
put('robots.txt', `User-agent: *
Allow: /
Sitemap: ${BASE}/sitemap.xml
`);
put('404.html', `<!doctype html><html lang='fr'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Page introuvable | Yandess</title><meta name='robots' content='noindex'><style>${CSS}</style></head><body><div class='w'><header class='top'><a class='logo' href='/'>Yandess<i>.</i></a></header><h1 class='ah'>Cette page n’existe pas.</h1><p class='lead'>Pas grave : tous les outils sont sur la page d’accueil.</p><a class='btn' href='/'>Voir les outils</a></div></body></html>`);
// Ancien service worker (hors ligne) retire a la demande de Mide : ce fichier nettoie les telephones
// qui l'avaient installe (efface le cache puis se supprime). Les nouvelles pages ne l'enregistrent plus.
put('sw.js', `self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())await caches.delete(k);await self.registration.unregister();const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.navigate(c.url))})()));
`);
// installation : manifeste + icones
put('manifest.webmanifest', JSON.stringify({ name: 'Yandess', short_name: 'Yandess', description: 'Des outils simples, pour tout le monde.', lang: 'fr', id: '/', start_url: '/', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#0b0b0c', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }));
put('icon-192.png', iconPng(192));
put('icon-512.png', iconPng(512));
put('_headers', `/sw.js
  Cache-Control: no-cache
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`);

fs.writeFileSync(MANI, JSON.stringify(written.sort(), null, 0));
console.log(`Yandess ${ver} : ${written.length} fichiers (${sitemap.length} pages dans le sitemap).`);
