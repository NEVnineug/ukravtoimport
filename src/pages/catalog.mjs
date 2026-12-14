import { SITE, STATUS, ENGINE } from '../lib/site.mjs';
import { icon } from '../lib/icons.mjs';
import {
  esc, num, usd, carCard, carUrl, carImg, statusChip, sectionHead, kicker, faq, leadSection, seo, ctaStrip, btnLead, btnPhone, btnTg,
  breadcrumbs, pageHead, checkList,
} from '../lib/ui.mjs';

const RANK = { stock: 0, promo: 1, transit: 2, order: 3 };
const recSort = (a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9) || String(b.modified).localeCompare(String(a.modified));

/* ---------- фільтрація на сервері (для першого рендеру без JS) ---------- */
function applyPreset(cars, p) {
  return cars.filter((c) => {
    if (c.cat !== (p.cat || 'car')) return false;
    for (const k of ['status', 'engine', 'cond', 'body', 'drive']) if (p[k] && !String(p[k]).split(',').includes(c[k])) return false;
    if (p.brand && c.brand !== p.brand) return false;
    return true;
  });
}
const countBy = (list, k) => list.reduce((a, c) => (c[k] ? ((a[c[k]] = (a[c[k]] || 0) + 1), a) : a), {});

const promoTile = () => `<div class="tile-cta"><div class="stack" style="--stack:10px"><span class="kicker" style="color:#9fd0f7">Під замовлення</span><h3 class="h3">Не знайшли потрібну комплектацію?</h3><p>Знайдемо авто на ринку Китаю під ваш бюджет: колір, батарея, привід, опції. Строк поставки за договором — до 105 днів.</p></div><button type="button" class="btn" data-lead="Підбір авто під замовлення (каталог)">Підібрати під замовлення${icon('arrow-right', 'icon--arrow')}</button></div>`;

/**
 * Каталог із фільтрами. preset — фіксовані фільтри посадкової сторінки (напр. {engine:'ev'}).
 */
function catalogApp(ctx, S, { preset = {}, title = 'Авто', showStatusTabs = true, hide = [] } = {}) {
  const cat = preset.cat || 'car';
  const base = S.cars.filter((c) => c.cat === cat);
  const scoped = applyPreset(S.cars, preset);
  const list = [...scoped].sort(recSort);
  const first = list.slice(0, 24).map((c) => carCard(ctx, c, { headingTag: 'h2' }));
  if (cat === 'car' && first.length > 6) first.splice(6, 0, promoTile());
  const presetFor = (k) => (preset[k] ? String(preset[k]).split(',') : []);

  const checks = (name, label, opts, counts) => {
    if (hide.includes(name)) return '';
    const pre = presetFor(name);
    return `<div class="fgroup"><h3>${label}</h3><div class="fchecks">${opts
      .map(([v, l]) => `<label class="fcheck"><input type="checkbox" name="${name}" value="${esc(v)}"${pre.includes(v) ? ' checked' : ''}><span>${l}</span><span class="count">${counts[v] || 0}</span></label>`)
      .join('')}</div></div>`;
  };
  const chipsGroup = (name, label, opts) => {
    if (hide.includes(name)) return '';
    const pre = presetFor(name);
    return `<div class="fgroup"><h3>${label}</h3><div class="fchips">${opts
      .map(([v, l]) => `<label><input type="checkbox" name="${name}" value="${esc(v)}"${pre.includes(v) ? ' checked' : ''}><span>${l}</span></label>`)
      .join('')}</div></div>`;
  };
  const brands = Object.entries(countBy(base, 'brand')).sort((a, b) => a[0].localeCompare(b[0]));
  const bodies = Object.keys(countBy(base, 'body')).sort();
  const sc = countBy(scoped.length ? applyPreset(S.cars, { ...preset, status: '' }) : base, 'status');

  const filters =
    cat === 'car'
      ? `${checks('status', 'Наявність', [['stock', 'В наявності'], ['transit', 'В дорозі'], ['order', 'Під замовлення'], ['promo', 'Акція']], sc)}
      ${checks('engine', 'Тип двигуна', [['ev', 'Електро'], ['hybrid', 'Гібрид']], countBy(applyPreset(S.cars, { ...preset, engine: '' }), 'engine'))}
      <div class="fgroup"><h3>Марка і модель</h3>
        <select class="select" name="brand" aria-label="Марка"><option value="">Усі марки</option>${brands.map(([b, n]) => `<option value="${esc(b)}"${preset.brand === b ? ' selected' : ''}>${esc(b)} (${n})</option>`).join('')}</select>
        <select class="select" name="model" aria-label="Модель" disabled><option value="">Спершу оберіть марку</option></select>
      </div>
      <div class="fgroup"><h3>Ціна, $</h3><div class="frange"><input class="input" name="pmin" type="number" inputmode="numeric" min="0" step="500" placeholder="від" aria-label="Ціна від, $"><input class="input" name="pmax" type="number" inputmode="numeric" min="0" step="500" placeholder="до" aria-label="Ціна до, $"></div></div>
      ${checks('cond', 'Стан', [['new', 'Нові'], ['used', 'З пробігом']], countBy(applyPreset(S.cars, { ...preset, cond: '' }), 'cond'))}
      ${chipsGroup('body', 'Тип кузова', bodies.map((b) => [b, b]))}
      ${chipsGroup('drive', 'Привід', [['Повний', 'Повний'], ['Передній', 'Передній'], ['Задній', 'Задній']])}
      <div class="fgroup"><h3>Запас ходу на електротязі</h3><select class="select" name="rmin" aria-label="Запас ходу від"><option value="">Будь-який</option><option value="100">від 100 км</option><option value="200">від 200 км</option><option value="400">від 400 км</option><option value="500">від 500 км</option><option value="600">від 600 км</option></select></div>
      <div class="fgroup"><h3>Рік випуску</h3><select class="select" name="ymin" aria-label="Рік від"><option value="">Будь-який</option><option value="2023">від 2023</option><option value="2024">від 2024</option><option value="2025">від 2025</option><option value="2026">від 2026</option></select></div>`
      : `<div class="fgroup"><h3>Пошук</h3><input class="input" name="q" type="search" placeholder="Назва або роз’єм" aria-label="Пошук"></div>`;

  const statusTabs = showStatusTabs && cat === 'car' && !preset.status
    ? `<div class="tabs-scroll"><div class="tabs" role="group" aria-label="Наявність">
        <a href="?" data-status-tab="" class="is-active" aria-pressed="true">Усі<span class="count">${scoped.length}</span></a>
        ${['stock', 'transit', 'order'].map((s) => `<a href="?status=${s}" data-status-tab="${s}" aria-pressed="false">${STATUS[s].label}<span class="count">${scoped.filter((c) => c.status === s).length}</span></a>`).join('')}
      </div></div>`
    : '';

  ctx.scripts = `<script src="${ctx.r}assets/js/catalog.js?v=${ctx.ver}" defer></script>`;
  return `<div id="catalog-app" data-src="${ctx.r}assets/data/catalog.json?v=${ctx.ver}" data-preset='${esc(JSON.stringify({ ...preset, cat }))}'>
  <div class="catalog">
    <aside class="filters" id="filters" aria-label="Фільтри">
      <div class="filters__head"><b class="h4">Фільтри <span class="js-fcount"></span></b><button type="button" class="icon-btn" data-filters-close aria-label="Закрити фільтри">${icon('x')}</button></div>
      <form id="filters-form" class="filters__body" action="" method="get">
        ${cat === 'car' ? `<div class="fgroup"><h3>Пошук</h3><input class="input" name="q" type="search" placeholder="Напр., Zeekr 7X" aria-label="Пошук за назвою"></div>` : ''}
        ${filters}
        <noscript><button class="btn btn--block" type="submit">Застосувати</button></noscript>
      </form>
      <div class="filters__foot"><button type="button" class="btn btn--block" data-filters-close>Показати <span class="js-apply-count">${list.length}</span> ${cat === 'car' ? 'авто' : 'позицій'}</button></div>
    </aside>
    <div class="results">
      ${statusTabs ? `<div style="margin-bottom:16px">${statusTabs}</div>` : ''}
      <div class="results__bar">
        <p class="results__count" id="results-count" aria-live="polite">Знайдено <b>${list.length}</b> ${cat === 'car' ? 'авто' : 'позицій'}</p>
        <div class="results__tools">
          <button type="button" class="btn btn--outline btn--sm filters-toggle" data-filters-open>${icon('filter')}Фільтри <span class="js-fcount"></span></button>
          <label class="sr-only" for="sort">Сортування</label>
          <select class="select" id="sort" name="sort">
            <option value="rec">Спершу в наявності</option><option value="new">Нові надходження</option><option value="pasc">Дешевші спочатку</option><option value="pdesc">Дорожчі спочатку</option><option value="year">Рік: новіші</option>${cat === 'car' ? '<option value="range">Більший запас ходу</option>' : ''}
          </select>
        </div>
      </div>
      <div class="active-filters" id="active-filters" hidden></div>
      <div class="cars" id="results-grid">${first.join('')}</div>
      <div class="more"><button type="button" class="btn btn--outline" id="results-more"${list.length > 24 ? '' : ' hidden'}><span>Показати ще ${Math.min(24, list.length - 24)}</span>${icon('chevron-down')}</button></div>
    </div>
  </div>
</div>`;
}

/* ---------- сторінка авто ---------- */
const DRIVE_EN = { Повний: 'AWD', Передній: 'FWD', Задній: 'RWD' };
function chargerSpecs(text) {
  const rows = [], paras = [];
  for (let i = 0; i < (text || []).length; i++) {
    const t = text[i].trim();
    if (t === 'Характеристики:') continue;
    const nx = text[i + 1];
    if (t.endsWith(':') && nx && !nx.trim().endsWith(':')) { rows.push([t.slice(0, -1), nx.trim()]); i++; }
    else if (!t.endsWith(':')) paras.push(t);
  }
  return { rows, paras };
}

function carPage(S, c, dupe = false) {
  const isCar = c.cat === 'car';
  const tName = dupe ? `${c.name}${c.color ? ', ' + c.color : ''} (ID ${c.id})` : c.name;
  const st = c.status ? STATUS[c.status] : null;
  const title = isCar
    ? `${tName} — ${c.price ? 'ціна від ' + usd(c.price) : 'ціна під ключ'}, ${st ? st.label.toLowerCase() : 'з Китаю'} | УкрАвтоІмпорт`
    : `${tName} — купити, ціна ${c.price ? usd(c.price) : 'за запитом'} | УкрАвтоІмпорт`;
  const description = isCar
    ? `${c.name}${c.engine ? ' · ' + ENGINE[c.engine] : ''}${c.range ? ' · запас ходу ' + c.range + ' км' : ''}${c.battery ? ' · батарея ' + c.battery + ' кВт·год' : ''}. ${st ? st.label + '. ' : ''}Авто з Китаю під ключ: доставка, розмитнення, сертифікація. Кредит, лізинг, trade-in.`
    : `${c.name}${c.power ? ', ' + c.power : ''}${c.connector ? ', роз’єм ' + c.connector : ''}. Купити з доставкою по Україні — УкрАвтоІмпорт.`;
  return {
    path: `listing/${c.slug}/`,
    nav: 'catalog',
    title,
    description,
    ogImage: c.img?.[0]?.l || (c.cover ? `${SITE.domain}/assets/cars/${c.id}.webp` : undefined),
    render: (ctx) => {
      const imgs = c.img?.length ? c.img : c.cover ? [{ l: carImg(ctx, c), t: carImg(ctx, c) }] : [];
      const cover = carImg(ctx, c);
      const firstSrc = imgs[0]?.l;
      if (firstSrc) ctx.preload = `<link rel="preload" as="image" href="${esc(firstSrc)}">`;
      const gallery = imgs.length
        ? `<div class="gallery" data-gallery='${esc(JSON.stringify(imgs.map((x) => ({ l: x.l }))))}' data-alt="${esc(c.name)}">
        <div class="gallery__main">
          <img src="${esc(firstSrc)}" alt="${esc(c.name)} — фото 1" width="1024" height="768" fetchpriority="high" decoding="async">
          ${statusChip(c.status, 'car__status')}
          ${imgs.length > 1 ? `<button type="button" class="gallery__nav gallery__nav--prev" aria-label="Попереднє фото">${icon('chevron-left')}</button><button type="button" class="gallery__nav gallery__nav--next" aria-label="Наступне фото">${icon('chevron-right')}</button><span class="gallery__counter">1 / ${imgs.length}</span>` : ''}
        </div>
        ${imgs.length > 1 ? `<div class="gallery__thumbs">${imgs.map((x, i) => `<button type="button" aria-label="Фото ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}><img src="${esc(x.t || x.l)}" alt="" width="165" height="124" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
      </div>`
        : `<div class="gallery"><div class="gallery__main"><div class="car__noimg"><img src="${ctx.r}assets/img/icon-192.png" alt="" width="48" height="48">Актуальні фото й відео цього авто надішле менеджер</div></div></div>`;

      const keyspecs = isCar
        ? [
            c.year && ['Рік', c.year],
            c.engine && ['Двигун', ENGINE[c.engine]],
            c.range && [c.engine === 'hybrid' ? 'Запас на е-тязі' : 'Запас ходу', `${num(c.range)} км`],
            c.battery && ['Батарея', `${String(c.battery).replace('.', ',')} кВт·год`],
            c.drive && ['Привід', `${c.drive}${DRIVE_EN[c.drive] ? ' · ' + DRIVE_EN[c.drive] : ''}`],
            ['Пробіг', c.cond === 'new' || !c.mileage ? 'Без пробігу' : `${num(c.mileage)} км`],
          ].filter(Boolean).slice(0, 6)
        : [c.power && ['Потужність', c.power], c.current && ['Струм', c.current], c.connector && ['Роз’єм', c.connector]].filter(Boolean);

      const specRows = isCar
        ? [
            ['Марка', c.brand], ['Модель', c.model], ['Комплектація', c.trim], ['Рік випуску', c.year], ['Стан', c.cond === 'new' ? 'Новий' : c.cond === 'used' ? 'З пробігом' : null],
            ['Пробіг', c.cond === 'new' || !c.mileage ? 'Без пробігу' : `${num(c.mileage)} км`], ['Тип двигуна', ENGINE[c.engine]], ['Тип кузова', c.body], ['Привід', c.drive],
            ['Ємність батареї', c.battery ? `${String(c.battery).replace('.', ',')} кВт·год` : null], [c.engine === 'hybrid' ? 'Запас ходу на електротязі' : 'Запас ходу', c.range ? `${num(c.range)} км` : null],
            ['Об’єм двигуна', c.volume ? `${c.volume} л` : null], ['Колір', c.color], ['Кількість дверей', c.doors], ['Тип роз’єму зарядки', c.connector], ['VIN', c.vin],
          ].filter(([, v]) => v != null && v !== '')
        : chargerSpecs(c.text).rows.length
          ? chargerSpecs(c.text).rows
          : [['Потужність', c.power], ['Струм', c.current], ['Роз’єм', c.connector]].filter(([, v]) => v);
      const half = Math.ceil(specRows.length / 2);
      const table = (rows) => `<table class="spec-table"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;

      const tags = [c.colorChoice && 'Можливий вибір кольору', c.extraOptions && 'Додаткові опції за доплату', c.payOptions && 'Розстрочка від автосалону'].filter(Boolean);

      const similar = isCar
        ? S.withPhotoFirst(
            S.onlyCars
              .filter((x) => x.id !== c.id)
              .map((x) => [x, (x.model === c.model ? 4 : 0) + (x.brand === c.brand ? 2 : 0) + (x.engine === c.engine ? 1 : 0) + (x.body === c.body ? 1 : 0) - (c.price && x.price ? Math.abs(x.price - c.price) / 20000 : 1)])
              .sort((a, b) => b[1] - a[1])
              .slice(0, 8)
              .map(([x]) => x),
          ).slice(0, 4)
        : S.cars.filter((x) => x.cat === 'charger' && x.id !== c.id).slice(0, 4);

      ctx.schema.push({
        '@context': 'https://schema.org',
        '@type': isCar ? ['Product', 'Car'] : 'Product',
        name: c.name,
        image: imgs.slice(0, 5).map((x) => (x.l.startsWith('http') ? x.l : SITE.domain + '/' + x.l.replace(/^(\.\.\/)+/, ''))),
        sku: String(c.id),
        ...(c.brand ? { brand: { '@type': 'Brand', name: c.brand } } : {}),
        ...(isCar && c.year ? { vehicleModelDate: String(c.year) } : {}),
        ...(isCar && c.vin ? { vehicleIdentificationNumber: c.vin } : {}),
        ...(isCar ? { itemCondition: c.cond === 'new' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition' } : {}),
        ...(isCar && c.mileage && c.cond !== 'new' ? { mileageFromOdometer: { '@type': 'QuantitativeValue', value: c.mileage, unitCode: 'KMT' } } : {}),
        ...(c.price
          ? { offers: { '@type': 'Offer', price: c.price, priceCurrency: 'USD', availability: c.status === 'stock' || !isCar ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder', seller: { '@type': 'AutoDealer', name: SITE.name }, url: `${SITE.domain}/listing/${c.slug}/` } }
          : {}),
      });

      const leadBtnAttrs = `data-car="${esc(c.name)}" data-car-id="${c.id}" data-car-img="${cover || ''}"`;
      const crumbs = isCar ? [{ name: 'Каталог', path: 'catalog/' }, ...(c.brand ? [{ name: c.brand, path: `catalog/?brand=${encodeURIComponent(c.brand)}` }] : []), { name: c.name }] : [{ name: 'Зарядні станції', path: 'zaryadni-stantsii/' }, { name: c.name }];

      const body = `
<section class="section section--tight" style="padding-top:clamp(16px,2.5vw,28px)">
  <div class="container">
    ${breadcrumbs(ctx, crumbs)}
    <div class="vdp">
      <div class="vdp__media">${gallery}</div>
      <aside class="panel" aria-label="Ціна та замовлення">
        <div class="stack" style="--stack:10px">
          <div class="panel__sub">${statusChip(c.status)}${isCar && c.cond ? `<span>${c.cond === 'new' ? 'Новий' : 'З пробігом'}</span>` : ''}${c.body ? `<span>${esc(c.body)}</span>` : ''}<span>ID ${c.id}</span></div>
          <h1 class="panel__title">${esc(c.name)}</h1>
        </div>
        <div class="panel__price">
          ${c.price ? `<span>Ціна${isCar ? ' від' : ''}</span><b>${usd(c.price)}</b>${isCar ? '<span>Остаточна вартість під ключ фіксується в договорі</span>' : ''}` : `<span>Ціна</span><b style="font-size:1.6rem">За запитом</b><span>Менеджер розрахує вартість під ключ</span>`}
        </div>
        ${keyspecs.length ? `<div class="keyspecs">${keyspecs.map(([k, v]) => `<div class="keyspec"><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
        ${st ? `<div class="panel__eta">${icon(c.status === 'stock' ? 'pin' : c.status === 'transit' ? 'ship' : 'timer')}<span><b>${st.label}.</b> ${st.eta}.</span></div>` : ''}
        <div class="panel__ctas">
          <button type="button" class="btn btn--lg btn--block" data-lead="car" ${leadBtnAttrs}>${isCar ? 'Дізнатися ціну під ключ' : 'Замовити'}${icon('arrow-right', 'icon--arrow')}</button>
          <div class="panel__ctas-row">
            <a class="btn btn--outline" href="tel:${SITE.phone}">${icon('phone')}Зателефонувати</a>
            <a class="btn btn--tg" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
          </div>
          ${isCar ? `<button type="button" class="btn btn--ghost-dark btn--block" data-lead="Кредит / лізинг: ${esc(c.name)}">${icon('percent')}Купити в кредит або лізинг</button>` : ''}
        </div>
        ${isCar ? `<ul class="panel__assure">
          <li>${icon('check-circle')}Ціна та строки фіксуються в договорі</li>
          <li>${icon('check-circle')}Страхування авто на час транспортування</li>
          <li>${icon('check-circle')}Розмитнення, сертифікація та документи для реєстрації</li>
          <li>${icon('check-circle')}Можна обміняти ваше авто в trade-in</li>
        </ul>` : ''}
      </aside>
    </div>

    <div class="vdp-info">
      <section aria-labelledby="h-specs">
        <h2 id="h-specs" class="h3">Характеристики</h2>
        <div class="cols-specs">${table(specRows.slice(0, half))}${table(specRows.slice(half))}</div>
        ${tags.length ? `<div class="tags" style="margin-top:18px">${tags.map((t) => `<span class="tag">${icon('check')}${t}</span>`).join('')}</div>` : ''}
      </section>
      ${!isCar && chargerSpecs(c.text).paras.length ? `<section><h2 class="h3">Опис</h2><div class="prose">${chargerSpecs(c.text).paras.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>` : ''}
      ${c.features?.length ? `<section aria-labelledby="h-feat"><h2 id="h-feat" class="h3">Комфорт і мультимедіа</h2><ul class="feat-list">${c.features.map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('')}</ul></section>` : ''}
      ${c.safety?.length ? `<section aria-labelledby="h-safe"><h2 id="h-safe" class="h3">Безпека та асистенти</h2><ul class="feat-list">${c.safety.map((f) => `<li>${icon('shield')}${esc(f)}</li>`).join('')}</ul></section>` : ''}
      ${isCar && (c.status === 'stock' || c.status === 'promo') ? `<section aria-labelledby="h-incl">
        <h2 id="h-incl" class="h3">Як купити це авто</h2>
        <ol class="mini-steps">
          <li><b>Заявка або дзвінок.</b> Менеджер підтвердить наявність, ціну та розкаже про комплектацію.</li>
          <li><b>Огляд.</b> Авто вже в Україні — його можна оглянути наживо до покупки.</li>
          <li><b>Договір і оплата.</b> Повна оплата, кредит, лізинг або ваше авто в trade-in як частина оплати.</li>
          <li><b>Документи.</b> Отримуєте розмитнене та сертифіковане авто з повним пакетом документів для реєстрації.</li>
        </ol>
      </section>` : ''}
      ${isCar && c.status !== 'stock' && c.status !== 'promo' ? `<section aria-labelledby="h-incl">
        <h2 id="h-incl" class="h3">Як ми привеземо це авто</h2>
        <ol class="mini-steps">
          <li><b>Договір і резерв.</b> Фіксуємо ціну, комплектацію та строки. Конкретне авто можна забронювати від 10% вартості.</li>
          <li><b>Перевірка й викуп.</b> Перед відправкою — фото- і відеозвіт про стан автомобіля.</li>
          <li><b>Доставка зі страхуванням.</b> Трекінг-номер, порт Гданськ або Чорноморськ, далі — автовозом.</li>
          <li><b>Розмитнення й сертифікація.</b> Передаємо авто з повним пакетом документів для реєстрації в Дніпрі або Києві.</li>
        </ol>
      </section>` : ''}
    </div>
  </div>
</section>

${isCar ? `<section class="section section--tight"><div class="container">${ctaStrip({ title: 'Обмін, кредит або лізинг?', text: 'Зарахуємо ваше авто в trade-in, підберемо кредит з авансом від 20% або лізинг з авансом від 15%.', btn: `<button type="button" class="btn btn--dark btn--lg" data-lead="car" ${leadBtnAttrs}>Розрахувати умови${icon('arrow-right', 'icon--arrow')}</button>` })}</div></section>` : ''}

${similar.length ? `<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: isCar ? 'Схожі пропозиції' : 'Інше обладнання', title: isCar ? 'Вас також можуть зацікавити' : 'Інші зарядні пристрої', aside: `<a class="link-arrow" href="${ctx.r}${isCar ? 'catalog/' : 'zaryadni-stantsii/'}">Дивитись усі${icon('arrow-right')}</a>` })}
    <div class="cars cars--4">${similar.map((x) => carCard(ctx, x)).join('')}</div>
  </div>
</section>` : ''}

<dialog class="modal modal--wide" id="lightbox" aria-label="Перегляд фото">
  <div class="lightbox__bar"><span class="lightbox__count">1 / ${imgs.length}</span><button type="button" class="icon-btn" data-modal-close aria-label="Закрити">${icon('x')}</button></div>
  <div style="position:relative">
    <img class="lightbox__img" src="" alt="">
    <button type="button" class="gallery__nav gallery__nav--prev" data-lb-prev aria-label="Попереднє фото">${icon('chevron-left')}</button>
    <button type="button" class="gallery__nav gallery__nav--next" data-lb-next aria-label="Наступне фото">${icon('chevron-right')}</button>
  </div>
</dialog>

<div class="mobile-buy">
  <div><small>${c.price ? (isCar ? 'від' : 'Ціна') : 'Ціна'}</small><b>${c.price ? usd(c.price) : 'за запитом'}</b></div>
  <button type="button" class="btn" data-lead="car" ${leadBtnAttrs}>${isCar ? 'Ціна під ключ' : 'Замовити'}</button>
</div>`;
      return { body };
    },
  };
}

/* ---------- посадкові сторінки ---------- */
function benefits(items, cols = 3) {
  return `<div class="grid cols-${cols}">${items
    .map(([ic, t, d], i) => `<article class="card reveal" style="--d:${(i % cols) * 0.05}s"><span class="card__icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></article>`)
    .join('')}</div>`;
}

const LANDINGS = [
  {
    path: 'electromobili/',
    key: 'ev',
    preset: { engine: 'ev' },
    hide: ['engine'],
    crumb: 'Електромобілі',
    title: 'Електромобілі з Китаю під ключ — ціни, в наявності та під замовлення | УкрАвтоІмпорт',
    description: 'Купити електромобіль з Китаю під ключ: BYD, Zeekr, Volkswagen ID., Xiaomi та інші. В наявності, в дорозі та під замовлення. Доставка, розмитнення, гарантія на батарею 2 роки / 50 000 км.',
    kicker: 'Електромобілі з Китаю',
    h1: (n) => `Електромобілі з Китаю <span class="text-blue">під ключ</span>`,
    lead: 'Сучасні електрокари з великим запасом ходу та інноваційними технологіями. Підбираємо перевірені моделі напряму від виробників, дилерів та аукціонів Китаю — і супроводжуємо до передачі ключів в Україні.',
    facts: [['zap', 'Економія на зарядці та обслуговуванні'], ['shield', 'Гарантія на батарею 2 роки / 50 000 км'], ['doc', 'Офіційний імпорт і юридичний супровід']],
    why: {
      title: 'Що ви отримуєте, купуючи електромобіль у нас',
      items: [
        ['search', 'Підбір під ваші задачі', 'Допоможемо обрати модель за запасом ходу, ємністю батареї, приводом і бюджетом — для міста, сім’ї чи далеких поїздок.'],
        ['shield', 'Гарантія на батарею', 'Високовольтна батарея та електродвигун — 2 роки або 50 000 км через всеукраїнську мережу партнерів.'],
        ['screen', 'Адаптація під Україну', 'Оновлення ПЗ, переклад мультимедіа, CarPlay / Android Auto, застосунок виробника — залежно від моделі.'],
        ['plug', 'Зарядне обладнання', 'Настінні й мобільні зарядні пристрої та перехідники GB/T — підберемо разом з авто.'],
        ['doc', 'Ціна в договорі', 'Вартість під ключ із доставкою, розмитненням і сертифікацією фіксується до оплати.'],
        ['percent', 'Кредит і лізинг', 'Аванс від 20% у кредит або від 15% у лізинг. Можна оформити ще до прибуття авто.'],
      ],
    },
  },
  {
    path: 'hybrid-auto/',
    key: 'hybrid',
    preset: { engine: 'hybrid' },
    hide: ['engine'],
    crumb: 'Гібриди',
    title: 'Гібридні авто з Китаю під ключ — ціни, в наявності та в дорозі | УкрАвтоІмпорт',
    description: 'Гібриди з Китаю під ключ: BYD, Li Auto, Lynk & Co, AITO, Geely та інші. Економія пального, підзарядка від розетки, доставка та розмитнення. Кредит, лізинг, trade-in.',
    kicker: 'Гібриди з Китаю',
    h1: () => `Гібридні авто з Китаю <span class="text-blue">під ключ</span>`,
    lead: 'Сучасні технології, економія пального та вигідна ціна. Беремо на себе повний цикл імпорту: підбір, перевірку, викуп, доставку, розмитнення та сертифікацію.',
    facts: [['leaf', 'Економія пального'], ['gauge', 'Їзда на електротязі щодня'], ['doc', 'Офіційний імпорт і юридичний супровід']],
    why: {
      title: 'Чому гібрид з Китаю — з УкрАвтоІмпорт',
      items: [
        ['search', 'Підбір під ваш сценарій', 'Порадимо, яка батарея й запас ходу на електротязі потрібні саме вам — для міста, траси чи роботи в таксі.'],
        ['shield', 'Гарантія на батарею', 'Високовольтна батарея та електродвигун — 2 роки або 50 000 км через мережу партнерів по Україні.'],
        ['ship', 'Контроль доставки', 'Фото- і відеозвіт перед відправкою, страхування на час транспортування, трекінг-номер.'],
        ['doc', 'Фіксована ціна', 'Офіційний договір із вартістю під ключ — без прихованих платежів після прибуття.'],
        ['screen', 'Адаптація', 'Українізація мультимедіа, оновлення ПЗ, CarPlay та Android Auto — залежно від моделі.'],
        ['swap', 'Trade-in, кредит, лізинг', 'Ваше авто — як частина оплати. Кредит з авансом від 20%, лізинг — від 15%.'],
      ],
    },
  },
  {
    path: 'novi-avto-z-kytaiu/',
    key: 'new',
    preset: { cond: 'new' },
    hide: ['cond'],
    crumb: 'Нові авто',
    title: 'Нові авто з Китаю в Україні — в наявності та під замовлення | УкрАвтоІмпорт',
    description: 'Нові авто з Китаю під ключ: електромобілі та гібриди без пробігу в наявності, в дорозі та під замовлення. Розрахунок вартості під ключ, бронювання від 10%, кредит.',
    kicker: 'Нові авто з Китаю',
    h1: () => `Нові авто з Китаю <span class="text-blue">в Україні</span>`,
    lead: 'Допомагаємо обрати авто відповідно до бюджету та задач: для міста, сімейних поїздок або далеких маршрутів. Можна швидко забрати автомобіль, який уже доступний або прямує до України, чи підібрати модель під замовлення.',
    facts: [['check-circle', 'В наявності та в дорозі'], ['wallet', 'Бронювання від 10% вартості'], ['shield', 'Гарантія та супровід']],
    why: {
      title: 'Чому купувати нові авто з Китаю в нас',
      items: [
        ['key', 'Бронюєте конкретний автомобіль', 'Резервуєте саме те авто, яке обрали: з визначеними роком випуску, кольором, комплектацією та приводом.'],
        ['doc', 'Умови зрозумілі до бронювання', 'Менеджер уточнює комплектацію, статус, орієнтовну повну вартість, логістику та строк прибуття.'],
        ['sparkle', 'Більше комплектацій на вибір', 'Електромобіль, гібрид, кросовер або седан — з потрібною батареєю, приводом, салоном і системами безпеки.'],
        ['wallet', 'Розрахунок під ключ', 'Вартість авто, доставка, митне оформлення, сертифікація та підготовка — зрозумілі до старту.'],
        ['ship', 'Контроль доставки', 'Супроводжуємо викуп і перевезення, тримаємо в курсі статусу та координуємо оформлення.'],
        ['pin', 'Готове до видачі', 'Оформлення, сертифікація та передача авто в Києві, Дніпрі або з доставкою у ваше місто.'],
      ],
    },
  },
  {
    path: 'b-y-avto-iz-kitay/',
    key: 'used',
    preset: { cond: 'used' },
    hide: ['cond'],
    crumb: 'Авто з пробігом',
    title: 'Б/у авто з Китаю — перевірені авто з пробігом під ключ | УкрАвтоІмпорт',
    description: 'Вживані авто з Китаю з мінімальним пробігом: в дорозі до України та під замовлення. Вигода до $5 000–10 000 порівняно з авто в наявності. Фіксована ціна в договорі.',
    kicker: 'Б/у авто з Китаю',
    h1: () => `Перевірені б/у авто з Китаю — <span class="text-blue">без переплат</span>`,
    lead: 'Навіщо переплачувати за авто в наявності? Купуйте перевірені автомобілі з мінімальним пробігом у дорозі до України або під замовлення та отримуйте максимальну вигоду.',
    facts: [['road', 'Мінімальні пробіги'], ['search', 'Перевірена історія'], ['doc', 'Ціна й стан фіксуються в договорі']],
    extraHead: `<div class="price-cmp" style="max-width:420px;margin-top:8px" aria-label="Приклад економії">
      <div><span>Авто в дорозі від УкрАвтоІмпорт</span><b>$25 500</b></div>
      <div><span>Аналог на AutoRia</span><b>$29 998</b></div>
      <div><span>Заощаджено</span><b>$4 500</b></div>
    </div><p class="xs muted" style="margin-top:8px">Приклад з оригінального сайту компанії. Вигода залежить від моделі, комплектації та стану авто.</p>`,
    why: {
      title: 'Менше переплат — більше вигоди',
      cols: 3,
      items: [
        ['wallet', 'Вигода від покупки', 'Купуючи авто в дорозі або під замовлення, ви не переплачуєте за автомобіль на майданчику. Різниця на популярні EV та гібриди може сягати $5 000–10 000.'],
        ['road', 'Невеликі пробіги', 'Відбираємо цілі екземпляри зі станом, максимально наближеним до нового: перевірена історія, мінімальний пробіг і прозоре походження.'],
        ['doc', 'Прозора купівля за договором', 'Фіксуємо вартість, технічний стан, комплектацію та орієнтовний термін прибуття. Отримуєте авто розмитненим і готовим до експлуатації.'],
      ],
    },
    steps: {
      title: 'Як купити б/у авто з Китаю: 3 прості кроки',
      items: [
        ['Вибір та фіксація', 'Ви обираєте автомобіль і фіксуєте за собою вигідну ціну.'],
        ['Договір та прозорість', 'Оформлюємо офіційний договір із закріпленням фінальної вартості, технічного стану та термінів прибуття.'],
        ['Отримання в Україні', 'Забираєте готове розмитнене авто в нашому автосалоні або з доставкою у ваше місто.'],
      ],
    },
  },
  {
    path: 'avto-z-kitay-v-dorozi/',
    key: 'transit',
    preset: { status: 'transit' },
    hide: ['status'],
    crumb: 'Авто в дорозі',
    title: 'Авто з Китаю в дорозі — бронювання від 10%, ~30 днів до передачі | УкрАвтоІмпорт',
    description: 'Авто з Китаю, які вже викуплені та прямують до України. Бронюйте конкретне авто від 10% вартості, ціна фіксується до прибуття. Близько 30 днів до передачі.',
    kicker: 'Авто з Китаю в дорозі',
    h1: () => `Авто з Китаю в дорозі — <span class="text-blue">швидше, ніж під замовлення</span>`,
    lead: 'Купуйте авто на етапі доставки до України — з фіксацією ціни, перевіреною комплектацією та підтримкою на кожному етапі. Автомобіль уже викуплено: не потрібно чекати пошуку, викупу й старту доставки.',
    facts: [['timer', '~30 днів до передачі'], ['wallet', 'Бронювання від 10% вартості'], ['percent', 'Кредит і лізинг'], ['shield', 'Гарантія та супровід']],
    why: {
      title: '4 переваги бронювання авто в дорозі',
      cols: 4,
      items: [
        ['timer', 'Швидше за замовлення', 'Автомобіль викуплено і він прямує до України — не потрібно чекати пошуку, викупу й старту доставки.'],
        ['key', 'Конкретне авто', 'Ви бронюєте саме той автомобіль, який бачите: модель, рік, колір, пробіг, привід та оснащення.'],
        ['doc', 'Умови відомі заздалегідь', 'До бронювання погоджуємо вартість, комплектацію та порядок оформлення, щоб ви розуміли бюджет.'],
        ['wallet', 'Часто дешевше', 'Авто в дорозі часто коштує менше за аналоги на українських майданчиках — без націнок за зберігання.'],
      ],
    },
  },
  {
    path: 'kiev/',
    key: 'kiev',
    preset: {},
    crumb: 'Авто з Китаю — Київ',
    title: 'Авто з Китаю в Києві під ключ — купити електромобіль або гібрид | УкрАвтоІмпорт',
    description: 'Купити авто з Китаю в Києві: електромобілі та гібриди в наявності, в дорозі та під замовлення. Офіс і партнерське СТО для видачі авто — вул. Миколи Грінченка, 4.',
    kicker: 'Київ',
    city: 'kyiv',
    h1: () => `Авто з Китаю <span class="text-blue">в Києві</span>`,
    lead: 'Отримайте сучасний автомобіль з Китаю в Києві на вигідних умовах без переплат і зайвих ризиків. Підбираємо перевірені авто, організовуємо доставку й оформлення та передаємо автомобіль у Києві.',
    facts: [['pin', 'вул. Миколи Грінченка, 4'], ['clock', SITE.hours], ['key', 'Прийом і видача авто на партнерському СТО']],
    why: {
      title: 'Чому киянам зручно купувати авто з Китаю в нас',
      items: [
        ['sparkle', 'Широкий асортимент', 'Співпрацюємо з ринком Китаю напряму, тому пропонуємо великий вибір моделей і комплектацій.'],
        ['users', 'Персональний підхід', 'Підбір авто з урахуванням вашого бюджету, задач і побажань до комплектації.'],
        ['ship', 'Надійна доставка', 'Страхування на час транспортування, фото завантаження та трекінг-номер.'],
      ],
    },
  },
  {
    path: 'dnipro/',
    key: 'dnipro',
    preset: {},
    crumb: 'Авто з Китаю — Дніпро',
    title: 'Авто з Китаю в Дніпрі під ключ — майданчик і офіс | УкрАвтоІмпорт',
    description: 'Купити авто з Китаю в Дніпрі: електромобілі та гібриди в наявності на майданчику, в дорозі та під замовлення. вул. Набережна Перемоги, 2Д. Кредит, лізинг, trade-in.',
    kicker: 'Дніпро',
    city: 'dnipro',
    h1: () => `Авто з Китаю <span class="text-blue">в Дніпрі</span>`,
    lead: 'Сучасні та економічні авто з Китаю в Дніпрі без переплат і посередників. Авто в наявності можна оглянути на нашому майданчику — а потрібну модель привеземо під замовлення.',
    facts: [['pin', 'вул. Набережна Перемоги, 2Д'], ['clock', SITE.hours], ['car', 'Власний автомайданчик']],
    why: {
      title: 'Чому купувати авто з Китаю в Дніпрі — у нас',
      items: [
        ['store', 'Майданчик і офіс у Дніпрі', 'Тут компанія заснована у 2014 році. Авто в наявності можна оглянути наживо.'],
        ['users', 'Персональний підхід', 'Підбір авто з урахуванням вашого бюджету, задач і побажань до комплектації.'],
        ['ship', 'Надійна доставка', 'Страхування на час транспортування, фото завантаження та трекінг-номер.'],
      ],
    },
  },
];

function landingPage(S, L) {
  return {
    path: L.path,
    nav: 'catalog',
    title: L.title,
    description: L.description,
    render: (ctx) => {
      const scoped = applyPreset(S.cars, L.preset);
      const loc = L.city ? SITE.locations.find((l) => l.key === L.city) : null;
      const head = pageHead(ctx, {
        crumbs: [{ name: 'Каталог', path: 'catalog/' }, { name: L.crumb }],
        kicker: L.kicker,
        title: L.h1(scoped.length),
        lead: L.lead,
        facts: L.facts,
        ctas: `${btnLead('Підібрати авто', `Підбір авто (${L.crumb})`)}<a class="btn btn--outline btn--lg" href="#cars">Дивитись ${scoped.length} авто</a>`,
        extra: L.extraHead || '',
      });
      const body = `${head}
<section class="section section--tight" id="cars" style="padding-top:clamp(20px,3vw,36px)">
  <div class="container">${catalogApp(ctx, S, { preset: L.preset, hide: L.hide || [] })}</div>
</section>

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Переваги', title: L.why.title })}
    ${benefits(L.why.items, L.why.cols || 3)}
  </div>
</section>

${L.steps ? `<section class="section"><div class="container">
  ${sectionHead({ kicker: 'Процес', title: L.steps.title })}
  <div class="steps" style="--n:3">${L.steps.items.map(([t, d]) => `<div class="steps__item reveal"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>` : ''}

${loc ? `<section class="section">
  <div class="container split">
    <div class="loc reveal">
      ${kicker(loc.role)}
      <div class="loc__city">${loc.city}</div>
      <div class="loc__row">${icon('pin')}<span>${loc.address}</span></div>
      <div class="loc__row">${icon('clock')}<span>${SITE.hoursLong}</span></div>
      <div class="loc__row">${icon('phone')}<a class="link" href="tel:${SITE.phone}">${SITE.phoneHuman}</a></div>
      <div class="btn-row">${btnLead('Записатися на огляд', `Візит в офіс (${loc.city})`, 'btn')}<a class="btn btn--outline" href="${loc.map}" target="_blank" rel="noopener">Маршрут${icon('external')}</a></div>
    </div>
    <div class="map reveal" style="--d:.1s"><iframe src="${loc.embed}" title="Карта: ${esc(loc.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </div>
</section>` : ''}

${leadSection(ctx, {
  title: L.key === 'transit' ? 'Забронюйте авто, поки воно в дорозі' : 'Не знайшли потрібне авто?',
  lead: L.key === 'transit' ? 'Менеджер підтвердить статус доставки, орієнтовну дату прибуття та зафіксує ціну.' : 'Підберемо модель і комплектацію під ваш бюджет та привеземо під замовлення. Строк поставки за договором — до 105 днів.',
  points: ['Безкоштовна консультація', 'Розрахунок вартості під ключ', 'Кредит, лізинг або trade-in'],
  topic: `Підбір авто (${L.crumb})`,
  submit: 'Отримати пропозицію',
})}

${seo(ctx, L.key, S.seo[L.key], { title: `Детальніше: ${L.crumb.toLowerCase()}` })}
`;
      return { body };
    },
  };
}

export default function catalog(S) {
  const pages = [];
  pages.push({
    path: 'catalog/',
    nav: 'catalog',
    title: 'Каталог авто з Китаю — електромобілі та гібриди з цінами | УкрАвтоІмпорт',
    description: `Каталог авто з Китаю: ${S.counts.cars} електромобілів і гібридів в наявності, в дорозі та під замовлення. Фото, характеристики, ціни. Фільтри за маркою, ціною, запасом ходу.`,
    render: (ctx) => {
      const body = `
<section class="page-head page-head--compact">
  <div class="container">
    ${breadcrumbs(ctx, [{ name: 'Каталог' }])}
    <div class="catalog-head">
      <div>
        <h1 class="h1">Каталог авто з Китаю</h1>
        <p class="lead">Електромобілі та гібриди в наявності, в дорозі та під замовлення. Ціни — від; вартість під ключ фіксується в договорі.</p>
      </div>
      <div class="pill-nav" aria-label="Популярні розділи">
        <a href="${ctx.r}electromobili/">Електромобілі</a><a href="${ctx.r}hybrid-auto/">Гібриди</a><a href="${ctx.r}novi-avto-z-kytaiu/">Нові</a><a href="${ctx.r}b-y-avto-iz-kitay/">З пробігом</a><a href="${ctx.r}zaryadni-stantsii/">Зарядні станції</a>
      </div>
    </div>
  </div>
</section>
<section class="section section--tight" style="padding-top:clamp(16px,2.5vw,28px)">
  <div class="container">${catalogApp(ctx, S, {})}</div>
</section>
${leadSection(ctx, {
  title: 'Не знайшли потрібну модель?',
  lead: 'Знайдемо в Китаї потрібну комплектацію, колір і батарею — і привеземо під ключ. Строк поставки за договором — до 105 днів.',
  points: ['Безкоштовний підбір і розрахунок', 'Фото- і відеозвіт перед викупом', 'Ціна й строк — у договорі'],
  topic: 'Підбір авто (каталог)',
  submit: 'Підібрати авто',
})}
${seo(ctx, 'catalog', S.seo.catalog, { title: 'Про каталог авто з Китаю' })}`;
      return { body };
    },
  });

  pages.push({
    path: 'zaryadni-stantsii/',
    nav: 'services',
    title: 'Зарядні станції та перехідники для електромобілів — купити | УкрАвтоІмпорт',
    description: 'Зарядні станції, мобільні зарядні пристрої та перехідники GB/T, Type 2, V2L для електромобілів і гібридів з Китаю. Доставка по Україні.',
    render: (ctx) => {
      const body = `${pageHead(ctx, {
        crumbs: [{ name: 'Послуги', path: 'poslugy/' }, { name: 'Зарядні станції' }],
        kicker: 'Обладнання для EV',
        title: 'Зарядні станції та перехідники',
        lead: 'Підбираємо зарядне обладнання під ваш електромобіль або гібрид з Китаю: настінні станції, мобільні зарядні пристрої та перехідники між стандартами.',
        facts: [['plug', 'GB/T, Type 2, V2L'], ['ship', 'Доставка по Україні'], ['chat', 'Консультація з сумісності']],
        ctas: `${btnLead('Підібрати зарядку', 'Підбір зарядної станції')}${btnTg('btn btn--outline btn--lg', 'Запитати в Telegram')}`,
      })}
<section class="section section--tight"><div class="container">${catalogApp(ctx, S, { preset: { cat: 'charger' } })}</div></section>
${leadSection(ctx, { title: 'Не впевнені, яка зарядка підійде?', lead: 'Назвіть модель авто — підкажемо сумісний роз’єм, потужність і перехідник.', points: ['Підбір за моделлю авто', 'Сумісність GB/T та Type 2', 'Доставка по Україні'], variant: 'message', topic: 'Підбір зарядної станції (форма)', submit: 'Отримати консультацію' })}`;
      return { body };
    },
  });

  for (const L of LANDINGS) pages.push(landingPage(S, L));
  const nc = S.cars.reduce((a, c) => ((a[c.name] = (a[c.name] || 0) + 1), a), {});
  for (const c of S.cars) pages.push(carPage(S, c, nc[c.name] > 1));
  return pages;
}
