#!/usr/bin/env python3
"""Синхронізація каталогу з поточного сайту (WordPress + Vehica API).

Використання:
  python3 scripts/sync_catalog.py            # завантажити все з ukravtoimport.ua
  python3 scripts/sync_catalog.py --cache DIR  # взяти cars.json / feat*.json / media.json з DIR

Результат: src/data/cars.json + обкладинки src/assets/cars/<id>.webp
"""
import json, re, sys, os, html, subprocess, io, concurrent.futures as cf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://ukravtoimport.ua/wp-json"
UA = "Mozilla/5.0 (compatible; UkrAvtoImportSync/1.0)"


def get(url):
    return subprocess.run(["curl", "-sL", "-A", UA, url], capture_output=True, check=True).stdout


def load(cache, name, url):
    if cache:
        return json.load(open(Path(cache) / name, encoding="utf-8"))
    return json.loads(get(url))


def num(s):
    if s is None:
        return None
    m = re.search(r"\d[\d\s,.]*", str(s))
    if not m:
        return None
    t = m.group(0).strip().replace(" ", "")
    # "41,000" -> тисячі; "91,3" -> десятковий
    if re.fullmatch(r"\d{1,3}(,\d{3})+", t):
        t = t.replace(",", "")
    t = t.replace(",", ".")
    try:
        v = float(t.rstrip("."))
    except ValueError:
        return None
    return int(v) if v.is_integer() else round(v, 2)


STATUS = {"В наявності": "stock", "В наличии": "stock", "В дорозі": "transit",
          "Під замовлення": "order", "Акційні": "promo"}
ENGINE = {"Електро": "ev", "Гібрид": "hybrid", "Бензин": "petrol", "Дизель": "diesel"}
DRIVE = {"AWD/4WD": "Повний", "Передній привід": "Передній", "Задній привід": "Задній"}
BRAND_FIX = {"NIssan": "Nissan", "Lynk&Co": "Lynk & Co"}


def clean(s):
    return html.unescape(s or "").strip()


def main():
    cache = None
    if "--cache" in sys.argv:
        cache = sys.argv[sys.argv.index("--cache") + 1]
    data = load(cache, "cars.json", f"{API}/vehica/v1/cars?limit=1000")["results"]
    feat = {}
    for p in (1, 2, 3, 4):
        try:
            arr = load(cache, f"feat{p}.json", f"{API}/wp/v2/cars?per_page=100&page={p}&_fields=id,featured_media,modified")
        except Exception:
            break
        if not isinstance(arr, list) or not arr:
            break
        feat.update({x["id"]: x for x in arr})
    media = {int(k): v for k, v in load(cache, "media.json", "") .items()} if cache else {}

    from bs4 import BeautifulSoup
    cars = []
    for r in data:
        A = {}
        for a in r["attributes"]:
            v = a.get("displayValue", a.get("value"))
            if a["type"] == "taxonomy":
                A[a["name"]] = [clean(x["name"]) for x in (v or [])]
            else:
                A[a["name"]] = v
        first = lambda k: (A.get(k) or [None])[0]
        price_raw = A.get("Вартість") or {}
        price_str = next((x for x in price_raw.values() if "$" in str(x)), None) if isinstance(price_raw, dict) else None
        price = num(price_str)
        if price is not None and price < 10:
            price = None
        gallery = list(A.get("Галерея") or [])
        fm = feat.get(r["id"], {}).get("featured_media")
        if fm and fm not in gallery:
            gallery.insert(0, fm)
        imgs = []
        for gid in gallery[:14]:
            m = media.get(gid)
            if not m:
                continue
            s = m["sizes"]
            big = (s.get("large") or s.get("medium_large") or s.get("vehica_672_568") or {"u": m["full"]})["u"]
            thumb = (s.get("vehica_165") or s.get("medium") or s.get("thumbnail") or {"u": big})["u"]
            card = (s.get("vehica_670_372") or s.get("medium_large") or s.get("vehica_672_568") or {"u": big})["u"]
            imgs.append({"l": big, "t": thumb, "c": card})
        desc = BeautifulSoup(r.get("description") or "", "lxml").get_text("\n", strip=True)
        trim_full = None
        m = re.search(r"Комплектація\s*:?\s*\n?:?\s*\n?([^\n]+)", desc)
        if m:
            trim_full = m.group(1).strip(" :")
        cat = "charger" if first("Категорія") == "Зарядки" else "car"
        brand = first("Марка авто")
        brand = BRAND_FIX.get(brand, brand)
        car = {
            "id": r["id"], "slug": r["slug"], "name": clean(r["name"]).replace("  ", " "),
            "cat": cat,
            "status": STATUS.get(first("Наявність")),
            "cond": {"Нові": "new", "З пробігом": "used"}.get(first("Стан")),
            "engine": ENGINE.get(first("Тип Двигуна")),
            "brand": brand, "model": first("Модель"),
            "trim": trim_full or first("Комплектація"),
            "body": first("Тип кузова"),
            "year": num(A.get("Рік")),
            "price": price,
            "battery": num(first("Ємність батареї, кВт")),
            "range": num(first("Запас ходу (CLTC), км")),
            "volume": first("Об'єм двигуна"),
            "drive": DRIVE.get(first("Привід")),
            "mileage": num(A.get("Пробіг")),
            "color": first("Колір"),
            "doors": num(first("Кількість дверей")),
            "connector": first("Роз'єм"),
            "current": first("Сила струму"), "power": first("Потужність"),
            "features": A.get("Особливості") or [],
            "safety": A.get("Функції безпеки") or [],
            "vin": (A.get("VIN") or "").strip() or None,
            "colorChoice": "ВИБОРУ КОЛЬОРУ" in desc,
            "extraOptions": "Додаткові опції за доплату" in desc,
            "payOptions": "Розстрочка від автосалону" in desc,
            "photos": len(A.get("Галерея") or []),
            "modified": feat.get(r["id"], {}).get("modified"),
            "img": imgs,
        }
        if cat == "charger":
            car["text"] = [l for l in desc.split("\n") if len(l) > 2][:40]
        cars.append(car)
    out = ROOT / "src/data/cars.json"
    json.dump(cars, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("cars:", len(cars), "->", out)

    # обкладинки
    from PIL import Image
    dest = ROOT / "src/assets/cars"
    dest.mkdir(parents=True, exist_ok=True)

    def cover(c):
        p = dest / f"{c['id']}.webp"
        if p.exists() or not c["img"]:
            return
        try:
            im = Image.open(io.BytesIO(get(c["img"][0]["c"]))).convert("RGB")
            im.thumbnail((720, 720))
            im.save(p, "WEBP", quality=70, method=6)
        except Exception as e:
            print("cover fail", c["id"], e)
    with cf.ThreadPoolExecutor(12) as ex:
        list(ex.map(cover, cars))
    print("covers:", len(list(dest.glob("*.webp"))))


if __name__ == "__main__":
    main()
