"""Display colours for the colour guide.

The measured swatches in colour-guide.json are all close to one teal-blue
(red channel 0, near-identical hue), so on screen every grade looked alike.
The real shade direction lives in the colour index: alpha blues (15:0-15:2)
are reddish, beta blues (15:3, 15:4) greenish, Green 7 is a blue-shade green
and Green 36 a yellow-shade green. Each colour index gets an anchor colour
on that path; each grade sits around its anchor by how far its own measured
colour is from the average of its colour index, with the gap amplified.
Tints are the display colour mixed toward white by the grade's own measured
masstone-to-tint lift. Everything is done in OKLab."""

ANCHOR = {   # masstone anchors, sRGB hex, reddish blue -> yellowish green
    'B15:0': '#4a2cb0', 'B15:1': '#2353c0', 'B15:2': '#172478',
    'B15:3': '#0d64b3', 'B15:4': '#1484e6',
    'G7': '#08714a', 'G36': '#3f9b2c',
}
GROUPS = [('Reddish blue', 'Alpha modification', ['B15:0', 'B15:1', 'B15:2']),
          ('Greenish blue', 'Beta modification', ['B15:3', 'B15:4']),
          ('Blue-shade green', '', ['G7']),
          ('Yellow-shade green', '', ['G36'])]
SPREAD = 4.0   # how much a grade's distance from its colour index average is magnified
CAP = 0.07     # ...but no grade drifts further than this from its anchor (OKLab), so an outlier stays in its family


def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _gam(c):
    c = max(0.0, min(1.0, c))
    return round(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055))


def to_lab(rgb):
    r, g, b = (_lin(float(v)) for v in rgb)
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def to_rgb(lab):
    L, a, b = lab
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return [_gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
            _gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
            _gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)]


def hexrgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def delta(p, q):
    return sum((x - y) ** 2 for x, y in zip(to_lab(p), to_lab(q))) ** .5 * 100


def display(grades):
    """grades: [{ci, mass, tint}] with measured RGB (or None if never measured); returns [(mass, tint)] display RGB in the same order."""
    mean, lifts = {}, {}
    for g in grades:
        if g['mass']:
            mean.setdefault(g['ci'], []).append(to_lab(g['mass']))
            lifts.setdefault(g['ci'], []).append(to_lab(g['tint'])[0] - to_lab(g['mass'])[0])
    mean = {k: [sum(c) / len(v) for c in zip(*v)] for k, v in mean.items()}
    out = []
    for g in grades:
        A = to_lab(hexrgb(ANCHOR[g['ci']]))
        if not g['mass']:   # never measured: show it at its colour index's anchor, with an average tint
            mass = A
            ls = lifts.get(g['ci']) or [v for l in lifts.values() for v in l]
            w = max(0.3, min(0.75, 0.25 + 2.2 * sum(ls) / len(ls)))
            W = to_lab([255, 255, 255])
            out.append((to_rgb(mass), to_rgb([mass[i] + (W[i] - mass[i]) * w for i in range(3)])))
            continue
        M = to_lab(g['mass'])
        off = [(M[i] - mean[g['ci']][i]) * SPREAD for i in range(3)]
        n = sum(o * o for o in off) ** .5
        if n > CAP:
            off = [o * CAP / n for o in off]
        mass = [A[i] + off[i] for i in range(3)]
        lift = to_lab(g['tint'])[0] - M[0]          # how much lighter the measured tint is
        w = max(0.3, min(0.75, 0.25 + 2.2 * lift))   # share of white in the displayed tint
        W = to_lab([255, 255, 255])
        tint = [mass[i] + (W[i] - mass[i]) * w for i in range(3)]
        out.append((to_rgb(mass), to_rgb(tint)))
    return out
