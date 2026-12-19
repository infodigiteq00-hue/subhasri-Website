#!/usr/bin/env python3
"""Builds the inner pages of the site.

Each page's content lives in pages/<slug>.html (with a small header block of
title / description / group). This script wraps it in pages/_layout.html with
the shared header (menu) and footer, and writes <slug>.html next to index.html.
It also refreshes the header and footer inside index.html, between the
<!-- site-header --> and <!-- site-footer --> markers, so every page matches.

Run it after editing anything in pages/:   python3 build-pages.py
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
V = '83'   # cache-busting version for css/js

# the site menu: (label, [(title, href, hint), ...]) or (label, href)
NAV = [
    ('Company', 'company', [
        ('Company Profile', 'company-profile.html', 'The company at a glance'),
        ('About Us', 'about-us.html', 'Our story since 1989'),
        ('Why Subhasri?', 'why-subhasri.html', 'Six reasons customers stay'),
        ('Our Plants', 'our-plants.html', 'Automated, grit-free production'),
        ('Lab and R&D', 'lab-and-rd.html', 'Testing, development, master samples'),
        ('Policy & Certification', 'policy-certification.html', 'ISO, Export House, EcoVadis'),
    ]),
    ('Customers', 'customers', [
        ('Products', 'products.html', 'The full phthalocyanine range'),
        ('Grade specifications', 'products.html#grade-specifications', 'RGB values and suitability by application'),
        ('Colour Guide', 'colour-guide.html', 'Find the grade for your application'),
        ('Packaging', 'packaging.html', 'Clean, plastic-free valve bags'),
    ]),
    ('Environment', 'environment', 'environment.html'),
    ('News & Events', 'news', [
        ('News & Events', 'news.html', 'Milestones and moments'),
        ('Gallery', 'gallery.html', 'Life at Subhasri in pictures'),
    ]),
    ('CSR', 'csr', [
        ('CSR', 'csr.html', 'Education, health and community'),
        ('EeMiKa', 'eemika.html', 'Empowering minds for a brighter future'),
    ]),
    ('Contact', 'contact', [
        ('Contact Us', 'contact-us.html', 'Factory address and enquiries'),
        ('Careers', 'careers.html', 'Grow with Subhasri'),
        ('Supplier', 'supplier.html', 'Register as a vendor'),
    ]),
]

CHEVRON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def header(current='', home=False):
    logo_href = '#top' if home else 'index.html'
    items, mitems = [], []
    for label, key, sub in NAV:
        cur = ' is-current' if key == current else ''
        if isinstance(sub, str):
            ac = ' aria-current="page"' if key == current else ''
            items.append(f'<li class="nav__item{cur}"><a class="nav__top" href="{sub}"{ac}>{label}</a></li>')
            mitems.append(f'<a class="mnav__solo" href="{sub}">{label}</a>')
            continue
        here = ' aria-current="page"'
        links = ''.join(
            f'<a href="{h}"{here if h == current_href else ""}><b>{html.escape(t)}</b><span>{html.escape(hint)}</span></a>'
            for t, h, hint in sub)
        items.append(
            f'<li class="nav__item has-menu{cur}"><button class="nav__top" type="button" aria-expanded="false" aria-controls="menu-{key}">{label}{CHEVRON}</button>'
            f'<div class="nav__panel" id="menu-{key}">{links}</div></li>')
        mlinks = ''.join(f'<a href="{h}">{html.escape(t)}</a>' for t, h, _ in sub)
        mitems.append(f'<details class="mnav__group"{" open" if key == current else ""}><summary>{label}{CHEVRON}</summary><div>{mlinks}</div></details>')
    cta = '#contact' if home else 'index.html#contact'
    return f'''<!-- site-header -->
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="{logo_href}" aria-label="Subhasri Pigments, home"><img src="assets/logo-300.webp" alt="Subhasri" width="147" height="30"></a>
    <nav class="nav" aria-label="Main"><ul class="nav__list">{''.join(items)}</ul></nav>
    <a class="btn btn--primary nav__cta" href="{cta}">Request a call back</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span></span><span></span></button>
  </div>
  <div class="mnav" id="mnav" hidden>
    <nav class="mnav__inner" aria-label="Menu">{''.join(mitems)}<a class="btn btn--primary" href="{cta}">Request a call back</a></nav>
  </div>
</header>
<!-- /site-header -->'''


def footer(home=False):
    groups = {key: sub for _, key, sub in NAV}
    col = lambda title, links: (f'<nav aria-label="{title}"><h4>{title}</h4>'
                                + ''.join(f'<a href="{h}">{html.escape(t)}</a>' for t, h, *_ in links) + '</nav>')
    cols = [col('Company', groups['company']),
            col('Customers', groups['customers']),
            col('Community', groups['news'] + groups['csr'] + [('Environment', 'environment.html')]),
            col('Work with us', groups['contact'])]
    credit = '<span>Earth imagery: <a href="https://visibleearth.nasa.gov/" rel="noopener">NASA Visible Earth</a></span>' if home else ''
    return f'''<!-- site-footer -->
<footer class="site-footer">
  <div class="wrap">
    <div class="footer__top">
      <img class="footer__logo" src="assets/logo-1000.webp" srcset="assets/logo-1000.webp 1000w, assets/logo-2000.webp 1996w" sizes="min(440px, 76vw)" alt="Subhasri" width="1996" height="407" loading="lazy">
      <p class="footer__tag">House of premium quality pigments</p>
    </div>
    <div class="footer__cols footer__cols--site">
      {''.join(cols)}
      <div>
        <h4>Get in touch</h4>
        <a href="mailto:dhananjay.s@subhasripigments.com">dhananjay.s@subhasripigments.com</a>
        <a href="tel:+912646221780">+91 (2646) 22 1780</a>
        <span>GIDC Estate, Ankleshwar 393 002, Gujarat, India</span>
      </div>
    </div>
    <ul class="footer__certs" aria-label="Certifications, registrations and ratings">
      <li><a href="why-subhasri.html#reach"><img class="footer__logo" src="assets/certs/mark-reach.webp" alt="" width="80" height="76" loading="lazy"><span>REACH registered<em>EU chemicals regulation</em></span></a></li>
      <li><a href="policy-certification.html#certificates"><img class="footer__round" src="assets/certs/ecovadis-bronze-2025.webp" alt="" width="56" height="56" loading="lazy"><span>EcoVadis Bronze<em>Top 35%, 2025</em></span></a></li>
      <li><a href="policy-certification.html#certificates"><img class="footer__logo" src="assets/certs/mark-bureau-veritas.webp" alt="" width="65" height="76" loading="lazy"><span>ISO 9001 &amp; 14001<em>Bureau Veritas</em></span></a></li>
      <li><a href="policy-certification.html#certificates"><img class="footer__logo" src="assets/certs/mark-kvqa.webp" alt="" width="78" height="76" loading="lazy"><span>ISO 45001 health &amp; safety<em>KVQA Assessment</em></span></a></li>
      <li><a href="policy-certification.html#policies"><img class="footer__doc" src="assets/certs/quality-env-policy-sm.webp" alt="" width="54" height="76" loading="lazy"><span>Quality &amp; environmental policy<em>Signed, Rev. 03 · 2020</em></span></a></li>
      <li><a href="policy-certification.html#certificates"><b class="footer__mark footer__mark--stars" aria-hidden="true">★★★</b><span>Three Star Export House</span></a></li>
    </ul>
    <div class="footer__base">
      <span>© <span data-year>2026</span> Subhasri Pigments Pvt Ltd</span>
      {credit}
      <a href="#top">Back to top ↑</a>
    </div>
  </div>
</footer>
<!-- /site-footer -->'''


current_href = ''


def parse(src):
    m = re.match(r'\s*<!--(.*?)-->', src, re.S)
    meta = {}
    if m:
        for line in m.group(1).strip().splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                meta[k.strip()] = v.strip()
        src = src[m.end():]
    return meta, src.strip()


def blocks():
    """Generated chunks a page can pull in with {{name}}."""
    import pagedata
    return pagedata.blocks(ROOT)


def build():
    global current_href
    layout = open(os.path.join(ROOT, 'pages', '_layout.html')).read()
    gen = blocks()
    built = []
    for name in sorted(os.listdir(os.path.join(ROOT, 'pages'))):
        if name.startswith('_') or not name.endswith('.html'):
            continue
        slug = name[:-5]
        meta, content = parse(open(os.path.join(ROOT, 'pages', name)).read())
        current_href = slug + '.html'
        for key, val in gen.items():
            content = content.replace('{{' + key + '}}', val)
        css_version = V
        css = f'<link rel="stylesheet" href="css/pages/{slug}.css?v={css_version}">' if os.path.exists(os.path.join(ROOT, 'css', 'pages', slug + '.css')) else ''
        js_version = V
        js = f'<script src="js/pages/{slug}.js?v={js_version}"></script>' if os.path.exists(os.path.join(ROOT, 'js', 'pages', slug + '.js')) else ''
        body_attrs = ' data-hero="dark"' if meta.get('header') == 'dark' else ''
        out = (layout.replace('{{title}}', html.escape(meta.get('title', slug)))
               .replace('{{description}}', html.escape(meta.get('description', '')))
               .replace('{{slug}}', slug).replace('{{body_attrs}}', body_attrs)
               .replace('{{css}}', css).replace('{{js}}', js)
               .replace('{{header}}', header(meta.get('group', '')))
               .replace('{{footer}}', footer())
               .replace('{{content}}', content).replace('{{v}}', V))
        left = re.findall(r'\{\{[a-z_:]+\}\}', out)
        if left:
            raise SystemExit(f'{name}: unfilled {left}')
        open(os.path.join(ROOT, slug + '.html'), 'w').write(out)
        built.append(slug)

    # the homepage keeps its own content; only its header and footer are refreshed
    current_href = 'index.html'
    p = os.path.join(ROOT, 'index.html')
    s = open(p).read()
    s = re.sub(r'<!-- site-header -->.*?<!-- /site-header -->', lambda m: header(home=True), s, flags=re.S)
    s = re.sub(r'<!-- site-footer -->.*?<!-- /site-footer -->', lambda m: footer(home=True), s, flags=re.S)
    open(p, 'w').write(s)
    print('built', len(built), 'pages:', ', '.join(built))


if __name__ == '__main__':
    import sys
    sys.path.insert(0, os.path.join(ROOT, 'pages'))
    build()
