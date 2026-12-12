// Yandess : génère le site statique à la racine du dépôt. Aucune dépendance. Lancer : node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ORDER, ICON, JS, SITE, ABOUT, TOOLS } from './src/data.mjs';
import { DEFS, sprite, icon, FAVICON } from './src/icons.mjs';

const ROOT = process.env.OUT || path.dirname(new URL(import.meta.url).pathname);
const BASE = (process.env.SITE_URL || 'https://yandess.pages.dev').replace(/\/$/, '');
const MANI = path.join(ROOT, '.build-manifest.json');
const written = [];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = (s) => s.replace(/<[^>]+>/g, '');
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// nettoyer l’ancienne génération
if (fs.existsSync(MANI)) for (const f of JSON.parse(fs.readFileSync(MANI, 'utf8'))) fs.rmSync(path.join(ROOT, f), { force: true });
function put(rel, data) { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); written.push(rel); }

// ressources
const css = fs.readFileSync('src/css/style.css', 'utf8');
const core = fs.readFileSync('src/js/core.js', 'utf8');
const ver = crypto.createHash('sha1').update(css + core + ORDER.map((k) => fs.readFileSync(`src/js/${JS[k]}.js`, 'utf8')).join('')).digest('hex').slice(0, 8);
put('a/s.css', css); put('a/c.js', core); put('a/f.svg', FAVICON);
for (const k of ORDER) put(`a/${JS[k]}.js`, fs.readFileSync(`src/js/${JS[k]}.js`, 'utf8'));

const url = (lang, slug, sub) => (lang === 'en' ? '/en/' : '/') + (slug ? slug + '/' : '') + (sub ? sub + '/' : '');
const T = (id, lang) => TOOLS[id][lang];
const FONT = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap';

function shell({ lang, title, desc, path: p, alt, body, ids, ld = [], scripts = '', noindex = false }) {
  const S = SITE[lang], canon = BASE + p;
  const hl = alt ? `<link rel="alternate" hreflang="${lang}" href="${canon}">` + Object.entries(alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${BASE + u}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${BASE + (lang === 'fr' ? p : alt.fr)}">` : '';
  const sw = alt ? (lang === 'fr' ? `<div class="lang"><span>FR</span><a href="${alt.en}" hreflang="en" lang="en">EN</a></div>` : `<div class="lang"><a href="${alt.fr}" hreflang="fr" lang="fr">FR</a><span>EN</span></div>`) : '';
  const nav = ORDER.map((k) => `<a href="${url(lang, T(k, lang).slug)}">${esc(T(k, lang).name)}</a>`).join('');
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">${noindex ? '<meta name="robots" content="noindex">' : ''}${hl}<meta name="theme-color" content="#0b0b0c"><link rel="icon" href="/a/f.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest"><meta property="og:type" content="website"><meta property="og:site_name" content="Yandess"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_US'}"><meta name="twitter:card" content="summary"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONT}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${FONT}"></noscript><link rel="stylesheet" href="/a/s.css?v=${ver}">${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('')}</head><body>${DEFS}${ids && ids.length ? sprite(ids) : ''}<div class="w"><header class="top"><a class="logo" href="${url(lang)}" aria-label="Yandess">Yandess<i>.</i></a>${sw}</header></div>${body}<footer class="foot"><div class="w"><a class="logo" href="${url(lang)}">Yandess<i>.</i></a><p>${esc(S.ftxt)}</p><nav>${nav}<a href="${url(lang, S.aboutSlug)}">${esc(S.about)}</a></nav></div></footer>${scripts}</body></html>`;
}

const card = (id, lang, n, feat) => {
  const t = T(id, lang), S = SITE[lang], num = String(n + 1).padStart(2, '0');
  const kw = norm([t.name, t.q, TOOLS[id].kw].join(' '));
  return feat
    ? `<a class="t f" href="${url(lang, t.slug)}" data-s="${esc(kw)}" style="animation-delay:.05s"><span class="n">${num}</span>${icon(ICON[id])}<span><b>${esc(t.name)}</b><span class="d">${esc(t.q)}</span><span class="go">${esc(S.go)} &rarr;</span></span></a>`
    : `<a class="t" href="${url(lang, t.slug)}" data-s="${esc(kw)}" style="animation-delay:${(0.05 + n * 0.04).toFixed(2)}s"><span class="n">${num}</span>${icon(ICON[id])}<b>${esc(t.name)}</b><span class="d">${esc(t.q)}</span></a>`;
};

// accueil
for (const lang of ['fr', 'en']) {
  const S = SITE[lang], p = url(lang);
  const body = `<main><section class="w hero"><h1>${S.tag}</h1><p class="sub">${esc(S.sub)}</p><ul class="pts">${S.pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="find"><input id="q" type="search" placeholder="${esc(S.find)}" aria-label="${esc(S.find)}" autocomplete="off"></div></section>
<section class="w sec" id="outils"><div class="hd"><h2>${esc(S.all)}</h2><span>${ORDER.length}</span></div><div class="grid" id="g">${ORDER.map((k, i) => card(k, lang, i, i === 0)).join('')}</div><p class="none" id="no" hidden>${esc(S.none)}</p></section>
<section class="band"><div class="w"><div class="why">${S.why.map((w) => `<div><b>${esc(w[0])}</b><span>${esc(w[1])}</span></div>`).join('')}</div></div></section></main>`;
  const js = `<script>(function(){var q=document.getElementById('q'),c=document.querySelectorAll('#g .t'),n=document.getElementById('no');q.addEventListener('input',function(){var v=q.value.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim(),k=0;c.forEach(function(e){var m=!v||e.getAttribute('data-s').indexOf(v)>-1;e.hidden=!m;if(m)k++});n.hidden=k>0})})();</script><script defer src="/a/c.js?v=${ver}"></script>`;
  put(lang === 'fr' ? 'index.html' : 'en/index.html', shell({ lang, title: S.htitle, desc: S.hdesc, path: p, alt: { fr: url('fr'), en: url('en') }, body, ids: ORDER.map((k) => ICON[k]), scripts: js, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Yandess', url: BASE + '/', inLanguage: lang }] }));
}

// pages outils + exemples
const sitemap = [];
for (const id of ORDER) {
  const tool = TOOLS[id];
  for (const lang of ['fr', 'en']) {
    const t = tool[lang], S = SITE[lang], alt = { fr: url('fr', tool.fr.slug), en: url('en', tool.en.slug) };
    const variants = [{ s: null, title: t.title, desc: t.desc, h1: t.h1, lead: t.lead, v: null }].concat(lang === 'fr' ? (tool.presets || []).map((p) => ({ s: p.s, title: p.t, desc: p.d, h1: p.h1, lead: p.lead, v: p.v })) : []);
    for (const v of variants) {
      const p = url(lang, t.slug, v.s), crumbs = [['Yandess', url(lang)], [t.name, url(lang, t.slug)]].concat(v.s ? [[v.h1, p]] : []);
      const faq = t.faq.map((f) => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
      const rel = tool.rel.map((r, i) => card(r, lang, ORDER.indexOf(r), false).replace(/ style="[^"]*"/, '').replace(' data-s="', ' data-x="')).join('');
      const body = `<main class="w"><nav class="crumb" aria-label="breadcrumb"><a href="${url(lang)}">Yandess</a> / ${v.s ? `<a href="${url(lang, t.slug)}">${esc(t.name)}</a> / ` : ''}${esc(v.s ? strip(v.h1) : t.name)}</nav>
<div class="th">${icon(ICON[id])}<h1>${esc(v.h1)}</h1></div><p class="lead">${esc(v.lead)}</p>
<div class="tool" id="app"><noscript><p class="msg">${lang === 'fr' ? 'Active JavaScript pour utiliser cet outil.' : 'Turn on JavaScript to use this tool.'}</p></noscript></div>
<div class="doc"><h2>${esc(S.how)}</h2><ol>${t.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><h2>${esc(S.faq)}</h2>${faq}</div>
<h2 style="font-size:15px;text-transform:uppercase;letter-spacing:.09em;margin:34px 0 4px">${esc(S.more)}</h2><div class="rel">${rel}</div></main>`;
      const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, description: v.desc, url: BASE + p, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: lang, offers: { '@type': 'Offer', price: '0', priceCurrency: 'XOF' } },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: strip(c[0]), item: BASE + c[1] })) }];
      const yp = v.v && Object.keys(v.v).length ? `<script>window.YP=${JSON.stringify(v.v)}</script>` : '';
      const scripts = `${yp}<script defer src="/a/c.js?v=${ver}"></script><script defer src="/a/${JS[id]}.js?v=${ver}"></script>`;
      put((lang === 'fr' ? '' : 'en/') + t.slug + '/' + (v.s ? v.s + '/' : '') + 'index.html', shell({ lang, title: v.title, desc: v.desc, path: p, alt: v.s ? { fr: p, en: alt.en } : alt, body, ids: [ICON[id], ...tool.rel.map((r) => ICON[r])], ld, scripts }));
      sitemap.push({ p, alt: v.s ? null : alt, pri: v.s ? '0.6' : id === 'pret' ? '1.0' : '0.8' });
    }
  }
}

// à propos
for (const lang of ['fr', 'en']) {
  const A = ABOUT[lang], S = SITE[lang], alt = { fr: url('fr', SITE.fr.aboutSlug), en: url('en', SITE.en.aboutSlug) };
  put((lang === 'fr' ? '' : 'en/') + S.aboutSlug + '/index.html', shell({ lang, title: A.title + ' | Yandess', desc: A.p[0], path: alt[lang], alt, body: `<main class="w"><h1 style="font-size:clamp(30px,8vw,52px);padding:14px 0 10px">${esc(A.h1)}</h1><div class="doc">${A.p.map((x) => `<p>${esc(x)}</p>`).join('')}</div></main>` }));
  sitemap.push({ p: alt[lang], alt, pri: '0.3' });
}
for (const lang of ['fr', 'en']) sitemap.push({ p: url(lang), alt: { fr: url('fr'), en: url('en') }, pri: lang === 'fr' ? '1.0' : '0.9' });

// sitemap, robots, 404, manifest, sw, headers
const day = new Date().toISOString().slice(0, 10);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.map((s) => `<url><loc>${BASE + s.p}</loc><lastmod>${day}</lastmod><priority>${s.pri}</priority>${s.alt ? `<xhtml:link rel="alternate" hreflang="fr" href="${BASE + s.alt.fr}"/><xhtml:link rel="alternate" hreflang="en" href="${BASE + s.alt.en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${BASE + s.alt.fr}"/>` : ''}</url>`).join('\n')}\n</urlset>\n`);
put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
put('404.html', `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page introuvable | Yandess</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/a/s.css?v=${ver}"></head><body><div class="w"><header class="top"><a class="logo" href="/">Yandess<i>.</i></a></header><h1 style="padding:30px 0 10px">Cette page n’existe pas.</h1><p class="lead">Pas grave : tous les outils sont sur la page d’accueil.</p><a class="btn" href="/">Voir les outils</a></div></body></html>`);
put('manifest.webmanifest', JSON.stringify({ name: 'Yandess', short_name: 'Yandess', description: 'Des outils simples, pour tout le monde.', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#0b0b0c', icons: [{ src: '/a/f.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] }));
put('sw.js', `const V='yandess-${ver}';\nself.addEventListener('install',()=>self.skipWaiting());\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;\ne.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>m||c.match('/'));return m||f})))});\n`);
put('_headers', `/a/*\n  Cache-Control: public, max-age=31536000, immutable\n/sw.js\n  Cache-Control: no-cache\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

fs.writeFileSync(MANI, JSON.stringify(written.sort(), null, 0));
console.log(`Yandess ${ver} : ${written.length} fichiers (${sitemap.length} pages dans le sitemap).`);
