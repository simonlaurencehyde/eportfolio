"""Builds the static ePortfolio into ../site. Edit page bodies in pages/*.html, then run: python3 build_site.py"""
import pathlib, re

SRC = pathlib.Path(__file__).parent
import os
PREVIEW = os.environ.get("PREVIEW") == "1"
OUT = SRC.parent / ("preview" if PREVIEW else "site")

NAV = [("index.html", "Home"), ("content", [("podcast.html", "Podcast"), ("kneecap.html", "Kneecap"), ("email.html", "Email")]), ("contact.html", "Contact")]

ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'


def head(title, desc, page):
    cur = ' aria-current="page"'
    def item(href, label):
        if isinstance(label, list):
            here = any(h == page for h, _ in label)
            sub = "".join(f'<li><a href="{h}"{cur if h == page else ""}>{l}</a></li>' for h, l in label)
            return (f'<li class="dd{" here" if here else ""}"><button class="dd-btn" type="button" aria-expanded="false" '
                    f'aria-controls="dd-content">Content<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'
                    f'<ul class="dd-menu" id="dd-content">{sub}</ul></li>')
        return f'<li><a href="{href}"{cur if href == page else ""}>{label}</a></li>'
    items = "".join(item(h, l) for h, l in NAV)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" type="image/png" href="media/favicon.png">
<link rel="apple-touch-icon" href="media/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Simon Hyde, home">
      <span class="app"><img src="media/logo-128.webp" alt="" width="40" height="40"><small>Home</small></span><span class="name">Simon Hyde</span>
    </a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span>Menu</span></button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <ul>{items}</ul>
    </nav>
  </div>
</header>
<main id="main">
'''


FOOT = '''</main>
<footer class="site-foot">
  <div class="wrap">
    <p style="margin:0">&copy; 2026 Simon Hyde &middot; N00256201 &middot; IADT</p>
    <ul>
      <li><a href="mailto:N00256201@iadt.student.ie">Email</a></li>
      <li><a href="https://www.linkedin.com/in/simon-laurence-hyde/" rel="noopener">LinkedIn</a></li>
      <li><a href="https://github.com/simonlaurencehyde" rel="noopener">GitHub</a></li>
    </ul>
    <p style="margin:0">Hosted on AWS (Amazon S3 + CloudFront).</p>
  </div>
</footer>
<script src="assets/js/site.js" defer></script>
{extra}
</body>
</html>
'''

PAGES = {
    "index.html": ("Simon Hyde | ePortfolio", "Portfolio of Simon Hyde, Business and Digital Technology student at IADT: podcast, email campaign and digital content projects.", "js/home.js"),
    "podcast.html": ("Breakin' Brawlz MMA Podcast | Simon Hyde", "Breakin' Brawlz, a group MMA and boxing podcast: listen to the episode and read how it was made.", "js/podcast.js"),
    "email.html": ("Email campaign | Simon Hyde", "A personalised launch email for the Kneecap The Estate sneaker, with three personalisation elements explained.", "js/email.js"),
    "kneecap.html": ("Kneecap The Estate | Simon Hyde", "A concept sneaker campaign: AI-generated product, promo film and vertical cut for TikTok and Reels.", "js/kneecap.js"),
    "contact.html": ("Contact | Simon Hyde", "Contact Simon Hyde: email, LinkedIn and GitHub.", None),
    "404.html": ("Page not found | Simon Hyde", "This page does not exist.", None),
}

for name, (title, desc, js) in PAGES.items():
    body = (SRC / "pages" / name).read_text()
    body = body.replace("{{ARROW}}", ARROW)
    nav_page = name if name != "404.html" else ""
    extra = f'<script src="assets/{js}" defer></script>' if js else ""
    html = head(title, desc, nav_page) + body + FOOT.replace("{extra}", extra)
    if not PREVIEW:
        html = re.sub(r'(href|src)="((?:assets|media)/[^"]*|[a-z0-9-]+\.html)"', r'\1="/\2"', html)
        html = html.replace('href="/index.html"', 'href="/"')
    # cache-busting: add ?v=<content hash> to CSS/JS/media so browsers never keep an old copy
    import hashlib
    SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
    def _ver(m):
        attr, path = m.group(1), m.group(2)
        fp = SITE / path.lstrip("/")
        if fp.is_file():
            h = hashlib.md5(fp.read_bytes()).hexdigest()[:8]
            return f'{attr}="{path}?v={h}"'
        return m.group(0)
    html = re.sub(r'(href|src|poster)="(/?(?:assets|media)/[^"?]*)"', _ver, html)
    (OUT / name).write_text(html)
    print("built", name, len(html))
