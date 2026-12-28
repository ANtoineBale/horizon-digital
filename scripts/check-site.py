"""Dependency-free structural and publication checks: python scripts/check-site.py."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import re

ROOT = Path(__file__).resolve().parent.parent


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path, self.ids, self.links, self.assets = path, [], [], []
        self.h1 = 0
        self.issues = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.append(a['id'])
        self.h1 += tag == 'h1'
        for key in ('href', 'src', 'poster'):
            if key in a:
                self.links.append(a[key])
        if tag in ('script', 'link'):
            url = a.get('src', a.get('href', ''))
            if urlsplit(url).path.endswith(('.css', '.js')):
                self.assets.append(url)
        if tag == 'img' and not all(k in a for k in ('alt', 'width', 'height')):
            self.issues.append('Image missing alt/dimensions: ' + a.get('src', '?'))
        if tag == 'iframe' and a.get('src') != 'https://www.belavi.fr/demo/apercu/provence':
            self.issues.append('Unexpected iframe source')
        if tag == 'form' and 'novalidate' in a:
            self.issues.append('Native validation disabled in source HTML')


pages = {p.name: Page(p) for p in ROOT.glob('*.html')}
issues = []
versions = set()
for name, page in pages.items():
    issues += [f'{name}: {i}' for i in page.issues]
    if page.h1 != 1:
        issues.append(f'{name}: expected one H1')
    issues += [f'{name}: duplicate id {i}' for i, n in Counter(page.ids).items() if n > 1]
    versions.update(urlsplit(url).query for url in page.assets)
    for link in page.links:
        u = urlsplit(link)
        if u.scheme or u.netloc:
            continue
        path = unquote(u.path).removeprefix('/horizon-digital/').lstrip('/')
        path = path or ('index.html' if u.path else name)
        if not (ROOT / path).exists():
            issues.append(f'{name}: missing target {link}')
        if u.fragment and path in pages and unquote(u.fragment) not in pages[path].ids:
            issues.append(f'{name}: missing fragment {link}')
    for data in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page.path.read_text(encoding='utf-8'), re.S):
        json.loads(data)
# Les prix sont écrits à plusieurs endroits : ils doivent tous dire la même chose.
PRIX = {'marque': '1500', 'contenus': '900', 'site': '1200', 'diagnostic': '390', 'automatisation': '600'}


def text(name):
    raw = (ROOT / name).read_text(encoding='utf-8').replace('&nbsp;', ' ')
    return re.sub(r'(?<=\d)[ \u00a0\u202f](?=\d{3})', '', raw).replace('\u00a0', ' ')


for key, price in PRIX.items():
    if f'value="{key}"' not in text('index.html') or not re.search(rf'value="{key}"[^>]*data-prix="{price}"', text('index.html')):
        issues.append(f'index.html: composer price for {key} is not {price}')
    if not re.search(rf"\['{key}', \{{[^}}]*prix: '[^']*\b{price} €'", text('assets/js/contact.js')):
        issues.append(f'contact.js: price for {key} is not {price}')
for name in ('index.html', 'expertises.html'):
    shown = set(re.findall(r'(\d+) €', re.sub(r'<[^>]+>', '', text(name))))
    if shown != set(PRIX.values()):
        issues.append(f'{name}: displayed prices {sorted(shown)} differ from {sorted(PRIX.values())}')
# Pages d'offre : leurs prix, et ceux des trois autres offres en bas de page.
OFFRES = {'creation-site-vitrine': ['1200'], 'identite-de-marque': ['1500'], 'creation-de-contenu': ['900'], 'automatisation-ia': ['390', '600']}
for name, own in OFFRES.items():
    raw = text(name + '.html')
    shown = set(re.findall(r'(\d+) €', re.sub(r'<script.*?</script>|<[^>]+>', '', raw, flags=re.S)))
    if not set(own) <= shown <= set(PRIX.values()):
        issues.append(f'{name}.html: unexpected prices {sorted(shown)}')
    data = re.findall(r'"(?:price|minPrice)": (\d+)', raw)
    if sorted(data) != sorted(own):
        issues.append(f'{name}.html: structured prices {data} differ from {own}')
sitemap = (ROOT / 'sitemap.xml').read_text(encoding='utf-8')
for name, page in pages.items():
    indexed = 'noindex' not in page.path.read_text(encoding='utf-8')
    listed = f'https://studiobalesi.fr/{"" if name == "index.html" else name}</loc>' in sitemap
    if indexed != listed:
        issues.append(f'{name}: sitemap and noindex disagree')
if len(versions) != 1 or '' in versions:
    issues.append(f'Inconsistent asset versions: {versions}')
if issues:
    raise SystemExit('\n'.join(issues))
print(f'{len(pages)} pages: headings, ids, local targets/fragments, images, iframe, native validation, JSON-LD, prices, sitemap and cache versions OK.')
