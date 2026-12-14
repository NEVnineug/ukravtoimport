import { SITE, STATUS, ENGINE } from './site.mjs';
import { icon, sprite } from './icons.mjs';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const num = (n) => Number(n).toLocaleString('uk-UA').replace(/\s/g, ' ');
export const usd = (n) => `$${num(n)}`;
export const plural = (n, [one, few, many]) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
};
export const carsWord = (n) => plural(n, ['авто', 'авто', 'авто']);

/* ---------------- car helpers ---------------- */
export const carUrl = (ctx, c) => `${ctx.r}listing/${c.slug}/`;
export const carImg = (ctx, c) => (c.cover ? `${ctx.r}assets/cars/${c.id}.webp` : null);
export const statusChip = (s, cls = '') => (s && STATUS[s] ? `<span class="status status--${s}${cls ? ' ' + cls : ''}">${STATUS[s].short}</span>` : '');
export const priceHtml = (c) => (c.price ? `<small>від</small>${usd(c.price)}` : '<small>Ціна</small>за запитом');

export function carSpecs(c) {
  const out = [];
  if (c.year) out.push(`<span>${icon('calendar')}${c.year}</span>`);
  if (c.engine) out.push(`<span>${icon(c.engine === 'ev' ? 'zap' : c.engine === 'hybrid' ? 'leaf' : 'fuel')}${ENGINE[c.engine]}</span>`);
  if (c.range) out.push(`<span>${icon('gauge')}${num(c.range)} км${c.engine === 'hybrid' ? ' на е-тязі' : ''}</span>`);
  if (c.cat === 'car') out.push(`<span>${icon('road')}${c.cond === 'new' || !c.mileage ? 'Без пробігу' : num(c.mileage) + ' км'}</span>`);
  if (c.cat === 'charger') {
    if (c.power) out.push(`<span>${icon('zap')}${esc(c.power)}</span>`);
    if (c.current) out.push(`<span>${icon('plug')}${esc(c.current)}</span>`);
  }
  return out.join('');
}

export function carCard(ctx, c, { lazy = true, headingTag = 'h3' } = {}) {
  const img = carImg(ctx, c);
  const media = img
    ? `<img src="${img}" alt="${esc(c.name)}" width="720" height="400" ${lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'}>`
    : `<div class="car__noimg"><img src="${ctx.r}assets/img/icon-192.png" alt="" width="48" height="48">Фото надішлемо на запит</div>`;
  return `<article class="car">
  <div class="car__media">${media}${statusChip(c.status, 'car__status')}${c.photos > 1 ? `<span class="car__photos">${icon('images')}${c.photos}</span>` : ''}</div>
  <div class="car__body">
    <${headingTag} class="car__title"><a href="${carUrl(ctx, c)}">${esc(c.name)}</a></${headingTag}>
    <div class="car__specs">${carSpecs(c)}</div>
    <div class="car__foot">
      <div class="car__price${c.price ? '' : ' car__price--ask'}">${priceHtml(c)}</div>
      <button class="car__ask" type="button" data-lead="car" data-car="${esc(c.name)}" data-car-id="${c.id}" data-car-img="${img || ''}">${icon('chat')}Запит</button>
    </div>
  </div>
</article>`;
}

export const carGrid = (ctx, list, opts = {}) => `<div class="cars${opts.four ? ' cars--4' : ''}">${list.map((c) => carCard(ctx, c, opts)).join('')}</div>`;

/* ---------------- generic blocks ---------------- */
export const kicker = (t) => `<span class="kicker">${t}</span>`;

export function sectionHead({ kicker: k, title, lead, aside = '', center = false, h = 'h2', titleCls = 'h2' }) {
  return `<div class="section-head${center ? ' section-head--center' : ''} reveal">
  <div class="section-head__text">${k ? kicker(k) : ''}<${h} class="${titleCls}">${title}</${h}>${lead ? `<p class="lead">${lead}</p>` : ''}</div>${aside}
</div>`;
}

export function breadcrumbs(ctx, items) {
  // items: [{ name, path }] — path відносно кореня сайту ('catalog/'); останній елемент = поточна сторінка
  const all = [{ name: 'Головна', path: '' }, ...items];
  const html = all
    .map((it, i) => (i === all.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>` : `<a href="${ctx.r}${it.path}">${esc(it.name)}</a>${icon('chevron-right')}`))
    .join('');
  ctx.schema.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE.domain + '/' + (i === all.length - 1 ? ctx.path : it.path) })),
  });
  return `<nav class="breadcrumbs" aria-label="Хлібні крихти">${html}</nav>`;
}

export function pageHead(ctx, { crumbs, kicker: k, title, lead, facts = [], ctas = '', media = '', dark = false, extra = '' }) {
  return `<section class="page-head${dark ? ' page-head--dark' : ''}">
  <div class="container">
    ${breadcrumbs(ctx, crumbs)}
    <div class="page-head__grid${media ? '' : ' page-head__grid--single'}">
      <div class="page-head__text">
        ${k ? kicker(k) : ''}
        <h1 class="h1">${title}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ''}
        ${facts.length ? `<div class="page-head__facts">${facts.map(([ic, t]) => `<span class="fact">${icon(ic)}${t}</span>`).join('')}</div>` : ''}
        ${ctas ? `<div class="btn-row">${ctas}</div>` : ''}
        ${extra}
      </div>
      ${media ? `<div class="page-head__media">${media}</div>` : ''}
    </div>
  </div>
</section>`;
}

export function faq(items, ctx) {
  if (ctx) {
    ctx.schema.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
    });
  }
  return `<div class="faq">${items
    .map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}<span class="faq__plus" aria-hidden="true"></span></summary><div class="faq__a"><p>${a}</p></div></details>`)
    .join('')}</div>`;
}

export const checkList = (items) => `<ul class="check-list">${items.map((t) => `<li>${icon('check-circle')}<span>${t}</span></li>`).join('')}</ul>`;
export const bullets = (items) => `<ul class="bullets">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;

export const btnLead = (label, topic, cls = 'btn btn--lg', ic = 'arrow-right') =>
  `<button type="button" class="${cls}" data-lead="${esc(topic)}">${label}${ic ? icon(ic, 'icon--arrow') : ''}</button>`;
export const btnPhone = (cls = 'btn btn--ghost btn--lg') => `<a class="${cls}" href="tel:${SITE.phone}">${icon('phone')}${SITE.phoneHuman}</a>`;
export const btnTg = (cls = 'btn btn--tg btn--lg', label = 'Написати в Telegram') => `<a class="${cls}" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')}${label}</a>`;

/* ---------------- lead forms ---------------- */
const BUDGETS = ['до $20 000', '$20 000 – 30 000', '$30 000 – 45 000', '$45 000 – 60 000', 'понад $60 000'];

export function leadForm(ctx, { topic = 'Консультація', variant = 'full', submit = 'Отримати пропозицію', note = 'Менеджер зателефонує протягом робочого дня. Без спаму й нав’язливих дзвінків.', id = '' } = {}) {
  const uid = (id || topic).replace(/[^a-zа-яіїєґ0-9]+/gi, '-').toLowerCase() + '-' + (ctx.uid = (ctx.uid || 0) + 1);
  let extra = '';
  if (variant === 'full') {
    extra = `
    <fieldset class="choice"><legend class="field-legend small" style="font-weight:600;color:var(--text-2)">Який тип авто розглядаєте?</legend>
      ${['Електромобіль', 'Гібрид', 'Ще не визначився'].map((t, i) => `<label><input type="radio" name="engine" value="${t}"${i === 2 ? ' checked' : ''}><span>${t}</span></label>`).join('')}
    </fieldset>
    <div class="form__row">
      <label class="field"><span>Бюджет</span><select class="select" name="budget"><option value="">Оберіть бюджет</option>${BUDGETS.map((b) => `<option>${b}</option>`).join('')}</select></label>
      <label class="field"><span>Коли потрібне авто</span><select class="select" name="timing"><option value="">Не принципово</option><option>Якнайшвидше (в наявності)</option><option>Можу почекати ~1 місяць (в дорозі)</option><option>Готовий чекати до 3,5 міс. (під замовлення)</option></select></label>
    </div>`;
  } else if (variant === 'tradein') {
    extra = `
    <div class="form__row">
      <label class="field"><span>Ваше авто (марка, модель)</span><input class="input" name="own_car" placeholder="Напр., Toyota Camry"></label>
      <label class="field"><span>Рік і пробіг</span><input class="input" name="own_car_year" placeholder="2018, 120 000 км"></label>
    </div>
    <label class="field"><span>Яке авто хочете отримати</span><input class="input" name="wanted" placeholder="Модель або тип: електро, гібрид, кросовер…"></label>`;
  } else if (variant === 'b2b') {
    extra = `
    <div class="form__row">
      <label class="field"><span>Компанія / автосалон</span><input class="input" name="company" autocomplete="organization" placeholder="Назва"></label>
      <label class="field"><span>Місто</span><input class="input" name="city" autocomplete="address-level2" placeholder="Напр., Львів"></label>
    </div>
    <label class="field"><span>Орієнтовний обсяг на місяць</span><select class="select" name="volume"><option value="">Оберіть</option><option>1–3 авто</option><option>4–10 авто</option><option>10+ авто</option><option>Разове замовлення під клієнта</option></select></label>`;
  } else if (variant === 'finance') {
    extra = `
    <div class="form__row">
      <label class="field"><span>Авто, що цікавить</span><input class="input" name="wanted" placeholder="Модель або посилання"></label>
      <label class="field"><span>Перший внесок</span><select class="select" name="downpayment"><option value="">Оберіть</option><option>15–20%</option><option>30%</option><option>40–50%</option><option>60–70%</option></select></label>
    </div>`;
  } else if (variant === 'message') {
    extra = `<label class="field"><span>Коментар (необов’язково)</span><textarea class="textarea" name="message" rows="3" placeholder="Модель, бюджет або питання"></textarea></label>`;
  }
  return `<form class="form js-lead" action="${ctx.r}api/lead.php" method="post" novalidate data-topic="${esc(topic)}">
  <input type="hidden" name="topic" value="${esc(topic)}">
  <input type="hidden" name="car" value="">
  <input type="hidden" name="page" value="">
  <label class="hp" aria-hidden="true">Не заповнюйте<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  <div class="form__fields stack" style="--stack:14px">
    <div class="form__row">
      <label class="field"><span>Ваше ім’я</span><input class="input" name="name" autocomplete="given-name" placeholder="Ім’я"></label>
      <label class="field" data-field="phone"><span>Телефон *</span><input class="input" type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="+380 (__) ___-__-__" required aria-required="true"><small class="field__err" hidden>Вкажіть номер у форматі +380 XX XXX XX XX</small></label>
    </div>
    ${extra}
    <button class="btn btn--lg btn--block" type="submit">${submit}${icon('arrow-right', 'icon--arrow')}</button>
    <p class="consent">Натискаючи кнопку, ви погоджуєтесь з <a href="${ctx.r}privacy-policy/">правилами сайту</a> та обробкою персональних даних.</p>
    ${note ? `<p class="form__note">${note}</p>` : ''}
  </div>
  <div class="form__success" hidden role="status" aria-live="polite">
    <span class="form__success-icon">${icon('check')}</span>
    <h3 class="h3">Дякуємо! Заявку отримано</h3>
    <p class="muted">Менеджер зв’яжеться з вами найближчим часом (${SITE.hours}). Якщо питання термінове — телефонуйте або пишіть у Telegram.</p>
    <div class="btn-row"><a class="btn btn--outline btn--sm" href="tel:${SITE.phone}">${icon('phone')}${SITE.phoneHuman}</a>${btnTg('btn btn--tg btn--sm', 'Telegram')}</div>
  </div>
</form>`;
}

export function leadSection(ctx, { kicker: k = 'Безкоштовна консультація', title, lead, points = [], variant = 'full', topic, submit, id = 'zayavka' }) {
  return `<section class="section" id="${id}">
  <div class="container">
    <div class="lead-box reveal">
      <div class="lead-box__text">
        ${kicker(k)}
        <h2 class="h2">${title}</h2>
        ${lead ? `<p class="lead">${lead}</p>` : ''}
        ${points.length ? checkList(points) : ''}
        <div class="contact-mini">${btnPhone('btn btn--ghost')}${btnTg('btn btn--tg', 'Telegram')}</div>
      </div>
      <div class="lead-box__form">${leadForm(ctx, { topic, variant, submit })}</div>
    </div>
  </div>
</section>`;
}

export function ctaStrip({ title, text, btn }) {
  return `<div class="cta-strip reveal"><div><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}</div>${btn}</div>`;
}

export function reviews(ctx, { title = 'Що кажуть клієнти', lead = 'Ми не публікуємо анонімних «відгуків» на сайті — читайте реальні оцінки клієнтів у Google та дивіться огляди авто в наших соцмережах.' } = {}) {
  return `<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Відгуки', title, lead })}
    <div class="rating reveal">
      <div class="rating__score">${SITE.rating}</div>
      <div>
        <div class="rating__stars" aria-label="Рейтинг ${SITE.rating} з 5">${icon('star')}${icon('star')}${icon('star')}${icon('star')}${icon('star')}</div>
        <div class="h4">Рейтинг у Google на основі ${SITE.reviews} відгуків</div>
        <p class="muted small" style="margin-top:6px">Відгуки клієнтів про підбір, доставку й оформлення авто з Китаю.</p>
      </div>
      <a class="btn btn--outline" href="${SITE.googleReviews}" target="_blank" rel="noopener">${icon('google')}Читати відгуки${icon('external')}</a>
    </div>
    <div class="social-cards">
      <a class="social-card reveal" href="${SITE.instagram}" target="_blank" rel="noopener">${icon('instagram')}<span>Instagram<small>Огляди авто та видачі</small></span></a>
      <a class="social-card reveal" style="--d:.05s" href="${SITE.tiktok}" target="_blank" rel="noopener">${icon('tiktok')}<span>TikTok<small>Короткі відео з майданчика</small></span></a>
      <a class="social-card reveal" style="--d:.1s" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span>Telegram<small>Швидкий зв’язок з менеджером</small></span></a>
      <a class="social-card reveal" style="--d:.15s" href="${SITE.facebook}" target="_blank" rel="noopener">${icon('facebook')}<span>Facebook<small>Новини та надходження</small></span></a>
    </div>
  </div>
</section>`;
}

export function seo(ctx, key, html, { title = 'Детальніше', open = false } = {}) {
  if (!html) return '';
  const body = html.replace(/\{\{root\}\}/g, ctx.r);
  return `<section class="section section--tight seo">
  <div class="container">
    <details${open ? ' open' : ''}>
      <summary>${title}${icon('chevron-down')}</summary>
      <div class="prose seo-cols" style="margin-top:20px">${body}</div>
    </details>
  </div>
</section>`;
}

/* ---------------- header / footer ---------------- */
function navMega(ctx) {
  const c = ctx.counts;
  const r = ctx.r;
  const a = (href, label, count) => `<a href="${href}"><span>${label}</span>${count != null ? `<span class="count">${count}</span>` : ''}</a>`;
  return `<div class="dropdown mega" role="menu">
    <div class="mega__col"><h6>За наявністю</h6>
      ${a(`${r}catalog/?status=stock`, 'В наявності', c.stock)}
      ${a(`${r}avto-z-kitay-v-dorozi/`, 'В дорозі', c.transit)}
      ${a(`${r}catalog/?status=order`, 'Під замовлення', c.order)}
      ${c.promo ? a(`${r}catalog/?status=promo`, 'Акційні', c.promo) : ''}
      ${a(`${r}catalog/`, 'Весь каталог', c.cars)}
    </div>
    <div class="mega__col"><h6>За типом</h6>
      ${a(`${r}electromobili/`, 'Електромобілі', c.ev)}
      ${a(`${r}hybrid-auto/`, 'Гібриди', c.hybrid)}
      ${a(`${r}novi-avto-z-kytaiu/`, 'Нові авто', c.new)}
      ${a(`${r}b-y-avto-iz-kitay/`, 'Авто з пробігом', c.used)}
      ${a(`${r}zaryadni-stantsii/`, 'Зарядні станції', c.chargers)}
    </div>
    <div class="mega__col"><h6>Популярне</h6>
      ${a(`${r}new-byd-qin-plus-dm/`, 'Нові BYD Qin Plus DM-i')}
      ${a(`${r}uklon/`, 'Авто для роботи в Uklon')}
      ${a(`${r}kiev/`, 'Авто з Китаю — Київ')}
      ${a(`${r}dnipro/`, 'Авто з Китаю — Дніпро')}
    </div>
    <div class="mega__promo">
      <div class="stack" style="--stack:8px"><h5>Не знайшли потрібну модель?</h5><p>Знайдемо в Китаї потрібну комплектацію, колір і батарею — та привеземо під ключ.</p></div>
      <button type="button" class="btn btn--sm" data-lead="Підбір авто під замовлення">Підібрати авто${icon('arrow-right', 'icon--arrow')}</button>
    </div>
  </div>`;
}

const SERVICES_MENU = (r) => [
  ['search', 'Підбір авто з Китаю', 'Знайдемо, перевіримо й привеземо', `${r}pidbir-avto/`],
  ['swap', 'Trade-in', 'Ваше авто — як частина оплати', `${r}trade-in/`],
  ['percent', 'Кредит', 'Аванс від 20%, строк до 7 років', `${r}credit/`],
  ['briefcase', 'Лізинг', 'Для ФОП і ТОВ, рішення до 2 годин', `${r}lizynh/`],
  ['plug', 'Зарядні станції', 'Обладнання для EV та гібридів', `${r}zaryadni-stantsii/`],
  ['doc', 'Усі послуги', 'Доставка, розмитнення, адаптація', `${r}poslugy/`],
];
const BIZ_MENU = (r) => [
  ['handshake', 'Дилерам і автосалонам', 'Закритий B2B-прайс, оптові ціни', `${r}b2b-partneri/`],
  ['car', 'Авто для роботи в Uklon', 'Економні гібриди та електромобілі', `${r}uklon/`],
];
const dd = (items) => `<div class="dropdown" role="menu">${items.map(([ic, t, s, h]) => `<a href="${h}">${icon(ic)}<span><strong>${t}</strong><small>${s}</small></span></a>`).join('')}</div>`;

export function header(ctx) {
  const r = ctx.r;
  const cur = (k) => (ctx.nav === k ? ' aria-current="page"' : '');
  return `<a class="skip-link" href="#main">Перейти до змісту</a>
<div class="topbar"><div class="container topbar__in">
  <span class="topbar__item">${icon('clock')}${SITE.hoursLong}</span>
  <span class="topbar__item">${icon('pin')}Майданчик і офіс у Дніпрі · офіс у Києві</span>
  <div class="topbar__right">
    <a class="topbar__item" href="mailto:${SITE.email}">${icon('mail')}${SITE.email}</a>
    <div class="socials">${socialLinks()}</div>
  </div>
</div></div>
<header class="header" id="top">
  <div class="container header__in">
    <a class="logo" href="${r}" aria-label="УкрАвтоІмпорт — на головну"><img src="${r}assets/img/logo-light.svg" alt="УкрАвтоІмпорт" width="168" height="48"></a>
    <nav class="nav" aria-label="Головне меню">
      <div class="nav__item" data-dd><a class="nav__link" href="${r}catalog/"${cur('catalog')} aria-haspopup="true" aria-expanded="false">Каталог${icon('chevron-down')}</a>${navMega(ctx)}</div>
      <div class="nav__item" data-dd><a class="nav__link" href="${r}poslugy/"${cur('services')} aria-haspopup="true" aria-expanded="false">Послуги${icon('chevron-down')}</a>${dd(SERVICES_MENU(r))}</div>
      <div class="nav__item"><a class="nav__link" href="${r}faq/"${cur('how')}>Як купити</a></div>
      <div class="nav__item" data-dd><a class="nav__link" href="${r}b2b-partneri/"${cur('biz')} aria-haspopup="true" aria-expanded="false">Бізнесу${icon('chevron-down')}</a>${dd(BIZ_MENU(r))}</div>
      <div class="nav__item"><a class="nav__link" href="${r}pro-nas/"${cur('about')}>Про нас</a></div>
      <div class="nav__item"><a class="nav__link" href="${r}contact-us/"${cur('contacts')}>Контакти</a></div>
    </nav>
    <div class="header__cta">
      <a class="header__phone" href="tel:${SITE.phone}"><strong>${SITE.phoneHuman}</strong><span>${SITE.hours}</span></a>
      <button type="button" class="btn" data-lead="Підбір авто">Підібрати авто</button>
      <a class="icon-btn header__call" href="tel:${SITE.phone}" aria-label="Зателефонувати">${icon('phone')}</a>
      <button type="button" class="icon-btn burger" aria-label="Відкрити меню" aria-controls="drawer" aria-expanded="false" data-drawer-open>${icon('menu')}</button>
    </div>
  </div>
</header>
${drawer(ctx)}`;
}

function drawer(ctx) {
  const r = ctx.r, c = ctx.counts;
  const l = (href, t, s = '') => `<a href="${href}"><span>${t}</span>${s !== '' ? `<small>${s}</small>` : ''}</a>`;
  return `<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__backdrop" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__head"><img src="${r}assets/img/logo-dark.svg" alt="УкрАвтоІмпорт" width="140" height="40"><button class="icon-btn" type="button" aria-label="Закрити меню" data-drawer-close>${icon('x')}</button></div>
    <div class="drawer__body">
      <details class="m-group" open><summary>Каталог авто${icon('chevron-down')}</summary><div class="m-group__list">
        <span class="m-group__label">За наявністю</span>
        ${l(`${r}catalog/?status=stock`, 'В наявності', c.stock)}${l(`${r}avto-z-kitay-v-dorozi/`, 'В дорозі', c.transit)}${l(`${r}catalog/?status=order`, 'Під замовлення', c.order)}
        <span class="m-group__label">За типом</span>
        ${l(`${r}electromobili/`, 'Електромобілі', c.ev)}${l(`${r}hybrid-auto/`, 'Гібриди', c.hybrid)}${l(`${r}novi-avto-z-kytaiu/`, 'Нові авто', c.new)}${l(`${r}b-y-avto-iz-kitay/`, 'Авто з пробігом', c.used)}${l(`${r}zaryadni-stantsii/`, 'Зарядні станції', c.chargers)}
        <span class="m-group__label">Популярне</span>
        ${l(`${r}new-byd-qin-plus-dm/`, 'Нові BYD Qin Plus DM-i')}${l(`${r}kiev/`, 'Авто з Китаю — Київ')}${l(`${r}dnipro/`, 'Авто з Китаю — Дніпро')}
        ${l(`${r}catalog/`, '<b>Весь каталог →</b>', c.cars)}
      </div></details>
      <details class="m-group"><summary>Послуги${icon('chevron-down')}</summary><div class="m-group__list">
        ${SERVICES_MENU(r).map(([, t, , h]) => l(h, t)).join('')}
      </div></details>
      <details class="m-group"><summary>Бізнесу${icon('chevron-down')}</summary><div class="m-group__list">
        ${BIZ_MENU(r).map(([, t, , h]) => l(h, t)).join('')}
      </div></details>
      <a class="m-link m-group" href="${r}faq/">Як купити авто з Китаю${icon('chevron-right')}</a>
      <a class="m-link m-group" href="${r}pro-nas/">Про нас${icon('chevron-right')}</a>
      <a class="m-link m-group" href="${r}contact-us/">Контакти${icon('chevron-right')}</a>
      <div class="stack small muted" style="--stack:6px;margin-top:18px">
        <p>${SITE.hoursLong}</p>
        ${SITE.locations.map((x) => `<p>${x.city}: ${x.address}</p>`).join('')}
      </div>
    </div>
    <div class="drawer__foot">
      <button type="button" class="btn btn--block" data-lead="Підбір авто">Підібрати авто${icon('arrow-right', 'icon--arrow')}</button>
      <div class="panel__ctas-row"><a class="btn btn--outline" href="tel:${SITE.phone}">${icon('phone')}Дзвінок</a>${btnTg('btn btn--tg', 'Telegram')}</div>
    </div>
  </div>
</div>`;
}

export const socialLinks = () =>
  [['telegram', SITE.telegram, 'Telegram'], ['instagram', SITE.instagram, 'Instagram'], ['tiktok', SITE.tiktok, 'TikTok'], ['facebook', SITE.facebook, 'Facebook']]
    .map(([i, h, l]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${l}">${icon(i)}</a>`)
    .join('');

export function footer(ctx) {
  const r = ctx.r;
  return `<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <img src="${r}assets/img/logo-light.svg" alt="УкрАвтоІмпорт" width="180" height="52" loading="lazy">
        <p>Імпорт електромобілів і гібридів з Китаю під ключ з ${SITE.founded} року. Підбір, викуп, доставка, розмитнення та сертифікація.</p>
        <div class="socials">${socialLinks()}</div>
      </div>
      <div><h4>Каталог</h4><ul>
        <li><a href="${r}catalog/?status=stock">В наявності</a></li>
        <li><a href="${r}avto-z-kitay-v-dorozi/">В дорозі</a></li>
        <li><a href="${r}catalog/?status=order">Під замовлення</a></li>
        <li><a href="${r}electromobili/">Електромобілі</a></li>
        <li><a href="${r}hybrid-auto/">Гібриди</a></li>
        <li><a href="${r}novi-avto-z-kytaiu/">Нові авто</a></li>
        <li><a href="${r}b-y-avto-iz-kitay/">Авто з пробігом</a></li>
        <li><a href="${r}zaryadni-stantsii/">Зарядні станції</a></li>
      </ul></div>
      <div><h4>Послуги</h4><ul>
        <li><a href="${r}pidbir-avto/">Підбір авто</a></li>
        <li><a href="${r}trade-in/">Trade-in</a></li>
        <li><a href="${r}credit/">Кредит</a></li>
        <li><a href="${r}lizynh/">Лізинг</a></li>
        <li><a href="${r}poslugy/">Усі послуги</a></li>
        <li><a href="${r}b2b-partneri/">Дилерам / B2B</a></li>
        <li><a href="${r}uklon/">Авто для Uklon</a></li>
      </ul></div>
      <div><h4>Компанія</h4><ul>
        <li><a href="${r}pro-nas/">Про нас</a></li>
        <li><a href="${r}faq/">Як купити авто з Китаю</a></li>
        <li><a href="${r}contact-us/">Контакти</a></li>
        <li><a href="${r}kiev/">Авто з Китаю — Київ</a></li>
        <li><a href="${r}dnipro/">Авто з Китаю — Дніпро</a></li>
        <li><a href="${r}privacy-policy/">Правила сайту</a></li>
      </ul></div>
      <div class="footer__contacts"><h4>Контакти</h4>
        <div class="footer__contact">
          <a class="footer__phone" href="tel:${SITE.phone}">${SITE.phoneHuman}</a>
          <div>${icon('clock')}<span>${SITE.hoursLong}</span></div>
          <a href="mailto:${SITE.email}">${icon('mail')}<span>${SITE.email}</span></a>
          ${SITE.locations.map((x) => `<a href="${x.map}" target="_blank" rel="noopener">${icon('pin')}<span><b style="color:#fff">${x.city}:</b> ${x.address}</span></a>`).join('')}
        </div>
      </div>
    </div>
  </div>
  <div class="container footer__bottom">
    <span>© ${new Date().getFullYear()} ${SITE.name}. Усі права захищені.</span>
    <span>Інформація на сайті має ознайомчий характер і не є публічною офертою. Точні умови фіксуються в договорі.</span>
  </div>
</footer>`;
}

function actionbar() {
  return `<div class="actionbar" id="actionbar">
  <a href="tel:${SITE.phone}">${icon('phone')}Дзвінок</a>
  <a href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
  <button type="button" class="is-primary" data-lead="Швидка заявка">${icon('chat')}Залишити заявку</button>
</div>`;
}

function leadModal(ctx) {
  return `<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title">
  <div class="modal__head">
    <button class="icon-btn modal__close" type="button" aria-label="Закрити" data-modal-close>${icon('x')}</button>
    <span class="kicker">Відповімо протягом робочого дня</span>
    <h2 class="h3" id="lead-modal-title">Підберемо авто під ваш запит</h2>
    <p class="muted small" id="lead-modal-sub">Залиште номер — менеджер уточнить побажання, перевірить наявність і зробить розрахунок під ключ.</p>
    <div class="modal__car" hidden></div>
  </div>
  <div class="modal__body">${leadForm(ctx, { topic: 'Заявка з сайту', variant: 'message', submit: 'Надіслати заявку', note: '' })}</div>
</dialog>`;
}

/* ---------------- document ---------------- */
export function layout(ctx, { title, description, body, ogImage, noindex = false, bodyClass = '' }) {
  const canonical = `${SITE.domain}/${ctx.path}`;
  const og = ogImage || `${SITE.domain}/assets/img/hero-unyx-1440.webp`;
  const org = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: SITE.name,
    url: SITE.domain + '/',
    telephone: SITE.phone,
    email: SITE.email,
    logo: SITE.domain + '/assets/img/icon-192.png',
    image: og,
    openingHours: 'Mo-Su 10:00-19:00',
    foundingDate: String(SITE.founded),
    aggregateRating: { '@type': 'AggregateRating', ratingValue: SITE.rating, reviewCount: SITE.reviews },
    address: SITE.locations.map((l) => ({ '@type': 'PostalAddress', streetAddress: l.address.split(',')[0], addressLocality: l.city, addressCountry: 'UA' })),
    sameAs: [SITE.instagram, SITE.facebook, SITE.tiktok, SITE.telegram],
  };
  const schema = [org, ...ctx.schema];
  return `<!DOCTYPE html>
<html lang="uk" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#0A1220">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ctx.r}assets/img/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="${ctx.r}assets/img/apple-touch-icon.png">
<link rel="preload" href="${ctx.r}assets/fonts/mont-cyr.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${ctx.r}assets/fonts/inter-cyr.woff2" as="font" type="font/woff2" crossorigin>
${ctx.preload || ''}
<link rel="stylesheet" href="${ctx.r}assets/css/main.css?v=${ctx.ver}">
<script>document.documentElement.classList.remove('no-js');window.UAI={root:${JSON.stringify(ctx.r)}};</script>
<script type="application/ld+json">${JSON.stringify(schema.length === 1 ? schema[0] : schema)}</script>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${sprite()}
${header(ctx)}
<main id="main">
${body}
</main>
${footer(ctx)}
${actionbar()}
${leadModal(ctx)}
<script src="${ctx.r}assets/js/main.js?v=${ctx.ver}" defer></script>
${ctx.scripts || ''}
</body>
</html>`;
}
