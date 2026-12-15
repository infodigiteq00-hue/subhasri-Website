"""Render the Products grade reference from the 2 December 2026 RGB workbook."""
import json
from html import escape
from pathlib import Path

from gradelist import CI

RATINGS = {'R': 'Recommended', 'S': 'Suitable', 'NS': 'Not suitable'}
MEASUREMENTS = [('masstone', 'Masstone'), ('tint', 'Tint (TT)')]


def color(values):
    return 'rgb(' + ', '.join(str(value) for value in values) + ')'


def rating_groups(applications, ratings):
    statuses = iter(ratings)
    for group, labels in applications.items():
        items = []
        for label in labels:
            status = next(statuses)
            items.append(f'<div><dt>{escape(label)}</dt><dd class="gr__rating gr__rating--{status.lower()}">'
                         f'{RATINGS[status]}</dd></div>')
        yield (f'<section class="gr__application"><h4>{escape(group)}</h4>'
               f'<dl>{"".join(items)}</dl></section>')


def overview(applications, ratings):
    """Recommended first, then suitable; what it is not suited for stays inside the detail."""
    many = len(applications) > 1 and section_is_mixed(applications)
    flat = [(group, label) for group, labels in applications.items() for label in labels]
    out = []
    for want in ('R', 'S'):
        for (group, label), status in zip(flat, ratings):
            if status == want:
                text = f'{group} · {label}' if many else label
                out.append(f'<li class="gr__chip gr__chip--{want.lower()}" title="{RATINGS[want]}">{escape(text)}'
                           f'<span class="visually-hidden">: {RATINGS[want].lower()}</span></li>')
    return f'<ul class="gr__overview" aria-label="Where it works">{"".join(out)}</ul>' if out else ''


def section_is_mixed(applications):
    return len(applications) > 1


def grade_row(grade, section):
    preview = ''.join(f'<i style="background:{color(grade[key])}"></i>' for key, _ in MEASUREMENTS)
    values = []
    for key, label in MEASUREMENTS:
        rgb = grade[key]
        channels = ''.join(f'<span><b>{ch}</b> <data value="{v}">{v}</data></span>' for ch, v in zip('RGB', rgb))
        values.append(f'<div class="gr__value"><i style="background:{color(rgb)}" aria-hidden="true"></i>'
                      f'<div><span class="gr__measure">{label}</span><div class="gr__rgb">{channels}</div></div></div>')
    applications = ''.join(rating_groups(section['applications'], grade['ratings']))
    return (
        f'<details class="gr__grade" name="gr-{section["id"]}">'
        f'<summary><span class="gr__identity"><b>{escape(grade["name"])}</b>'
        f'<small>{CI[grade["index"]]}</small></span>'
        f'{overview(section["applications"], grade["ratings"])}'
        f'<span class="gr__preview" aria-hidden="true">{preview}</span>'
        f'<span class="gr__toggle" aria-hidden="true"></span></summary>'
        f'<div class="gr__detail"><div class="gr__values">{"".join(values)}</div>'
        f'<p class="gr__remark">{escape(grade["remarks"])}</p>'
        f'<div class="gr__applications">{applications}</div></div></details>'
    )


def render(root):
    path = Path(root) / 'ref' / 'pages' / 'grade-specifications.json'
    sections = json.loads(path.read_text(encoding='utf-8'))['sections']
    tabs, panels = [], []
    for i, section in enumerate(sections):
        key, title, grades = section['id'], escape(section['title']), section['grades']
        active = i == 0
        tabs.append(f'<button type="button" role="tab" id="gr-tab-{key}" aria-controls="gr-panel-{key}"'
                    f' aria-selected="{str(active).lower()}"{"" if active else " tabindex=-1"}>{title}'
                    f'<small aria-label="{len(grades)} grades">{len(grades)}</small></button>')
        panels.append(f'<section class="gr__panel" id="gr-panel-{key}" role="tabpanel" aria-labelledby="gr-tab-{key}">'
                      f'<h3 class="gr__panel-title">{title}</h3>'
                      f'{"".join(grade_row(grade, section) for grade in grades)}</section>')
    legend = ('<p class="gr__legend"><span class="gr__chip gr__chip--r">Recommended</span>'
              '<span class="gr__chip gr__chip--s">Suitable</span><span>Open a grade for its exact RGB values and full ratings.</span></p>')
    return (legend + f'<div class="gl__tabs gr__tabs" role="tablist" aria-label="Grade applications" hidden>{"".join(tabs)}</div>'
            + ''.join(panels))
