#!/usr/bin/env python3
"""Витягує SEO-тексти з оригінальних сторінок (збережені HTML) у src/content/seo/*.html.
Використання: python3 scripts/extract_seo.py <dir-with-original-html>"""
import sys, re
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString, Tag

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "src/content/seo"
# key: (file, start heading text, stop heading text or None, occurrence of start)
PAGES = {
    "home": ("index.html", "Авто з Китаю під ключ в Україні", None, 1),
    "about": ("pro-nas.html", "Імпорт авто з Китаю в Україну", None, 1),
    "services": ("poslugy.html", "Послуги з авто з Китаю від УкрАвтоІмпорт", None, 1),
    "faq": ("faq.html", "Процес придбання авто з Китаю", None, 1),
    "b2b": ("b2b-partneri.html", "Поставка електромобілів та гібридів з Китаю", "Часті запитання", 1),
    "pidbir": ("pidbir-avto.html", "Підбір авто з Китаю", "Відгуки клієнтів", 1),
    "tradein": ("trade-in.html", "Trade-in авто з Китаю", "Дізнайтесь суму доплати", 1),
    "credit": ("credit.html", "Авто з Китаю в кредит від УкрАвтоІмпорт", None, 1),
    "uklon": ("uklon.html", "Авто для роботи в Uklon від УкрАвтоІмпорт", "ЗАЛИШ ЗАЯВКУ", 1),
    "ev": ("electromobili.html", "Електромобілі з Китаю під ключ від UkrAvtoImport", None, 1),
    "hybrid": ("hybrid-auto.html", "Купити гібрид з Китаю", None, 1),
    "new": ("novi-avto-z-kytaiu.html", "Нові авто з Китаю", "Поширені запитання", 1),
    "transit": ("avto-z-kitay-v-dorozi.html", "Авто з Китаю в дорозі — швидший спосіб купити сучасний автомобіль", "дізнайтесь ціну та залиште заявку", 1),
    "used": ("b-y-avto-iz-kitay.html", "Б/У авто з Китаю", "Залиште заявку сьогодні", 1),
    "kiev": ("kiev.html", "Купити авто з Китаю Київ", None, 1),
    "dnipro": ("dnipro.html", "Купити авто з Китаю Дніпро", None, 1),
    "catalog": ("catalog.html", "Електромобілі з Китаю", None, 1),
    "byd": ("new-byd-qin-plus-dm.html", "Купити новий BYD Qin Plus DM-i 2026 в Україні", "Часті питання", 1),
}
KEEP = {"h2", "h3", "p", "ul", "ol", "li", "a", "strong", "b", "em", "br"}


def clean(node):
    if isinstance(node, NavigableString):
        return str(node).replace("<", "&lt;")
    if not isinstance(node, Tag):
        return ""
    inner = "".join(clean(c) for c in node.children)
    name = node.name
    if name in ("h4",):
        name = "h3"
    if name == "h1":
        name = "h2"
    if name not in KEEP:
        return inner
    if name == "a":
        href = node.get("href", "")
        m = re.match(r"https?://ukravtoimport\.ua/(.*)", href)
        if m:
            href = "{{root}}" + m.group(1).split("?")[0]
        elif href.startswith("/"):
            href = "{{root}}" + href[1:]
        return f'<a href="{href}">{inner}</a>'
    if name == "br":
        return "<br>"
    return f"<{name}>{inner}</{name}>"


def norm(t):
    return re.sub(r"\s+", " ", t).strip()


for key, (fn, start, stop, occ) in PAGES.items():
    soup = BeautifulSoup((SRC / fn).read_text(encoding="utf-8"), "lxml")
    for t in soup(["script", "style", "noscript", "svg", "form", "template"]):
        t.decompose()
    heads = [h for h in soup.find_all(["h2", "h1", "h3"]) if norm(h.get_text()) == start]
    if len(heads) < occ:
        print("!! start not found", key); continue
    h = heads[occ - 1]
    # collect: all following block elements in document order
    parts, seen, texts = [], set(), set()
    for el in [h] + list(h.find_all_next(["h2", "h3", "h4", "p", "ul", "ol"])):
        if stop and el.name in ("h2", "h3") and stop.lower() in norm(el.get_text()).lower():
            break
        if any(id(p) in seen for p in el.parents):
            continue
        txt = norm(el.get_text(" "))
        if not txt or "Замовити дзвінок" in txt or "©" in txt:
            if "©" in txt: break
            continue
        if el.find_parent(["footer", "header", "nav"]) or el.find_parent(class_=re.compile("vehica-car-card|elementor-location-footer|site-footer")):
            continue
        if el.name == "ul" and "Про нас" in txt and "FAQ" in txt:
            break
        seen.add(id(el))
        if txt in texts:
            continue
        texts.add(txt)
        parts.append(re.sub(r"\s+", " ", clean(el)).replace(" </", "</"))
    html = "\n".join(parts)
    (OUT / f"{key}.html").write_text(html, encoding="utf-8")
    print(key, len(parts), len(html))
