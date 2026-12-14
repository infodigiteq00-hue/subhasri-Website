"""The product list: every grade with its key features and where it is used.

Transcribed from Subhasri's "Product list with properties & applications"
email (1 Dec 2026). Each table: (title, [3 uses], [(ci, grade, features, 'YYN'), ...]).
The text is the email's, minus the repeated "SUBHASRI BLUE 8002 is a Copper
Phthalocyanine Pigment Blue 15:0" opening, which the CI and grade columns show.
"""
import html

CI = {'B15:0': 'Blue 15:0', 'B15:1': 'Blue 15:1', 'B15:2': 'Blue 15:2', 'B15:3': 'Blue 15:3',
      'B15:4': 'Blue 15:4', 'G7': 'Green 7', 'G36': 'Green 36'}
TONE = {'B15:0': '#4a2cb0', 'B15:1': '#2353c0', 'B15:2': '#172478', 'B15:3': '#0d64b3',
        'B15:4': '#1484e6', 'G7': '#08714a', 'G36': '#3f9b2c'}

TABLES = [
    ('paint', 'Paints & coatings', ['Water based', 'Solvent based', 'Powder coating'], [
        ('B15:0', '8002', 'Good dispersion properties. Highly reddish shade for water-based applications, coatings and solvent-based applications.', 'YYN'),
        ('B15:1', '8013', 'Redder shade. Surface-treated product; the redder shade makes it suitable for coatings.', 'YYN'),
        ('B15:2', '8012', 'Greener shade with good solvent stability. A non-crystallising, non-flocculating (NCNF) pigment for solvent-based industrial and automotive coatings.', 'NYN'),
        ('B15:3', '9008', 'Greenish, brighter shade with good gloss and strength, good dispersion with low mill-base viscosity, high pigment loading and good flow. For solvent and water-based paints.', 'YYN'),
        ('B15:3', '9080C', 'Brighter shade with good strength, good dispersion, low viscosity and good flow. For water and solvent-based paints, and dry dispersion.', 'YYN'),
        ('B15:3', '9007', 'Greenish, brighter shade with good gloss and strength, good dispersion and good flow. For solvent-based inks and paint.', 'NYN'),
        ('B15:3', '9011', 'Brighter shade with good strength, good dispersion and good flow. For water and solvent-based paints, and dry dispersion.', 'YYN'),
        ('B15:4', '9002C', 'Brighter shade with good strength and gloss. A non-crystallising, non-flocculating (NCNF) pigment for industrial and automotive coatings; also suits universal colorants and stainers.', 'NYN'),
        ('G7', '2525', 'Middle shade with good strength and dispersion, for universal application. Low mill-base viscosity suits high-loading colorants.', 'YYN'),
        ('G7', '2501IL', 'Yellower, brighter shade with good dispersion, for universal applications: solvent and water-based paints and coatings, universal colorants.', 'YYN'),
        ('G7', '2509', 'Bluer shade with good dispersion, for universal applications: solvent and water-based paints and coatings, universal colorants.', 'YYN'),
        ('G36', '2601', 'Polyhalogenated, yellowish green with improved fastness, used in speciality coatings. High transparency, high chroma and excellent dispersibility.', 'YYN'),
    ]),
    ('ink', 'Inks', ['Water based', 'Gravure', 'Oil based'], [
        ('B15:0', '8002', 'Good dispersion properties. Highly reddish shade for water-based inks.', 'YNN'),
        ('B15:3', '9008', 'Brighter shade with good strength, good dispersion, low mill-base viscosity and good flow. High pigment loading; for water and solvent-based flexo inks.', 'NNY'),
        ('B15:3', '9004', 'Reddish shade with good strength, dispersion and flow; excellent in liquid, flexographic and gravure inks. Recommended for water-based, NC-PU, vinyl and Cl-polypropylene inks.', 'NYY'),
        ('B15:3', '9006', 'Greenish, brighter shade with good gloss, strength, dispersion and flow. For solvent-based and offset inks: heat set, cold set, sheet fed and news inks. Long flow suits high-speed printing; also UV inks.', 'NNY'),
        ('B15:3', '9007', 'Highly greenish, brighter shade with good gloss, strength, dispersion and flow; improved surface characteristics and flocculation resistance. Excellent light and weather fastness, for solvent-based inks.', 'NNY'),
        ('B15:3', '9011', 'Brighter shade with good strength, good dispersion, low mill-base viscosity and higher loading.', 'YNY'),
        ('B15:3', '9080C', 'Brighter shade with good strength, good dispersion and good flow.', 'YNN'),
        ('B15:4', '9002C', 'Brighter shade with good strength and gloss, and lower viscosity. A non-crystallising, non-flocculating (NCNF) pigment for solvent-based inks.', 'NYY'),
        ('G7', '2525', 'Middle shade with good strength and dispersion, for universal application. Low mill-base viscosity suits high-loading colorants.', 'YYY'),
        ('G7', '2501IL', 'Yellower, brighter shade with good dispersion, for universal applications; suits solvent and water-based inks.', 'YYN'),
        ('G7', '2509', 'Bluer shade with good dispersion, for universal applications: inks, solvent and water-based paints and coatings, universal colorants.', 'YYY'),
        ('G7', '2508I', 'Yellower shade with good transparency and gloss, low viscosity and good flow, high colour strength and chroma. For solvent and water-based formulations; especially NC and PU inks.', 'NYY'),
        ('G36', '2601', 'Polyhalogenated, yellowish green with improved fastness, used in high-quality inks. High transparency, high chroma and excellent dispersibility.', 'YNN'),
    ]),
    ('plastic', 'Plastics', ['General', 'Fibre', 'Rubber'], [
        ('B15:0', '8001K', 'Good dispersion properties. Highly reddish shade for plastics: PE, PP, EVA, PVC and rubber.', 'YNY'),
        ('B15:1', '8011K', 'Redder shade with high heat stability, high colour strength and dispersion. An economical grade for mono-concentrate plastics, with high bleeding resistance.', 'YNY'),
        ('B15:1', '8011F', 'Good heat stability, for plastics and fibre.', 'YYN'),
        ('B15:3', '9003F', 'Brighter shade with good strength, good dispersion, high heat stability and a low filter-pressure value. For plastics and fibre grades, and powder coating.', 'YYY'),
        ('B15:3', '9080P', 'Brighter shade with good strength, good dispersion and a low filter-pressure value. For plastics and fibre grades, and powder coating.', 'YYY'),
        ('G7', '2501IF', 'Middle shade with good strength and dispersion, for universal application. Low mill-base viscosity suits high-loading colourants.', 'YNY'),
        ('G7', '2504F', 'Greener shade with good strength and dispersion, good heat stability and a very low filter-pressure value. For plastics, fibres and masterbatches, including PP and PET fibre.', 'YYY'),
        ('G36', '2601K', 'Yellowish green with improved fastness, for plastics, cosmetics and crayons.', 'YNN'),
    ]),
    ('other', 'Others', ['Textile', 'Dry / detergent', 'Agro'], [
        ('B15:0', '8001K', 'Good dispersion properties. Highly reddish shade for textile, dry dispersion, detergent, agro and more.', 'YYY'),
        ('B15:1', '8013', 'Redder shade with high heat stability, high colour strength and dispersion. An economical grade with high bleeding resistance.', 'YYY'),
        ('B15:3', '9008', 'Brighter shade with good strength, good dispersion, high heat stability, low viscosity and high pigment loading.', 'YYY'),
        ('B15:3', '9080C', 'Brighter shade with good strength, dispersion and flow. Suitable for dry dispersion.', 'YYY'),
        ('G7', '2525', 'Middle shade with good strength and dispersion, for universal application. Low mill-base viscosity suits high-loading colourants.', 'YYY'),
        ('G7', '2509', 'Bluer shade with good dispersion, for universal applications.', 'YNY'),
        ('G7', '2501IL', 'Yellower, brighter shade with good dispersion, for universal applications.', 'YNY'),
        ('G36', '2601K', 'Yellowish green with improved fastness, for plastics, cosmetics and crayons.', 'YNN'),
    ]),
]

def render(colours=None):
    """Tabs of application families; each grade is a card with its drawdown (masstone | tint)
    on top and a plain ✓ / – list of where it works. colours: {grade code: (mass rgb, tint rgb)}."""
    esc = html.escape
    colours = colours or {}
    rgb = lambda c: 'rgb(%d,%d,%d)' % tuple(c)
    tabs, panels = [], []
    for i, (key, title, uses, rows) in enumerate(TABLES):
        on = i == 0
        chips = ''.join(f'<i style="background:{rgb(colours[g][0])}"></i>' for _, g, _, _ in rows if g in colours)
        tabs.append(f'<button type="button" role="tab" id="gl-tab-{key}" aria-controls="gl-{key}" aria-selected="{str(on).lower()}"'
                    f'{"" if on else " tabindex=\"-1\""}><span class="gl__tabname">{esc(title)}<small>{len(rows)} grades</small></span>'
                    f'<span class="gl__chips" aria-hidden="true">{chips}</span></button>')
        cards = []
        for ci, grade, text, marks in rows:
            m, t = colours.get(grade, (None, None))
            sw = (f'<div class="gc__swatch" style="--m:{rgb(m)};--t:{rgb(t)}" aria-hidden="true"><span>Masstone</span><span>Tint</span></div>'
                  if m else f'<div class="gc__swatch gc__swatch--plain" style="--m:{TONE[ci]};--t:{TONE[ci]}55" aria-hidden="true"></div>')
            uses_html = ''.join(f'<li class="{"is-y" if mk == "Y" else "is-n"}"><b aria-hidden="true">{"✓" if mk == "Y" else "–"}</b>{esc(u)}'
                                f'<span class="visually-hidden">: {"suitable" if mk == "Y" else "not recommended"}</span></li>'
                                for u, mk in zip(uses, marks))
            cards.append(f'<article class="gc" style="--tone:{TONE[ci]}">{sw}<div class="gc__body">'
                         f'<p class="gc__ci">Pigment {CI[ci]}</p><h3>{"Blue" if ci.startswith("B") else "Green"} {esc(grade)}</h3>'
                         f'<p class="gc__text">{esc(text)}</p><ul class="gc__uses" aria-label="Where it works">{uses_html}</ul></div></article>')
        panels.append(f'<div class="gl__panel" role="tabpanel" id="gl-{key}" aria-labelledby="gl-tab-{key}"{"" if on else " hidden"}>'
                      f'<div class="gl__grid">{"".join(cards)}</div></div>')
    return (f'<div class="gl__tabs" role="tablist" aria-label="Application">{"".join(tabs)}</div>' + ''.join(panels))
