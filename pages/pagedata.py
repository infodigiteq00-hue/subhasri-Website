"""Generated chunks for the inner pages: lists, albums, stories and the colour data.
Sources live in ref/pages/ (copied from subhasripigments.com):
  posts.json         CSR stories and gallery albums (title, text, photos)
  colour-guide.json  every grade with its ratings per application and its swatch colours
  lists.json         the countries and raw materials from the site's forms
Photos are in assets/pages/ with their sizes in assets/pages/manifest.json."""
import html, json, os, re

esc = html.escape


def load(root):
    ref = os.path.join(root, 'ref', 'pages')
    return (json.load(open(os.path.join(ref, 'posts.json'))),
            json.load(open(os.path.join(ref, 'colour-guide.json'))),
            json.load(open(os.path.join(ref, 'lists.json'))),
            json.load(open(os.path.join(root, 'assets', 'pages', 'manifest.json'))))


MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()


def when(item):
    """A readable date: the year in the title if there is one, else when it was posted."""
    if any('FY-2022-23' in t for t in item.get('text', [])):
        return 'FY 2022–23', '2023-03'
    y = re.search(r'(20\d\d)', item['title'])
    ym = item.get('ym') or ''
    if y and not ym.startswith(y.group(1)):
        return y.group(1), y.group(1) + '-12'
    if ym:
        return f"{MONTHS[int(ym[5:7]) - 1]} {ym[:4]}", ym
    return '', ''


def photos(man, folder, slug):
    keys = sorted(k for k in man if k.startswith(f'{folder}/{slug}/'))
    return [{'src': f'assets/pages/{k}.webp', 'thumb': f'assets/pages/{k}-t.webp', 'w': man[k]['w'], 'h': man[k]['h'],
             'tw': man[k]['tw'], 'th': man[k]['th']} for k in keys]


def slug_of(url):
    return url.rstrip('/').split('/')[-1]


GALLERY_KIND = [
    ('safety', 'Safety', ('safety',)),
    ('environment', 'Environment', ('environment', 'e-waste', 'stp')),
    ('celebrations', 'Celebrations', ('ganesh', 'pooja', 'independence', 'holi')),
    ('people', 'People & sport', ('training', 'marathon', 'cricket')),
    ('exhibitions', 'Exhibitions', ('booth',)),
]
CSR_FOCUS = [
    ('education', 'Education', ('planetarium', 'education', 'smart board', 'uniform', 'library', 'debate', 'career', 'trust')),
    ('women', 'Women', ('women',)),
    ('health', 'Health', ('isolation', 'hospital')),
    ('water', 'Water', ('rain water',)),
    ('community', 'Community', ('kite', 'marathon')),
]


def kind(title, table):
    t = title.lower()
    for key, label, words in table:
        if any(w in t for w in words):
            return key, label
    return table[-1][0], table[-1][1]


def tidy(text):
    """Story text, without the site's leftover 'highlights' tag and repeated headings."""
    out = []
    for t in text:
        if 'csr activites' in t.lower() or len(t) < 3:
            continue
        out.append(t.replace(' ,', ',').strip())
    return out


def is_heading(t, title):
    """A short line that only restates the story's title (the posts open with one)."""
    if len(t) > 90:
        return False
    low = t.lower()
    words = [w for w in re.findall(r"[a-z]+", title.lower()) if len(w) > 3][:3]
    return low.startswith('csr initiative') or (words and all(w in low for w in words))


def blocks(root):
    posts, grades, lists, man = load(root)
    b = {}

    # ── forms ──
    countries = ['India'] + sorted(set(c.replace('FutunaWestern', 'Futuna|Western').split('|')[0] for c in lists['countries'] + ['Afghanistan', 'Western Sahara']) - {'India'})
    b['countries'] = '<option value="">Choose a country</option>' + ''.join(f'<option>{esc(c)}</option>' for c in countries)
    mats = [m.replace('Suplhuric', 'Sulphuric').replace('Equipments', 'Equipment').replace('Aluminum', 'Aluminium') for m in lists['materials']]
    b['materials'] = ''.join(
        f'<label class="mat" data-name="{esc(m.lower())}"><input type="checkbox" name="material" value="{esc(m)}" data-label="Raw materials"><span>{esc(m)}</span></label>'
        for m in mats)
    b['materials_count'] = str(len(mats) - 1)   # 'Other' isn't a material

    # ── gallery albums ──
    cards = []
    for it in posts['csr-gallery']:
        s = slug_of(it['url'])
        ph = photos(man, 'gallery', s)
        if not ph:
            continue
        k, label = kind(it['title'], GALLERY_KIND)
        date, ym = when(it)
        album = json.dumps([{'src': p['src'], 'thumb': p['thumb'], 'alt': it['title']} for p in ph])
        cap = tidy(it.get('text', []))
        cover = ph[0]
        cards.append(
            f'<figure class="gal" data-kind="{k}">'
            f'<button type="button" class="gal__btn" data-lightbox="{esc(album)}" data-lightbox-title="{esc(it["title"])}" aria-label="Open {esc(it["title"])}, {len(ph)} photos">'
            f'<img src="{cover["thumb"]}" alt="" width="{cover["tw"]}" height="{cover["th"]}" loading="lazy" decoding="async">'
            f'<span class="gal__count">{len(ph)}</span></button>'
            f'<figcaption><b>{esc(it["title"])}</b><span>{esc(label)} · {esc(date)}</span>'
            + (f'<em>{esc(cap[0])}</em>' if cap else '') + '</figcaption></figure>')
    b['gallery_albums'] = '\n'.join(cards)
    b['gallery_filters'] = ''.join(
        f'<button type="button" class="chip" data-filter="{k}" aria-pressed="false">{label}</button>' for k, label, _ in GALLERY_KIND)
    b['gallery_total'] = str(sum(len(photos(man, 'gallery', slug_of(i['url']))) for i in posts['csr-gallery']))
    b['gallery_albums_n'] = str(len(cards))

    # ── CSR stories ──
    stories, focus_n = [], {}
    for it in posts['csrs']:
        s = slug_of(it['url'])
        ph = photos(man, 'csr', s)
        k, label = kind(it['title'], CSR_FOCUS)
        focus_n[k] = focus_n.get(k, 0) + 1
        date, _ = when(it)
        text = [t for t in tidy(it.get('text', [])) if not is_heading(t, it['title'])]
        album = json.dumps([{'src': p['src'], 'thumb': p['thumb'], 'alt': it['title']} for p in ph])
        cover = ph[0] if ph else None
        body = ''.join(f'<p>{esc(t)}</p>' for t in text[:3]) or '<p class="story__quiet">Photos from the day.</p>'
        stories.append(
            f'<article class="story" data-focus="{k}">'
            + (f'<button type="button" class="story__media" data-lightbox="{esc(album)}" data-lightbox-title="{esc(it["title"])}" aria-label="Photos: {esc(it["title"])}">'
               f'<img src="{cover["src"]}" alt="" width="{cover["w"]}" height="{cover["h"]}" loading="lazy" decoding="async"><span>{len(ph)} photo{"s" if len(ph) != 1 else ""}</span></button>' if cover else '')
            + f'<div class="story__body"><p class="story__meta"><span class="story__tag">{esc(label)}</span>{esc(date)}</p>'
            f'<h3>{esc(it["title"])}</h3><div class="story__text">{body}</div></div></article>')
    b['csr_stories'] = '\n'.join(stories)
    b['csr_total'] = str(len(stories))
    b['csr_filters'] = ''.join(
        f'<button type="button" class="chip" data-filter="{k}" aria-pressed="false">{label} <small>{focus_n.get(k, 0)}</small></button>'
        for k, label, _ in CSR_FOCUS if focus_n.get(k))
    b['csr_education'] = str(focus_n.get('education', 0))

    # ── news timeline: albums, stories and dated milestones, newest first ──
    events = []
    for sec, folder, table, href in [('csr-gallery', 'gallery', GALLERY_KIND, 'gallery.html'), ('csrs', 'csr', CSR_FOCUS, 'csr.html')]:
        for it in posts[sec]:
            s = slug_of(it['url'])
            ph = photos(man, folder, s)
            date, ym = when(it)
            k, label = kind(it['title'], table)
            text = [t for t in tidy(it.get('text', [])) if not is_heading(t, it['title'])]
            events.append({'ym': ym, 'date': date, 'title': it['title'], 'tag': 'CSR' if sec == 'csrs' else label, 'kind': 'csr' if sec == 'csrs' else k,
                           'text': text[0] if text else '', 'img': ph[0] if ph else None, 'href': href,
                           'album': [{'src': p['src'], 'thumb': p['thumb'], 'alt': it['title']} for p in ph]})
    MILESTONES = [
        ('2025-03', 'Mar 2025', 'EcoVadis Bronze: top 35%', 'Our sustainability rating rose to Bronze, placing us in the top 35% of companies EcoVadis rates.'),
        ('2024-01', 'Jan 2024', 'EcoVadis Committed', 'Our first EcoVadis sustainability assessment.'),
        ('2023-10', 'Oct 2023', 'Three Star Export House', 'Recognised by the Directorate General of Foreign Trade, Government of India, until March 2028.'),
        ('2019-03', '2018–19', 'Chemexcil Award of Excellency', 'For dyes and dye intermediates.'),
        ('2017-03', '2016–17', 'Export award', 'Award of Excellency in dyes and dye intermediates.'),
        ('2016-03', '2015–16', 'First Award for Self Manufactured Direct Export of Dyes', 'From the Gujarat Dyestuff Manufacturers Association.'),
    ]
    for ym, date, title, text in MILESTONES:
        events.append({'ym': ym, 'date': date, 'title': title, 'tag': 'Milestone', 'kind': 'milestone', 'text': text, 'img': None, 'href': '', 'album': []})
    events.sort(key=lambda e: e['ym'], reverse=True)
    years, rows = [], []
    for e in events:
        y = e['ym'][:4]
        if not years or years[-1] != y:
            if years:
                rows.append('</ol></section>')
            years.append(y)
            rows.append(f'<section class="tl__year" id="y{y}" data-year="{y}"><h2 class="tl__label">{y}</h2><ol class="tl__list">')
        media = ''
        if e['img']:
            media = (f'<button type="button" class="ev__media" data-lightbox="{esc(json.dumps(e["album"]))}" data-lightbox-title="{esc(e["title"])}" aria-label="Photos: {esc(e["title"])}">'
                     f'<img src="{e["img"]["thumb"]}" alt="" width="{e["img"]["tw"]}" height="{e["img"]["th"]}" loading="lazy" decoding="async"></button>')
        rows.append(f'<li class="ev ev--{e["kind"]}" data-kind="{"milestone" if e["kind"] == "milestone" else ("csr" if e["tag"] == "CSR" else "event")}">'
                    f'{media}<div class="ev__body"><p class="ev__meta"><span class="ev__tag">{esc(e["tag"])}</span><time>{esc(e["date"])}</time></p>'
                    f'<h3>{esc(e["title"])}</h3>' + (f'<p>{esc(e["text"][:220])}{"…" if len(e["text"]) > 220 else ""}</p>' if e['text'] else '')
                    + (f'<a class="ev__more" href="{e["href"]}">More in {"CSR" if e["href"] == "csr.html" else "the gallery"} →</a>' if e['href'] else '')
                    + '</div></li>')
    rows.append('</ol></section>')
    b['news_timeline'] = '\n'.join(rows)
    b['news_years'] = ''.join(f'<a href="#y{y}" data-year-link="{y}">{y}</a>' for y in years)
    b['news_count'] = str(len(events))
    latest = next(e for e in events if e['img'])
    b['news_featured'] = (f'<button type="button" class="feat__media" data-lightbox="{esc(json.dumps(latest["album"]))}" data-lightbox-title="{esc(latest["title"])}" aria-label="Photos: {esc(latest["title"])}">'
                          f'<img src="{latest["img"]["src"]}" alt="" width="{latest["img"]["w"]}" height="{latest["img"]["h"]}" fetchpriority="high"></button>'
                          f'<div class="feat__body"><p class="ev__meta"><span class="ev__tag">Latest · {esc(latest["tag"])}</span><time>{esc(latest["date"])}</time></p>'
                          f'<h2>{esc(latest["title"])}</h2><p>{len(latest["album"])} photos from the day.</p></div>')
    # the older photo archive from the original news page
    arch = sorted(k for k in man if k.startswith('news/'))
    names = {'Career-counselling-2': 'Career counselling', 'Career-counselling-Shravan-Vidyalaya': 'Career counselling, Shravan Vidyalaya',
             'career-counselling-3': 'Career counselling', 'China-booth-2': 'China booth', 'China-booth-3': 'China booth',
             'criket-tournament': 'Cricket tournament', 'Debate-Comp': 'Debate competition', 'E-Library': 'E-library',
             'Isolation-ward-3': 'Isolation trauma centre', 'Isolation-ward-2': 'Isolation trauma centre', 'Isolation-Ward': 'Isolation trauma centre',
             'LibraryLions-School': 'Library, Lions School', 'Marathon-Participation': 'Marathon', 'Rain-water-harvesting-Borbhata-Village': 'Rain water harvesting, Borbhata',
             'Uniform-Distribution': 'Uniform distribution'}
    alb = [{'src': f'assets/pages/{k}.webp', 'thumb': f'assets/pages/{k}-t.webp', 'alt': names.get(k.split('/')[-1], '')} for k in arch]
    b['news_archive'] = ''.join(
        f'<button type="button" class="arch__item" data-lightbox="{esc(json.dumps(alb))}" data-lightbox-title="From the archive" data-lightbox-start="{i}">'
        f'<img src="assets/pages/{k}-t.webp" alt="" width="{man[k]["tw"]}" height="{man[k]["th"]}" loading="lazy" decoding="async"><span>{esc(names.get(k.split("/")[-1], ""))}</span></button>'
        for i, k in enumerate(arch))

    # ── colour guide data ──
    # grades and uses come from the product list (gradelist.py); measured colours, where the
    # old colour guide had the grade, from colour-guide.json
    import gradelist
    measured = {g['colour_name'].split()[-1]: g for g in grades}
    # the 2 Dec 2026 RGB sheet (grade-specifications.json) wins over the old colour guide
    for sec in json.load(open(os.path.join(root, 'ref', 'pages', 'grade-specifications.json')))['sections']:
        for g in sec['grades']:
            (mr, mg, mb), (tr, tg, tb) = g['masstone'], g['tint']
            measured[g['name'].split()[-1]] = {'masstone_r': mr, 'masstone_g': mg, 'masstone_b': mb, 'tt_r': tr, 'tt_g': tg, 'tt_b': tb}
    num = lambda v: float(v or 0)   # exact values from the sheet
    clean, seen = [], {}
    for fam, _, uses, rows in gradelist.TABLES:
        for ci, code, text, marks in rows:
            if code not in seen:
                m = measured.get(code)
                seen[code] = {'name': ('Blue ' if ci.startswith('B') else 'Green ') + code, 'ci': ci, 'remark': text,
                              'mass': [num(m['masstone_r']), num(m['masstone_g']), num(m['masstone_b'])] if m else None,
                              'tint': [num(m['tt_r']), num(m['tt_g']), num(m['tt_b'])] if m else None}
                clean.append(seen[code])
            seen[code][fam] = dict(zip(uses, marks))
    for g in clean:   # every grade lists every family, blank where it isn't made for it
        for fam, _, uses, _ in gradelist.TABLES:
            g.setdefault(fam, {u: '' for u in uses})
    order = ['B15:0', 'B15:1', 'B15:2', 'B15:3', 'B15:4', 'G7', 'G36']
    clean.sort(key=lambda g: order.index(g['ci']))
    # on-screen colours: measured swatches are near-identical, so shade.py lays them on the
    # colour-index path (reddish blue -> yellowish green) with their differences amplified
    import shade
    # (client's call, 15 Dec 2026: show the sheet's RGB exactly; shade.py only fills in grades never measured)
    for g, (m, t) in zip(clean, shade.display(clean)):
        g['measured'] = bool(g['mass'])
        if not g['mass']:
            g['mass'], g['tint'] = m, t
    rgb = lambda c: 'rgb(%s, %s, %s)' % tuple(f'{float(v):g}' for v in c)
    CIN = {'B15:0': 'PB 15:0', 'B15:1': 'PB 15:1', 'B15:2': 'PB 15:2', 'B15:3': 'PB 15:3', 'B15:4': 'PB 15:4', 'G7': 'PG 7', 'G36': 'PG 36'}
    groups = []
    for title, sub, cis in shade.GROUPS:
        cols = []
        for ci in cis:
            gs = [g for g in clean if g['ci'] == ci]
            strips = ''.join(f'<i style="--m:{rgb(g["mass"])};--t:{rgb(g["tint"])}" title="{esc(g["name"])}"></i>' for g in gs)
            names = ', '.join(g['name'].replace('Blue ', '').replace('Green ', '') for g in gs)
            cols.append(f'<button type="button" class="spec__ci" data-ci="{ci}" aria-label="{CIN[ci]}: {len(gs)} grade{"s" if len(gs) > 1 else ""}, show them">'
                        f'<span class="spec__swatch">{strips}</span><b>{CIN[ci]}</b><small>{esc(names)}</small></button>')
        groups.append(f'<div class="spec__group" style="--n:{len(cis)}"><p class="spec__label"><b>{title}</b>'
                      + (f'<span>{sub}</span>' if sub else '') + f'</p><div class="spec__cols">{"".join(cols)}</div></div>')
    b['colour_spectrum'] = '<div class="spec__row">' + ''.join(groups) + '</div>'
    b['colour_data'] = '<script type="application/json" id="grades">' + json.dumps(clean).replace('</', '<\\/') + '</script>'
    b['colour_count'] = str(len(clean))

    # ── dotted world map for the contact page: land cells from the globe's mask ──
    from PIL import Image
    mask = Image.open(os.path.join(root, 'assets', 'earth', 'earth-mask.png')).convert('L')
    W, H, LAT0, LAT1 = 180, 70, 78, -58          # 2° cells from 78°N to 58°S (no Antarctica)
    rows = []
    for j in range(H):
        lat = LAT0 - (j + .5) * (LAT0 - LAT1) / H
        y = int((90 - lat) / 180 * mask.height)
        bits = ''.join('1' if mask.getpixel((int((i + .5) / W * mask.width), y)) > 127 else '0' for i in range(W))
        rows.append(f'{int(bits, 2):0{W // 4}x}')
    b['world_dots'] = f'data-w="{W}" data-h="{H}" data-lat0="{LAT0}" data-lat1="{LAT1}" data-rows="{",".join(rows)}"'
    import grade_specs
    b['grade_list'] = gradelist.render({g['name'].split()[-1]: (g['mass'], g['tint']) for g in clean})
    b['grade_specs'] = grade_specs.render(root)
    return b
