// Zero-dependency static page generator.  Run:  node tools/build.mjs
// Output is plain static HTML (clean URLs: /about/ -> about/index.html) so hosting is unchanged.
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, categories, nav } from './config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const ph = (v, label) => (v ? esc(v) : `<span class="ph">${esc(label)} &ndash; to be confirmed</span>`);
const addrLink = () => (site.address ? `<a href="${site.mapUrl}" target="_blank" rel="noopener noreferrer">${esc(site.address)}, ${site.country}<span class="visually-hidden"> (opens in Google Maps in a new tab)</span></a>` : ph(null, 'Address'));
const socialLinks = (cls = '') => `<ul class="social-list ${cls}" aria-label="Social media">${site.social.map((n) => `<li><a class="social-link" href="${n.url}" target="_blank" rel="noopener noreferrer" aria-label="ICG Pharma on ${n.name} (opens in a new tab)">${icon(n.icon)}<span class="social-name">${n.name}</span></a></li>`).join('')}</ul>`;
const year = new Date().getFullYear();

/* ---------- shared fragments ---------- */
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3M7.5 15h9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-target" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></g></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .6 3.2 2.2 3.5 5.2"/></g></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/></g></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></g></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-linkedin" viewBox="0 0 24 24"><path d="M5.2 9h3v10h-3zM6.7 4.2a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10.3 9h2.9v1.4c.5-.9 1.600-1.700 3.200-1.700 3.100 0 3.700 2 3.700 4.700V19h-3v-5c0-1.200 0-2.700-1.700-2.700s-1.900 1.300-1.900 2.600V19h-3z" fill="currentColor"/></symbol>
<symbol id="i-facebook" viewBox="0 0 24 24"><path d="M14 8.5V7c0-.8.3-1.2 1.3-1.2H17V3h-2.6C11.700 3 10.500 4.600 10.500 6.800v1.700H8v3h2.500V21H14v-9.500h2.600l.4-3z" fill="currentColor"/></symbol>
<symbol id="i-handshake" viewBox="0 0 24 24"><path d="M3 11l4-4 4 1 4-1 6 5-4 6-3-1-2 2-3-1-2 1zM7 7L3 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5.5C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.5V19c-2.500-1-5.500-1-8 .5-2.500-1.500-5.500-1.500-8-.5z M12 6v13.500" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
</defs></svg>`;

const logoSvg = (cls = "") => `<img class="${cls}" src="/assets/img/logo-full.png" alt="ICG Pharma" width="118" height="48">`;

function header(path) {
  const isActive = (href) => (href === '/' ? path === '/' : path.startsWith(href));
  const items = nav
    .map((n, i) => {
      if (!n.children) return `<li><a href="${n.href}"${isActive(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`;
      const id = `sub-${i}`;
      return `<li class="has-sub"><button type="button" class="sub-toggle${isActive(n.href) ? ' is-current' : ''}" aria-expanded="false" aria-controls="${id}">${n.label} ${icon('chev', 'chev')}</button>
<ul id="${id}" class="sub" hidden>${n.children.map((c) => `<li><a href="${c.href}"${path === c.href ? ' aria-current="page"' : ''}>${c.label}</a></li>`).join('')}</ul></li>`;
    })
    .join('\n');
  return `<header class="site-header" id="top">
<div class="container header-inner">
<a class="brand" href="/" aria-label="${site.name} – home">${logoSvg('brand-mark')}</a>
<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="primary-nav"><span class="visually-hidden">Menu</span>${icon('menu', 'i-open')}${icon('close', 'i-close')}</button>
<nav id="primary-nav" class="primary-nav" aria-label="Primary">
<ul>${items}
<li class="nav-cta"><a class="btn btn-primary btn-sm" href="/contact/"${path === '/contact/' ? ' aria-current="page"' : ''}>Contact us</a></li></ul>
</nav>
</div></header>`;
}

function footer() {
  return `<footer class="site-footer">
<div class="container footer-grid">
<div class="footer-brand">
<a class="brand brand-badge" href="/" aria-label="${site.name} – home">${logoSvg('brand-mark')}</a>
<p>${site.tagline}. Committed to scientific rigour, quality and trust.</p>
${socialLinks()}
</div>
<nav aria-label="Company"><h2 class="footer-h">Company</h2><ul>
<li><a href="/about/">About us</a></li><li><a href="/expertise/">Our expertise</a></li><li><a href="/quality/">Quality</a></li><li><a href="/careers/">Careers</a></li></ul></nav>
<div><h2 class="footer-h">Contact</h2><ul class="contact-list">
<li>${icon('pin')}<span>${addrLink()}</span></li>
${site.phone ? `<li>${icon('phone')}<span><a href="tel:${esc(site.phone.replace(/\s/g, ''))}">${esc(site.phone)}</a></span></li>` : ''}
<li>${icon('mail')}<span>${site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : ph(null, 'Email')}</span></li></ul>
<p><a class="btn btn-outline-light btn-sm" href="/contact/">Get in touch</a></p></div>
</div>
<div class="footer-bottom"><div class="container">
<p>&copy; ${year} ${site.name}. All rights reserved.</p>
<p class="credit"><a href="${site.developer.url}" target="_blank" rel="noopener noreferrer author">Designed &amp; Developed by ${site.developer.name}<span class="visually-hidden"> (opens in a new tab)</span></a></p>
</div></div>
</footer>`;
}

function breadcrumbs(crumbs) {
  if (!crumbs || crumbs.length < 2) return '';
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.href}">${esc(c.name)}</a></li>`))
    .join('')}</ol></nav>`;
}

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/assets/img/logo-mark.png`,
  description: `${site.name} is a pharmaceutical and cosmeceutical company in Egypt.`,
  address: { '@type': 'PostalAddress', streetAddress: 'El Nozha Bridge, Almaza', addressLocality: 'Cairo', postalCode: '11774', addressCountry: 'EG' },
  ...(site.mapUrl ? { hasMap: site.mapUrl } : {}),
  sameAs: site.social.map((n) => n.url),
  ...(site.email ? { email: site.email } : {}),
  ...(site.phone ? { telephone: site.phone } : {}),
};
const webSchema = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: 'en', publisher: { '@id': `${site.url}/#organization` } };

const sitemap = [];

function page({ path, title, description, body, crumbs, noindex = false, hero, schema = [], bodyClass = '' }) {
  const canonical = `${site.url}${path}`;
  const ld = [orgSchema, webSchema, ...schema];
  if (crumbs && crumbs.length > 1)
    ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${site.url}${c.href}` })) });
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/assets/img/logo-mark.png" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/logo-mark.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${site.locale}">
${site.ogImage ? `<meta property="og:image" content="${site.url}${site.ogImage}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap">
<link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap-reboot.min.css">
<link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap-grid.min.css">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<!-- Layout foundation: Moderna by BootstrapMade (https://bootstrapmade.com/), Bootstrap 5 grid. License: https://bootstrapmade.com/license/ -->
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">Skip to main content</a>
${sprite}
${header(path)}
<main id="main" tabindex="-1">
${hero || ''}
${body}
</main>
${footer()}
<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
  // Relative URLs so the site works from any folder and from file:// (404 stays root-absolute: it is served at any depth).
  const depth = path === '/404.html' ? -1 : path.split('/').filter(Boolean).length;
  const prefix = depth < 0 ? null : depth === 0 ? './' : '../'.repeat(depth);
  const finalHtml = prefix === null ? html : html.replace(/(href|src)="\/(?!\/)/g, (_, a) => `${a}="${prefix}`);
  const out = path === '/404.html' ? join(root, '404.html') : join(root, path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, finalHtml);
  if (!noindex) sitemap.push(path);
}

const pageHero = (h1, lead, crumbs) => `<section class="page-hero"><div class="container">${breadcrumbs(crumbs)}<h1>${h1}</h1><p class="lead">${lead}</p></div></section>`;
const section = (cls, inner) => `<section class="section ${cls}"><div class="container">${inner}</div></section>`;
const sectionHead = (eyebrow, h2, p = '') => `<div class="section-head"><p class="eyebrow">${eyebrow}</p><h2>${h2}</h2>${p ? `<p>${p}</p>` : ''}</div>`;
const cta = (h, p, btn = 'Contact us', href = '/contact/') => `<section class="cta"><div class="container"><div><h2>${h}</h2><p>${p}</p></div><a class="btn btn-light" href="${href}">${btn} ${icon('arrow')}</a></div></section>`;
const draftNote = (t = 'Draft copy – pending confirmation by ICG Pharma.') => `<p class="draft-note">${icon('book')}<span>${t}</span></p>`;

/* ---------- forms ---------- */
const field = (id, label, { type = 'text', required = true, autocomplete = '', textarea = false, hint = '', accept = '', rows = 5 } = {}) => {
  const d = `${id}-err${hint ? ` ${id}-hint` : ''}`;
  const attrs = `id="${id}" name="${id}"${required ? ' required' : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''} aria-describedby="${d}"`;
  const control = textarea ? `<textarea ${attrs} rows="${rows}"></textarea>` : `<input type="${type}" ${attrs}${accept ? ` accept="${accept}"` : ''}>`;
  return `<div class="field"><label for="${id}">${label}${required ? ' <span class="req" aria-hidden="true">*</span><span class="visually-hidden">(required)</span>' : ' <span class="opt">(optional)</span>'}</label>${control}${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}<p class="error" id="${id}-err" hidden></p></div>`;
};
const formShell = (name, inner, submit) => `<form class="form" data-form="${name}" novalidate${site.formEndpoint ? ` data-endpoint="${esc(site.formEndpoint)}"` : ''}>
<p class="form-note">Fields marked <span aria-hidden="true">*</span><span class="visually-hidden">with an asterisk</span> are required.</p>
${inner}
<div class="form-status" role="status" aria-live="polite" tabindex="-1" hidden></div>
<button type="submit" class="btn btn-primary">${submit}</button></form>`;

/* ---------- HOME ---------- */
{
  const hero = `<section class="hero"><div class="container hero-grid"><div>
<p class="eyebrow eyebrow-light">Pharmaceutical &amp; cosmeceutical company &middot; Egypt</p>
<h1>Science-led healthcare and skin care, made in Egypt.</h1>
<p class="lead">ICG Pharma develops pharmaceutical and cosmeceutical products with a focus on quality, reliability and trust for healthcare professionals and the people they care for.</p>
<div class="hero-actions"><a class="btn btn-teal" href="/expertise/">Our expertise ${icon('arrow')}</a><a class="btn btn-outline-light" href="/about/">About ICG Pharma</a></div>
</div><div class="hero-art" aria-hidden="true"><img src="/assets/img/hero-molecule.svg" alt="" width="520" height="520" fetchpriority="high"></div></div></section>`;

  const intro = section('', `<div class="row g-5 align-items-center"><div class="col-lg-6">${sectionHead('Who we are', 'A pharmaceutical company built on trust')}
<p>ICG Pharma is an Egyptian pharmaceutical and cosmeceutical company. We bring together scientific knowledge and careful manufacturing and supply practices to serve healthcare professionals and patients.</p>
<p>Our work spans two complementary areas &ndash; pharmaceutical products and cosmeceutical products &ndash; united by a commitment to quality and responsible communication.</p>
<p><a class="link-arrow" href="/about/">Learn more about us ${icon('arrow')}</a></p></div>
<div class="col-lg-6"><ul class="facts"><li><strong>2</strong><span>business areas: pharmaceutical and cosmeceutical</span></li><li><strong>Egypt</strong><span>based pharmaceutical company</span></li>
${site.stats.map((s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`).join('')}</ul>
${draftNote('Additional company figures (founding year, team size, portfolio size) will be shown here once verified.')}</div></div>`);

  const expertise = section('section-alt', `${sectionHead('Our expertise', 'Pharmaceutical and cosmeceutical expertise')}<div class="row g-4">${categories
    .map((c) => `<div class="col-md-6"><article class="card-x"><span class="card-icon">${icon(c.icon)}</span><h3>${c.name}</h3><p>${c.summary}</p><a class="link-arrow" href="/expertise/#${c.slug}">Learn more about ${c.short.toLowerCase()} ${icon('arrow')}</a></article></div>`)
    .join('')}</div><p class="center"><a class="link-arrow" href="/expertise/">Explore our expertise ${icon('arrow')}</a></p>`);

  const why = section('', `${sectionHead('Why ICG Pharma', 'Why choose ICG Pharma?')}<div class="row g-4">${[
    ['shield', 'Quality-first mindset', 'Quality guides how we plan, make and supply every product.'],
    ['flask', 'Science-driven approach', 'Decisions are grounded in scientific evidence and professional standards.'],
    ['handshake', 'Reliable partnership', 'Clear communication and dependable service for partners and customers.'],
    ['users', 'People who care', 'A professional team committed to patient and customer wellbeing.'],
  ].map(([i, h, p]) => `<div class="col-sm-6 col-lg-3"><div class="feature"><span class="card-icon">${icon(i)}</span><h3>${h}</h3><p>${p}</p></div></div>`).join('')}</div>${draftNote()}`);

  const quality = `<section class="section band"><div class="container row g-5 align-items-center"><div class="col-lg-7"><p class="eyebrow eyebrow-light">Quality &amp; commitment</p><h2>Quality is a commitment, not a claim</h2><p>We believe trust in medicine is earned through consistent, transparent practice. We will publish our quality systems, standards and any certifications here only once they have been verified and documented.</p><a class="btn btn-teal" href="/quality/">Our quality commitment ${icon('arrow')}</a></div>
<div class="col-lg-5"><ul class="checks">${['Responsible, accurate communication', 'Continuous improvement', 'Respect for patients and professionals'].map((t) => `<li>${icon('check')}${t}</li>`).join('')}</ul></div></div></section>`;

  const vm = section('', `<div class="row g-4"><div class="col-md-6"><article class="card-x"><span class="card-icon">${icon('eye')}</span><h2 class="h3">Our vision</h2><p>To be a trusted Egyptian name in pharmaceutical and cosmeceutical care, recognised for quality and integrity.</p></article></div>
<div class="col-md-6"><article class="card-x"><span class="card-icon">${icon('target')}</span><h2 class="h3">Our mission</h2><p>To develop and supply dependable pharmaceutical and cosmeceutical products that support health and wellbeing, guided by science and responsibility.</p></article></div></div>${draftNote('Vision and mission wording is draft copy pending ICG Pharma approval.')}`);

  page({
    path: '/',
    title: 'ICG Pharma | Pharmaceutical Company in Egypt',
    description: 'ICG Pharma is a pharmaceutical and cosmeceutical company in Egypt, committed to quality, science and trust. Discover our expertise.',
    hero,
    body: intro + expertise + why + quality + vm + cta('Partner with ICG Pharma', 'Questions about our company or opportunities? Get in touch with our team.'),
  });
}

/* ---------- ABOUT ---------- */
{
  const crumbs = [{ name: 'Home', href: '/' }, { name: 'About us', href: '/about/' }];
  const values = [
    ['shield', 'Integrity', 'We act honestly and transparently in everything we do.'],
    ['flask', 'Scientific rigour', 'We base our work on evidence and professional standards.'],
    ['users', 'Care for people', 'Patients, customers and colleagues are at the centre of our decisions.'],
    ['target', 'Excellence', 'We aim for consistent quality and continuous improvement.'],
  ];
  page({
    path: '/about/', crumbs,
    title: 'About ICG Pharma | Egyptian Pharmaceutical Company',
    description: 'Learn about ICG Pharma, an Egyptian pharmaceutical and cosmeceutical company: our overview, mission, vision, values and commitment.',
    hero: pageHero('About ICG Pharma', 'An Egyptian pharmaceutical and cosmeceutical company committed to quality and trust.', crumbs),
    body:
      section('', `<div class="row g-5"><div class="col-lg-7">${sectionHead('Company overview', 'Who we are')}<p>ICG Pharma is a pharmaceutical and cosmeceutical company based in Egypt. We work to deliver products that healthcare professionals and consumers can rely on, supported by a culture of quality, scientific thinking and integrity.</p><p>Our activities are organised around two areas of expertise: pharmaceutical products and cosmeceutical products.</p>${draftNote('Extended company profile to be supplied by ICG Pharma.')}</div>
<div class="col-lg-5"><div class="card-x"><h3>Company history</h3><p class="ph-block">Company history and milestones &ndash; to be confirmed. Please provide the founding year and key milestones to publish a verified timeline.</p></div></div></div>`) +
      section('section-alt', `<div class="row g-4"><div class="col-md-6"><article class="card-x"><span class="card-icon">${icon('target')}</span><h2 class="h3">Mission</h2><p>To develop and supply dependable pharmaceutical and cosmeceutical products that support health and wellbeing, guided by science and responsibility.</p></article></div>
<div class="col-md-6"><article class="card-x"><span class="card-icon">${icon('eye')}</span><h2 class="h3">Vision</h2><p>To be a trusted Egyptian name in pharmaceutical and cosmeceutical care, recognised for quality and integrity.</p></article></div></div>${draftNote('Mission and vision are draft copy pending approval.')}`) +
      section('', `${sectionHead('Core values', 'What guides us')}<div class="row g-4">${values.map(([i, h, p]) => `<div class="col-sm-6 col-lg-3"><div class="feature"><span class="card-icon">${icon(i)}</span><h3>${h}</h3><p>${p}</p></div></div>`).join('')}</div>`) +
      section('section-alt', `<div class="row g-5 align-items-center"><div class="col-lg-8">${sectionHead('Our commitment', 'A commitment to patients, partners and the community')}<p>We are committed to responsible, accurate communication about our products and to continuously improving how we work. Read more about our approach on the <a href="/quality/">quality page</a>.</p></div></div>`) +
      cta('Work with us', 'Explore career opportunities or get in touch with our team.', 'View careers', '/careers/'),
  });
}

/* ---------- EXPERTISE ---------- */
{
  const crumbs = [{ name: 'Home', href: '/' }, { name: 'Our expertise', href: '/expertise/' }];
  page({
    path: '/expertise/', crumbs,
    title: 'Pharmaceutical & Cosmeceutical Expertise | ICG Pharma',
    description: 'Explore ICG Pharma’s expertise in pharmaceutical and cosmeceutical products, developed in Egypt with a focus on science and quality.',
    hero: pageHero('Our expertise', 'Two complementary areas that bring scientific care to health and skin.', crumbs),
    body:
      categories.map((c, i) => section(i % 2 ? 'section-alt' : '', `<div id="${c.slug}" class="row g-5 align-items-center"><div class="col-lg-7"><p class="eyebrow">${c.short}</p><h2>${c.name}</h2><p>${c.intro}</p></div><div class="col-lg-5"><div class="card-x center-card"><span class="card-icon card-icon-lg">${icon(c.icon)}</span><p>${c.summary}</p></div></div></div>`)).join('') +
      section('', `${sectionHead('Where they meet', 'Pharmaceutical thinking in every product', 'Cosmeceuticals sit between pharmaceuticals and cosmetics. ICG Pharma’s pharmaceutical background informs how we approach both areas: with scientific discipline and a focus on quality.')}${draftNote('Detailed capabilities (R&D, manufacturing, therapeutic areas) will be added once confirmed. None are claimed at this time.')}`) +
      cta('Want to know more?', 'Contact our team for more information about ICG Pharma.'),
  });
}

/* ---------- QUALITY ---------- */
{
  const crumbs = [{ name: 'Home', href: '/' }, { name: 'Quality', href: '/quality/' }];
  page({
    path: '/quality/', crumbs,
    title: 'Quality Commitment | ICG Pharma',
    description: 'ICG Pharma’s commitment to quality, integrity and responsible communication in pharmaceutical and cosmeceutical products.',
    hero: pageHero('Our quality commitment', 'Trust in healthcare is earned through consistent, transparent practice.', crumbs),
    body:
      section('', `<div class="row g-4">${[
        ['shield', 'Quality in everything we do', 'Quality is considered at every stage of our work, from planning to supply.'],
        ['book', 'Accurate communication', 'We describe our products and company honestly, without exaggeration.'],
        ['flask', 'Scientific approach', 'We rely on evidence and professional standards when making decisions.'],
        ['target', 'Continuous improvement', 'We review how we work and look for ways to do it better.'],
      ].map(([i, h, p]) => `<div class="col-md-6"><article class="card-x"><span class="card-icon">${icon(i)}</span><h2 class="h3">${h}</h2><p>${p}</p></article></div>`).join('')}</div>`) +
      section('section-alt', `<div class="narrow"><h2>Standards and certifications</h2><p class="ph-block">Quality systems, manufacturing standards, regulatory registrations and certifications &ndash; to be confirmed. These will be listed here only after ICG Pharma supplies documented, verifiable information.</p></div>`) +
      cta('Questions about quality?', 'Our team is happy to discuss our approach.'),
  });
}

/* ---------- CAREERS ---------- */
{
  const crumbs = [{ name: 'Home', href: '/' }, { name: 'Careers', href: '/careers/' }];
  const form = formShell('careers',
    field('name', 'Full name', { autocomplete: 'name' }) + field('email', 'Email address', { type: 'email', autocomplete: 'email' }) + field('phone', 'Phone number', { type: 'tel', autocomplete: 'tel', required: false }) +
    field('position', 'Position or area of interest', { hint: 'For example: “General application”.' }) +
    field('cv', 'CV / resume', { type: 'file', accept: '.pdf,.doc,.docx', hint: 'PDF or Word document, up to 5 MB.' }) +
    field('message', 'Cover note', { textarea: true, required: false }), 'Submit application');
  page({
    path: '/careers/', crumbs,
    title: 'Careers at ICG Pharma | Pharmaceutical Jobs in Egypt',
    description: 'Join ICG Pharma. Learn about careers at an Egyptian pharmaceutical and cosmeceutical company and send your application.',
    hero: pageHero('Careers at ICG Pharma', 'Build a career in pharmaceuticals and cosmeceuticals with a team that values quality and people.', crumbs),
    body: section('', `<div class="row g-5"><div class="col-lg-5"><h2>Join our team</h2><p>We welcome applications from motivated professionals who share our commitment to quality and integrity. Submit your details and CV and we will keep them on file for suitable opportunities.</p><div class="card-x card-auto"><h3>Open positions</h3><p class="ph-block">No vacancies are published yet. Open roles &ndash; to be confirmed.</p></div><p>Recruitment email: ${site.recruitmentEmail ? `<a href="mailto:${esc(site.recruitmentEmail)}">${esc(site.recruitmentEmail)}</a>` : ph(null, 'Recruitment email')}</p></div><div class="col-lg-7"><div class="card-x">${form}</div></div></div>`),
  });
}

/* ---------- CONTACT ---------- */
{
  const crumbs = [{ name: 'Home', href: '/' }, { name: 'Contact us', href: '/contact/' }];
  const form = formShell('contact',
    field('name', 'Full name', { autocomplete: 'name' }) + field('email', 'Email address', { type: 'email', autocomplete: 'email' }) + field('subject', 'Subject') + field('message', 'Message', { textarea: true }), 'Send message');
  page({
    path: '/contact/', crumbs,
    title: 'Contact ICG Pharma | Pharmaceutical Company in Egypt',
    description: 'Contact ICG Pharma, a pharmaceutical and cosmeceutical company in Egypt. Send us a message or find our contact details.',
    hero: pageHero('Contact us', 'We would be glad to hear from you.', crumbs),
    body: section('', `<div class="row g-5"><div class="col-lg-5"><h2>Contact details</h2><ul class="contact-list contact-list-lg">
<li>${icon('pin')}<span><strong>Location</strong><br>${addrLink()}</span></li>
${site.phone ? `<li>${icon('phone')}<span><strong>Phone</strong><br><a href="tel:${esc(site.phone.replace(/\s/g, ''))}">${esc(site.phone)}</a></span></li>` : ''}
<li>${icon('mail')}<span><strong>Email</strong><br>${site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : ph(null, 'Email')}</span></li>
</ul>
<h3 class="social-h">Follow us</h3>${socialLinks('social-list-dark')}</div>
<div class="col-lg-7"><div class="card-x"><h2 class="h3">Send us a message</h2>${form}</div></div></div>`),
  });
}

/* ---------- 404 ---------- */
page({
  path: '/404.html', noindex: true,
  title: 'Page not found | ICG Pharma',
  description: 'The page you are looking for could not be found.',
  hero: pageHero('Page not found', 'Sorry, we could not find the page you were looking for.', null),
  body: section('', `<p class="narrow">Try one of these pages instead:</p><ul class="narrow"><li><a href="/">Home</a></li><li><a href="/expertise/">Our expertise</a></li><li><a href="/contact/">Contact us</a></li></ul>`),
});

/* ---------- sitemap / robots ---------- */
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((p) => `  <url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${sitemap.length} indexable pages.`);
