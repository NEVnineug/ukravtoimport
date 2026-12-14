import { SITE } from '../lib/site.mjs';
import { icon } from '../lib/icons.mjs';
import { esc, num, usd, carCard, carUrl, statusChip, sectionHead, kicker, faq, leadSection, reviews, seo, ctaStrip, btnLead } from '../lib/ui.mjs';

export const HOME_FAQ = [
  ['Скільки часу займає доставка авто з Китаю?', 'Строк поставки авто під замовлення за договором — до 105 днів. Якщо обрати автомобіль, який уже викуплений і перебуває в дорозі, очікування скорочується приблизно до 30 календарних днів. Авто в наявності можна оглянути й придбати одразу.'],
  ['Що входить у ціну «під ключ»?', 'До розрахунку входять ціна автомобіля, послуги з підбору та викупу, логістика, митне оформлення, сертифікація, підготовка авто до видачі та супровід угоди. Точний склад витрат фіксується в договорі відповідно до обраної моделі — без прихованих платежів.'],
  ['Яку передоплату потрібно внести?', 'Для старту підбору під замовлення укладаємо попередній договір і вносимо передоплату в еквіваленті $500 у гривні на рахунок компанії. Перед викупом ви отримуєте рахунок на 20–100% вартості авто відповідно до контракту. Конкретний автомобіль можна забронювати від 10% вартості, а залишок сплатити після прибуття в Україну.'],
  ['Чи страхується авто під час доставки?', 'Так. Автомобіль страхується на весь період транспортування. Ми контролюємо логістику від викупу в Китаї до прибуття в Україну, надсилаємо фото завантаження та трекінг-номер для відстеження.'],
  ['Яка гарантія на батарею електромобіля або гібрида?', 'Гарантійне обслуговування високовольтної батареї та електродвигуна забезпечується всеукраїнською мережею партнерів і становить 2 роки або 50 000 км пробігу (залежно від того, що настане раніше).'],
  ['Чи можна купити авто в кредит або обміняти своє?', 'Так. Кредит — з авансом від 20% і строком до 7 років, лізинг — з авансом від 15% і рішенням до 2 годин. Також приймаємо ваше авто в trade-in як частину оплати: попередню оцінку надаємо після заявки.'],
  ['Де можна отримати автомобіль?', 'Видача авто — на нашому майданчику в Дніпрі (вул. Набережна Перемоги, 2Д) або в Києві, де працюють офіс і партнерське СТО для прийому та видачі автомобілів. Ми працюємо з клієнтами по всій Україні.'],
];

export default function home(S) {
  return [
    {
      path: '',
      nav: 'home',
      title: 'Авто з Китаю під ключ в Україні — ціни, доставка та розмитнення | УкрАвтоІмпорт',
      description: 'Електромобілі та гібриди з Китаю під ключ від УкрАвтоІмпорт: в наявності, в дорозі та під замовлення. Підбір, викуп, доставка, розмитнення, кредит і trade-in. Київ і Дніпро.',
      render: (ctx) => {
        const c = S.counts;
        ctx.preload = `<link rel="preload" as="image" href="${ctx.r}assets/img/hero-unyx-1440.webp" imagesrcset="${ctx.r}assets/img/hero-unyx-800.webp 800w, ${ctx.r}assets/img/hero-unyx-1440.webp 1440w" imagesizes="(max-width: 1024px) 100vw, 50vw">`;
        const heroCar = S.byId[47795] || S.rec(S.onlyCars)[0];
        const brands = Object.entries(S.onlyCars.reduce((a, x) => ((a[x.brand] = (a[x.brand] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]);

        const tabsDef = [
          ['stock', 'В наявності', S.withPhotoFirst(S.fresh(S.onlyCars.filter((x) => x.status === 'stock' || x.status === 'promo')))],
          ['transit', 'В дорозі', S.withPhotoFirst(S.fresh(S.onlyCars.filter((x) => x.status === 'transit')))],
          ['order', 'Під замовлення', S.withPhotoFirst(S.fresh(S.onlyCars.filter((x) => x.status === 'order')))],
          ['ev', 'Електромобілі', S.withPhotoFirst(S.rec(S.onlyCars.filter((x) => x.engine === 'ev')))],
        ];
        const uniq = (list) => { const seen = new Set(), a = [], b = []; for (const x of list) { const k = x.name.toLowerCase(); (seen.has(k) ? b : a).push(x); seen.add(k); } return [...a, ...b]; };
        for (const t of tabsDef) t[3] = uniq(t[2]);
        const tabLinks = { stock: 'catalog/?status=stock', transit: 'avto-z-kitay-v-dorozi/', order: 'catalog/?status=order', ev: 'electromobili/' };

        const body = `
<section class="hero">
  <div class="container">
    <div class="hero__grid">
      <div class="hero__text">
        ${kicker(`Імпортер авто з Китаю з ${SITE.founded} року · Київ і Дніпро`)}
        <h1 class="h-display">Авто з Китаю <span class="mark">під ключ</span><br><span style="color:rgba(255,255,255,.92)">з ціною в договорі</span></h1>
        <p class="hero__lead">Підбираємо, викуповуємо, доставляємо та розмитнюємо електромобілі й гібриди з Китаю. Ви отримуєте готовий автомобіль із зрозумілими строками, прозорою вартістю та супроводом на кожному етапі.</p>
        <div class="hero__ctas">
          ${btnLead('Підібрати авто', 'Підбір авто (головна, hero)')}
          <a class="btn btn--ghost btn--lg" href="${ctx.r}catalog/">Каталог · ${c.cars} авто</a>
        </div>
        <form class="hero__search" action="${ctx.r}catalog/" method="get" role="search" aria-label="Швидкий пошук авто">
          <select name="brand" aria-label="Марка"><option value="">Усі марки</option>${brands.map(([b, n]) => `<option value="${esc(b)}">${esc(b)} (${n})</option>`).join('')}</select>
          <select name="engine" aria-label="Тип двигуна"><option value="">Тип авто</option><option value="ev">Електро</option><option value="hybrid">Гібрид</option></select>
          <select name="status" aria-label="Наявність"><option value="">Наявність</option><option value="stock">В наявності</option><option value="transit">В дорозі</option><option value="order">Під замовлення</option></select>
          <button class="btn" type="submit">${icon('search')}Знайти</button>
        </form>
      </div>
      <div class="hero__visual">
        <div class="hero__badge">${icon('award')}<span>ТОП-10 імпортерів<br>авто в Україні</span></div>
        <div class="hero__photo">
          <img src="${ctx.r}assets/img/hero-unyx-1440.webp" srcset="${ctx.r}assets/img/hero-unyx-800.webp 800w, ${ctx.r}assets/img/hero-unyx-1440.webp 1440w" sizes="(max-width: 1024px) 100vw, 50vw" alt="Volkswagen ID. UNYX від УкрАвтоІмпорт" width="1440" height="1080" fetchpriority="high">
          ${heroCar ? `<a class="hero__car" href="${carUrl(ctx, heroCar)}">
            <span><span class="hero__car-name">${esc(heroCar.name)}</span><span class="hero__car-meta">${statusChip(heroCar.status)}${heroCar.range ? `<span>${num(heroCar.range)} км запасу ходу</span>` : ''}</span></span>
            <span class="hero__car-price">${heroCar.price ? usd(heroCar.price) : 'Ціна за запитом'}</span>
          </a>` : ''}
        </div>
      </div>
    </div>
  </div>
  <div class="trust">
    <div class="container trust__row">
      <div class="trust__item"><span class="trust__num">12<small>+</small></span><span class="trust__label">років на ринку —<br>офіційно з ${SITE.founded} року</span></div>
      <div class="trust__item"><span class="trust__num">105 <small>днів</small></span><span class="trust__label">строк поставки під<br>замовлення за договором</span></div>
      <div class="trust__item"><span class="trust__num">~30 <small>днів</small></span><span class="trust__label">до передачі авто,<br>яке вже в дорозі</span></div>
      <div class="trust__item"><span class="trust__num">${SITE.rating}<small>★</small></span><span class="trust__label">рейтинг у Google<br>${SITE.reviews} відгуків</span></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Три способи купити', title: 'Оберіть, як швидко вам потрібне авто', lead: 'Ціна, строк і ризики залежать від статусу авто. Ми працюємо з усіма трьома — і чесно пояснюємо різницю ще до оплати.' })}
    <div class="speed">
      <article class="speed__card speed__card--stock">
        <div class="speed__top">${statusChip('stock')}<span class="speed__count">${c.stock + c.promo} авто</span></div>
        <div class="speed__time">Одразу<small>огляд і купівля</small></div>
        <div class="speed__bar" aria-hidden="true"><i style="--w:5%"></i></div>
        <p>Автомобіль уже в Україні. Можна оглянути його наживо на майданчику та оформити покупку без очікування.</p>
        <ul class="speed__list"><li>${icon('check')}Огляд авто до покупки</li><li>${icon('check')}Кредит, лізинг або trade-in</li><li>${icon('check')}Найшвидший варіант</li></ul>
        <a class="link-arrow" href="${ctx.r}catalog/?status=stock">Дивитись авто в наявності${icon('arrow-right')}</a>
      </article>
      <article class="speed__card speed__card--transit">
        <span class="speed__flag">Оптимально за ціною й строком</span>
        <div class="speed__top">${statusChip('transit')}<span class="speed__count">${c.transit} авто</span></div>
        <div class="speed__time">~30<small>днів до передачі</small></div>
        <div class="speed__bar" aria-hidden="true"><i style="--w:29%"></i></div>
        <p>Авто вже викуплене й прямує до України. Ви бронюєте конкретну машину — модель, рік, колір, пробіг і оснащення відомі заздалегідь.</p>
        <ul class="speed__list"><li>${icon('check')}Бронювання від 10% вартості</li><li>${icon('check')}Ціна й умови — до прибуття</li><li>${icon('check')}Конкретне авто з фото й характеристиками</li></ul>
        <a class="link-arrow" href="${ctx.r}avto-z-kitay-v-dorozi/">Обрати авто в дорозі${icon('arrow-right')}</a>
      </article>
      <article class="speed__card speed__card--order">
        <div class="speed__top">${statusChip('order')}<span class="speed__count">${c.order} пропозицій</span></div>
        <div class="speed__time">до 105<small>днів за договором</small></div>
        <div class="speed__bar" aria-hidden="true"><i style="--w:100%"></i></div>
        <p>Знайдемо на ринку Китаю потрібну модель і комплектацію під ваш бюджет, перевіримо, викупимо й привеземо під ключ.</p>
        <ul class="speed__list"><li>${icon('check')}Будь-яка комплектація та колір</li><li>${icon('check')}Фото- і відеозвіт перед відправкою</li><li>${icon('check')}Строк і ціна фіксуються в договорі</li></ul>
        <a class="link-arrow" href="${ctx.r}catalog/?status=order">Авто під замовлення${icon('arrow-right')}</a>
      </article>
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="container" data-tabs>
    ${sectionHead({
      kicker: 'Каталог',
      title: 'Актуальні авто з Китаю',
      lead: 'Реальні автомобілі з фото, характеристиками та статусом доставки. Ціни — від, остаточна вартість під ключ фіксується в договорі.',
      aside: `<a class="link-arrow" href="${ctx.r}catalog/">Увесь каталог (${c.cars})${icon('arrow-right')}</a>`,
    })}
    <div class="tabs-scroll reveal" style="margin-bottom:24px"><div class="tabs" role="tablist" aria-label="Категорії авто">
      ${tabsDef.map(([k, label, list], i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${label}<span class="count">${list.length}</span></button>`).join('')}
    </div></div>
    ${tabsDef
      .map(
        ([k, , list], i) => `<div id="panel-${k}" role="tabpanel" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}>
      <div class="cars cars--4 cars--home">${tabsDef[i][3].slice(0, 8).map((x) => carCard(ctx, x)).join('')}</div>
      <div class="more"><a class="btn btn--outline" href="${ctx.r}${tabLinks[k]}">Показати всі (${list.length})${icon('arrow-right', 'icon--arrow')}</a></div>
    </div>`,
      )
      .join('')}
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Як це працює', title: 'Від заявки до ключів — 5 зрозумілих кроків', lead: 'Ви завжди знаєте, на якому етапі ваше авто: від резерву в Китаї до постановки на облік в Україні.', aside: `<a class="link-arrow" href="${ctx.r}faq/">Детально про процес${icon('arrow-right')}</a>` })}
    <ol class="route reveal">
      <li class="route__step"><span class="route__dot">1</span><span class="route__meta">Старт</span><h3>Договір і підбір</h3><ul><li>Попередній договір і передоплата — еквівалент $500 у гривні</li><li>Підбираємо авто під ваші побажання</li><li>Резервуємо авто в Китаї та підписуємо договір поставки</li></ul></li>
      <li class="route__step"><span class="route__dot">2</span><span class="route__meta">Китай</span><h3>Огляд і викуп</h3><ul><li>Повна перевірка перед відправкою</li><li>Детальний фото- і відеозвіт для вас</li><li>Оплата 20–100% вартості та викуп авто</li></ul></li>
      <li class="route__step"><span class="route__dot">3</span><span class="route__meta">Логістика</span><h3>Доставка</h3><ul><li>Завантаження на судно, експортні документи</li><li>Фото завантаження та трекінг-номер</li><li>Порт Гданськ (Польща) або Чорноморськ, далі — автовозом</li></ul></li>
      <li class="route__step"><span class="route__dot">4</span><span class="route__meta">Україна</span><h3>Розмитнення і сертифікація</h3><ul><li>Розмитнення та сплата обов’язкових платежів</li><li>Сертифікація відповідно до законодавства України</li></ul></li>
      <li class="route__step"><span class="route__dot">5</span><span class="route__meta">Фініш</span><h3>Ви — власник авто</h3><ul><li>Розмитнене й сертифіковане авто, готове до реєстрації</li><li>Повний пакет документів для постановки на облік</li></ul></li>
    </ol>
    <div style="margin-top:clamp(32px,5vw,56px)">${ctaStrip({ title: 'Хочете знати точну вартість під ключ?', text: 'Розрахуємо ціну конкретного авто з доставкою, розмитненням і сертифікацією — ще до будь-якої оплати.', btn: btnLead('Отримати розрахунок', 'Розрахунок під ключ (головна)', 'btn btn--dark btn--lg') })}</div>
  </div>
</section>

<section class="section section--warm">
  <div class="container">
    ${sectionHead({ kicker: 'Чому з нами спокійно', title: 'Купівля авто з-за кордону без сюрпризів', lead: 'Ми не просто перепродаємо автомобілі — відповідаємо за весь шлях машини від продавця в Китаї до вашого гаража.' })}
    <div class="bento">
      <div class="bento__item bento__item--photo reveal"><img src="${ctx.r}assets/img/lot-denza-1000.webp" alt="Denza від УкрАвтоІмпорт" width="1000" height="750" loading="lazy">
        <div class="bento__cap"><h3 class="h3">Реальні авто, а не картинки з інтернету</h3><p>У каталозі — конкретні автомобілі з фото, характеристиками та статусом доставки. Огляди й видачі — у наших соцмережах.</p></div></div>
      <div class="bento__item bento__item--wide reveal"><span class="bento__icon">${icon('doc')}</span><h3>Фіксована ціна в договорі</h3><p>Підписуємо офіційний договір із фіксованою ціною. Підбір, логістика, митне оформлення та сертифікація враховані заздалегідь — без прихованих платежів.</p></div>
      <div class="bento__item bento__item--wide reveal" style="--d:.05s"><span class="bento__icon">${icon('shield')}</span><h3>100% страхування в дорозі</h3><p>Авто застраховане на повну вартість на весь період транспортування. Ви отримуєте фото завантаження й трекінг-номер.</p></div>
      <div class="bento__item bento__item--third bento__item--accent reveal"><span class="bento__icon">${icon('warehouse')}</span><h3>Власний офіс і склад у Китаї</h3><p>Можемо фізично оглянути авто перед купівлею й зберігати машини на власному складі.</p></div>
      <div class="bento__item bento__item--third bento__item--dark reveal" style="--d:.05s"><span class="bento__big text-yellow">2 роки</span><h3>або 50 000 км гарантії</h3><p>на високовольтну батарею та електродвигун — через всеукраїнську мережу партнерів.</p></div>
      <div class="bento__item bento__item--third reveal" style="--d:.1s"><span class="bento__icon">${icon('screen')}</span><h3>Адаптація під Україну</h3><p>Оновлення ПЗ, переклад мультимедіа, Apple CarPlay та Android Auto, підключення до застосунку виробника — залежно від моделі.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Фінансування', title: 'Не обов’язково платити всю суму одразу', lead: 'Кредит, лізинг, бронювання з доплатою після прибуття або обмін вашого авто — підберемо зручну схему.' })}
    <div class="finance">
      <article class="fin reveal"><span class="fin__label">Кредит</span><div class="fin__big">від 20%<small> аванс</small></div><ul><li>${icon('check')}Строк — до 7 років</li><li>${icon('check')}Ставка — від 0,01%*</li><li>${icon('check')}Можна оформити ще до прибуття авто</li></ul><a class="link-arrow" href="${ctx.r}credit/">Умови кредиту${icon('arrow-right')}</a></article>
      <article class="fin reveal" style="--d:.05s"><span class="fin__label">Лізинг</span><div class="fin__big">від 15%<small> аванс</small></div><ul><li>${icon('check')}Строк — до 5 років</li><li>${icon('check')}Рішення — до 2 годин</li><li>${icon('check')}Без довідки про доходи — лише ІПН</li></ul><a class="link-arrow" href="${ctx.r}lizynh/">Умови лізингу${icon('arrow-right')}</a></article>
      <article class="fin reveal" style="--d:.1s"><span class="fin__label">Бронювання</span><div class="fin__big">10%<small> від вартості</small></div><ul><li>${icon('check')}Фіксуєте конкретне авто</li><li>${icon('check')}Залишок — після прибуття в Україну</li><li>${icon('check')}Для авто в дорозі та під замовлення</li></ul><a class="link-arrow" href="${ctx.r}avto-z-kitay-v-dorozi/">Авто в дорозі${icon('arrow-right')}</a></article>
      <article class="fin reveal" style="--d:.15s"><span class="fin__label">Trade-in</span><div class="fin__big">1 день<small> на оцінку</small></div><ul><li>${icon('check')}Ваше авто — частина оплати</li><li>${icon('check')}Оцінка за ринковими аналогами</li><li>${icon('check')}Без самостійного продажу</li></ul><a class="link-arrow" href="${ctx.r}trade-in/">Оцінити моє авто${icon('arrow-right')}</a></article>
    </div>
    <p class="xs muted" style="margin-top:16px">* Умови кредиту та лізингу визначаються банком / лізинговою компанією за результатами розгляду заявки. Ставка залежить від авансу та строку — див. <a class="link" href="${ctx.r}credit/">таблицю ставок</a>.</p>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Послуги', title: 'Усе для купівлі авто з Китаю — в одному місці', aside: `<a class="link-arrow" href="${ctx.r}poslugy/">Усі послуги${icon('arrow-right')}</a>` })}
    <div class="svc reveal">
      ${[
        ['search', 'Підбір авто', 'Визначаємо бюджет і вимоги, шукаємо й перевіряємо варіанти на ринку Китаю.', 'pidbir-avto/'],
        ['ship', 'Доставка в Україну', 'Морем і суходолом, зі страхуванням і контролем на кожному етапі.', 'faq/'],
        ['doc', 'Розмитнення та сертифікація', 'Митне оформлення, обов’язкові платежі та сертифікація для реєстрації.', 'poslugy/'],
        ['screen', 'Адаптація авто', 'Оновлення ПЗ, переклад мультимедіа, CarPlay та Android Auto.', 'poslugy/#adaptation'],
        ['swap', 'Trade-in', 'Приймаємо ваше авто як частину оплати за новий автомобіль.', 'trade-in/'],
        ['percent', 'Кредит і лізинг', 'Аванс від 15–20%, супровід оформлення на кожному етапі.', 'credit/'],
        ['store', 'Комісійний продаж', 'Продаємо ваше авто з нашого майданчика. Комісія — 2–3% від ціни.', 'poslugy/#commission'],
        ['plug', 'Зарядні станції', 'Настінні й мобільні зарядні пристрої та перехідники для EV.', 'zaryadni-stantsii/'],
      ]
        .map(([ic, t, d, h]) => `<a class="svc__item" href="${ctx.r}${h}"><span class="svc__icon">${icon(ic)}</span><span><h3>${t}</h3><p>${d}</p></span>${icon('arrow-right', 'svc__arrow')}</a>`)
        .join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="band reveal">
      <div class="band__text">
        ${kicker('Для бізнесу')}
        <h2 class="h2">Дилерам і автосалонам — закритий B2B-прайс</h2>
        <p class="lead">Оптова ціна з першого авто, різні моделі в одній поставці та продаж авто ще в дорозі. Персональний менеджер на всіх етапах — від брифу до передачі авто вам або кінцевому покупцю.</p>
        <div class="btn-row">${btnLead('Отримати дилерський прайс', 'B2B: дилерський прайс (головна)')}<a class="btn btn--ghost btn--lg" href="${ctx.r}b2b-partneri/">Умови співпраці</a></div>
      </div>
      <div class="band__stats">
        <div class="band__stat"><b>100+</b><span>активних дилерів-партнерів</span></div>
        <div class="band__stat"><b>30 днів</b><span>на авто в дорозі замість 105</span></div>
        <div class="band__stat"><b>ТОП-10</b><span>імпортерів авто в Україні</span></div>
        <div class="band__stat"><b>з 2021</b><span>оптові поставки електромобілів і гібридів з Китаю</span></div>
      </div>
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    <div class="split">
      <div class="stack reveal" style="--stack:20px">
        ${kicker('Про компанію')}
        <h2 class="h2">Від комісійного продажу у 2010-му — до одного з найбільших імпортерів електромобілів з Китаю</h2>
        <p class="lead">Офіційно компанія заснована у ${SITE.founded} році в Дніпрі. Ми імпортували авто з США, Європи, Японії, Грузії та Південної Кореї, а з 2021 року спеціалізуємось на електромобілях і гібридах з Китаю.</p>
        <div class="stats stats--2" style="margin-top:8px">
          <div class="stats__item"><b>20+</b><span>співробітників у команді</span></div>
          <div class="stats__item"><b>2</b><span>міста: Дніпро та Київ</span></div>
          <div class="stats__item"><b>15×</b><span>зростання обороту з 2019 по 2024 рік</span></div>
          <div class="stats__item"><b>${SITE.rating}★</b><span>рейтинг клієнтів у Google</span></div>
        </div>
        <a class="link-arrow" href="${ctx.r}pro-nas/">Історія компанії${icon('arrow-right')}</a>
      </div>
      <div class="split__media reveal" style="--d:.1s"><img src="${ctx.r}assets/img/lot-n8l-1000.webp" alt="Denza N8L від УкрАвтоІмпорт" width="1000" height="750" loading="lazy"></div>
    </div>
  </div>
</section>

${reviews(ctx)}

<section class="section">
  <div class="container faq-layout">
    <div class="faq-layout__aside reveal">
      ${kicker('Питання та відповіді')}
      <h2 class="h2">Відповідаємо на головне</h2>
      <p class="lead">Не знайшли відповіді? Менеджер проконсультує безкоштовно — телефоном або в Telegram.</p>
      <div class="btn-row">${btnLead('Поставити питання', 'Питання (FAQ головна)', 'btn')}<a class="btn btn--outline" href="${ctx.r}faq/">Усі питання</a></div>
    </div>
    <div class="reveal">${faq(HOME_FAQ, ctx)}</div>
  </div>
</section>

${leadSection(ctx, {
  title: 'Отримайте добірку авто під ваш бюджет',
  lead: 'Розкажіть, що шукаєте, — менеджер підбере варіанти в наявності, в дорозі та під замовлення і порахує вартість під ключ.',
  points: ['Безкоштовна консультація та розрахунок', 'Варіанти з реальними фото та статусом доставки', 'Ціна й строки фіксуються в договорі'],
  topic: 'Підбір авто (головна, форма)',
  submit: 'Отримати добірку',
})}

${seo(ctx, 'home', S.seo.home, { title: 'Детальніше про авто з Китаю під ключ' })}
`;
        return body;
      },
    },
  ];
}
