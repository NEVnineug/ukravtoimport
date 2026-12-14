import { SITE } from '../lib/site.mjs';
import { icon } from '../lib/icons.mjs';
import {
  esc, usd, num, carCard, sectionHead, kicker, faq, leadSection, seo, ctaStrip, btnLead, btnPhone, btnTg, pageHead, checkList, leadForm,
} from '../lib/ui.mjs';

const cards = (items, cols = 3, cls = '') =>
  `<div class="grid cols-${cols}">${items
    .map(([ic, t, d], i) => `<article class="card${cls ? ' ' + cls : ''} reveal" style="--d:${(i % cols) * 0.05}s">${ic ? `<span class="card__icon">${icon(ic)}</span>` : ''}<h3>${t}</h3><p>${d}</p></article>`)
    .join('')}</div>`;
const steps = (items, n) => `<div class="steps" style="--n:${n || items.length}">${items.map(([t, d], i) => `<div class="steps__item reveal" style="--d:${(i % 3) * 0.05}s"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;

export const B2B_FAQ = [
  ['Чи страхується авто під час доставки з Китаю?', 'Так. Автомобіль страхується на 100% вартості на період транспортування. Ми контролюємо логістику на всіх етапах — від викупу авто в Китаї до прибуття в Україну. Партнер отримує інформацію про статус доставки та супровід менеджера.'],
  ['Які гарантії на батарею електромобіля або гібрида?', 'Гарантійне обслуговування високовольтної батареї та електродвигуна забезпечується всеукраїнською мережею партнерів і становить 2 роки або 50 000 км пробігу (залежно від того, що настане раніше).'],
  ['Чи можна повернути кошти, якщо авто не буде викуплено?', 'Якщо погоджене авто з об’єктивних причин неможливо викупити, ми пропонуємо альтернативні варіанти або узгоджуємо повернення коштів відповідно до умов договору. Усі фінансові зобов’язання фіксуються документально.'],
  ['Скільки часу займає доставка авто в Україну?', 'Згідно з умовами договору, строк поставки автомобіля з Китаю до кінцевого покупця — 105 днів. Як альтернативу пропонуємо авто, які вже в дорозі: їх можна отримати приблизно за 30 днів.'],
  ['Чи фіксується фінальна вартість авто для дилера?', 'Так. Згідно з договором поставки, ціна автомобіля є остаточною та фіксованою й покриває всі супутні витрати.'],
  ['Чи допомагаєте з митним оформленням та сертифікацією?', 'Так. Ми здійснюємо комплексний супровід угоди «під ключ»: підготовку супутньої документації, проходження митних і сертифікаційних процедур.'],
  ['Чи можна замовляти авто під конкретного клієнта?', 'Так. Достатньо надати ключові параметри запиту: бюджет, бажану модель, тип двигуна, рівень комплектації та інші побажання кінцевого клієнта.'],
];

export default function business(S) {
  const pages = [];

  /* ================= B2B ================= */
  pages.push({
    path: 'b2b-partneri/',
    nav: 'business',
    title: 'B2B-партнер у поставці електромобілів та гібридів з Китаю — дилерам | УкрАвтоІмпорт',
    description: 'Поставки електромобілів і гібридів з Китаю для дилерів, автосалонів і автопарків: оптова ціна з першого авто, закритий B2B-прайс, продаж авто в дорозі, фіксована ціна під ключ, 100% страхування.',
    render: (ctx) => {
      const wholesale = S.withPhotoFirst(S.rec(S.onlyCars.filter((c) => c.status === 'transit' && c.cond === 'new'))).slice(0, 4);
      const body = `${pageHead(ctx, {
        dark: true,
        crumbs: [{ name: 'Дилерам і автосалонам' }],
        kicker: 'B2B-партнер',
        title: 'Поставки електромобілів і гібридів з Китаю <span class="mark">для вашого бізнесу</span>',
        lead: 'Доступ до закритих аукціонів Китаю, оптові ціни та повний супровід — від брифу до передачі авто вам або одразу кінцевому покупцю.',
        facts: [['tag', 'Оптові ціни'], ['ship', 'Швидка логістика'], ['handshake', 'Повний супровід']],
        ctas: `${btnLead('Отримати дилерський прайс-лист', 'B2B: дилерський прайс')}${btnTg('btn btn--ghost btn--lg', 'Написати в Telegram')}`,
      })}
<section class="section section--tight">
  <div class="container">
    <div class="stats stats--4 reveal">
      <div class="stats__item"><b>3500+</b><span>доставлених авто з ${SITE.founded} року</span></div>
      <div class="stats__item"><b>105 днів</b><span>строк поставки за договором</span></div>
      <div class="stats__item"><b>ТОП-10</b><span>імпортерів авто в Україні</span></div>
      <div class="stats__item"><b>100+</b><span>активних дилерів-партнерів</span></div>
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Умови для партнерів', title: 'Поповнюйте склад ліквідними EV та гібридами без складної логістики' })}
    ${cards([
      ['tag', 'Оптова ціна з першого авто', 'Партнерські знижки без вимог до обсягу.'],
      ['doc', 'Закритий B2B-прайс', 'Доступ до дилерського каталогу з викупленими авто.'],
      ['sparkle', 'Ексклюзивні пропозиції', 'Унікальні пропозиції, доступні лише нашим партнерам.'],
      ['ship', 'Продаж авто в дорозі', 'Реалізація на будь-якому етапі логістики — 30 днів на авто в дорозі замість 105.'],
      ['wallet', 'Фіксована ціна «під ключ»', 'Без переплат і прихованих комісій.'],
      ['users', 'Персональний менеджер', 'Повний супровід 24/7.'],
    ])}
    <div style="margin-top:clamp(28px,4vw,44px)">${ctaStrip({ title: 'Хочете отримати найменшу ціну?', text: 'Надішлемо закритий прайс і персональні умови для вашого автосалону.', btn: btnLead('Залишити заявку', 'B2B: найменша ціна', 'btn btn--dark btn--lg') })}</div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Як ми працюємо', title: 'Поставка авто з Китаю для бізнесу — 6 етапів' })}
    ${steps([
      ['Заявка та договір', 'Узгоджуємо формат співпраці та підписуємо дилерський договір з індивідуальними умовами.'],
      ['Підбір та прорахунок', 'Підбираємо авто під запит, надаємо варіанти з фото й відео та фінальний прорахунок «під ключ».'],
      ['Викуп і звітність', 'Викуповуємо авто в Китаї та надаємо детальний звіт про його стан.'],
      ['Логістика та 100% страхування', 'Доставка до Києва та Дніпра. Страхування на 100% вартості авто на весь період транспортування.'],
      ['Митниця та сертифікація', 'Повністю беремо на себе митне оформлення та сертифікацію.'],
      ['Передача дилеру', 'Готуємо авто та передаємо його вам або одразу кінцевому покупцю.'],
    ], 3)}
  </div>
</section>

${wholesale.length ? `<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Оптові поставки', title: 'Персональна знижка для кожного автосалону', lead: 'Приклади актуальних авто в дорозі. Дилерські ціни — у закритому прайсі.', aside: btnLead('Отримати прайс', 'B2B: прайс (каталог)', 'btn btn--outline') })}
    <div class="cars cars--4">${wholesale.map((c) => carCard(ctx, c)).join('')}</div>
  </div>
</section>` : ''}

<section class="section">
  <div class="container split split--top">
    <div class="stack reveal" style="--stack:18px">
      ${kicker('Для кого')}
      <h2 class="h2">Працюємо з автобізнесом і компаніями</h2>
      <p class="lead">Автосалон може замовляти авто для власної наявності або передавати нам запити кінцевих клієнтів.</p>
      ${checkList(['Автосалони та автомайданчики', 'Регіональні дилери', 'Автопарки та таксопарки', 'Корпоративні клієнти', 'Транспортні та лізингові компанії'])}
    </div>
    <div class="card card--soft reveal" style="--d:.1s">
      <h3 class="h4">Що отримує партнер</h3>
      ${checkList(['Індивідуальні умови залежно від обсягу та регулярності закупівель', 'Різні моделі в межах однієї поставки', 'Підбір авто під склад або конкретного покупця', 'Контроль комплектацій і документів перед відправленням', 'Персональний супровід B2B-менеджера'])}
    </div>
  </div>
</section>

<section class="section section--soft" id="zayavka">
  <div class="container">
    <div class="lead-box reveal">
      <div class="lead-box__text">
        ${kicker('Почніть співпрацю')}
        <h2 class="h2">Отримайте персональні B2B-умови</h2>
        <p class="lead">Уточнимо формат вашого бізнесу та підготуємо дилерський прайс, актуальні моделі, приклади прорахунків і схему поставки.</p>
        ${checkList(['Закритий дилерський прайс', 'Авто в дорозі та під замовлення', 'Фіксована ціна в договорі'])}
        <div class="contact-mini">${btnPhone('btn btn--ghost')}${btnTg('btn btn--tg', 'Telegram')}</div>
      </div>
      <div class="lead-box__form">${leadForm(ctx, { topic: 'B2B (форма)', variant: 'b2b', submit: 'Отримати B2B-пропозицію' })}</div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container faq-layout">
    <div class="faq-layout__aside reveal">${kicker('FAQ для партнерів')}<h2 class="h2">Страхування, гарантії, строки</h2><p class="lead">Відповіді на ключові питання щодо умов роботи з УкрАвтоІмпорт.</p></div>
    <div class="reveal">${faq(B2B_FAQ, ctx)}</div>
  </div>
</section>
${seo(ctx, 'b2b', S.seo.b2b, { title: 'Детальніше про B2B-поставки' })}`;
      return { body };
    },
  });

  /* ================= UKLON ================= */
  pages.push({
    path: 'uklon/',
    nav: 'business',
    title: 'Авто для роботи в Uklon — економні гібриди та електромобілі з Китаю | УкрАвтоІмпорт',
    description: 'Підберемо авто для таксі Uklon: гібриди BYD Qin Plus, Toyota Corolla Hybrid, електромобілі. Оцінка за собівартістю кілометра, ресурсом і ліквідністю. Кредит, бронювання від 10%.',
    render: (ctx) => {
      const taxi = S.withPhotoFirst(S.rec(S.onlyCars.filter((c) => c.brand === 'BYD' && c.engine === 'hybrid' && c.body === 'Седан'))).slice(0, 4);
      const body = `${pageHead(ctx, {
        dark: true,
        crumbs: [{ name: 'Бізнесу', path: 'b2b-partneri/' }, { name: 'Авто для Uklon' }],
        kicker: 'Авто для роботи в Uklon',
        title: 'Машина для таксі — це <span class="mark">ваш інструмент заробітку</span>',
        lead: 'Великий вибір гібридів та електромобілів, які збільшують чистий прибуток з кожного рейсу в Uklon. Оцінюємо авто не за «значком на капоті», а за бізнес-метриками.',
        facts: [['check-circle', 'Авто в наявності'], ['percent', 'Кредит від 0,01% річних'], ['wallet', 'Бронювання від 10%'], ['shield', 'Гарантія та супровід']],
        ctas: `${btnLead('Підібрати авто під таксі', 'Uklon: підбір авто')}<a class="btn btn--ghost btn--lg" href="#offers">Пропозиції</a>`,
      })}
<section class="section section--tight">
  <div class="container">
    <div class="stats stats--3 reveal">
      <div class="stats__item"><b>311</b><span>авто з Південної Кореї для київського таксопарку у 2021–2022 рр.</span></div>
      <div class="stats__item"><b>ТОП-10</b><span>імпортерів авто в Україні, на ринку з ${SITE.founded} року</span></div>
      <div class="stats__item"><b>2 міста</b><span>майданчик у Дніпрі та офіс у Києві</span></div>
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Ринок змінюється', title: 'Де таксопарки та водії втрачають гроші', lead: 'Пальне дорожчає, маржинальність поїздок падає, конкуренція на дорогах посилюється. Менше витрат — більше прибутку.' })}
    ${cards([
      ['fuel', 'Перевитрата пального в заторах', 'Через низьку швидкість руху у великих містах звичайний ДВЗ витрачає значно більше пального.'],
      ['wrench', 'Часті ремонти зношених вузлів', 'Що довше експлуатується авто, то більше ресурсів іде на підтримку його в робочому стані.'],
      ['timer', 'Простій на СТО', 'Кожен день у сервісі — це втрачені дні заробітку.'],
      ['search', 'Помилковий вибір моделі', 'Модель, що не витримує інтенсивної експлуатації, може стати фатальною для бізнесу.'],
    ], 4)}
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Як ми обираємо', title: 'Ключові бізнес-метрики авто для таксі' })}
    ${cards([
      ['wallet', 'Собівартість 1 кілометра', 'Пальне, обслуговування та амортизація — щоб кожен рейс приносив максимум чистого прибутку.'],
      ['shield', 'Ресурс і надійність агрегатів', 'Двигун, трансмісія та критичні системи, що впливають на термін служби й витрати на ремонт.'],
      ['swap', 'Ліквідність на вторинному ринку', 'Наскільки вигідно продати авто через 2–3 роки, щоб інвестиція окупилася.'],
    ])}
  </div>
</section>

<section class="section section--soft" id="offers">
  <div class="container">
    ${sectionHead({ kicker: 'Пропозиції', title: 'Три варіанти авто під Uklon' })}
    <div class="compare">
      <article class="card reveal"><span class="kicker">Пропозиція 1</span><h3>Гібрид BYD Qin Plus New</h3><p><b>Максимальна економія та інновації.</b></p>
        ${checkList(['Підзаряджуваний гібрид, 2025 рік', 'Новий, без пробігу', 'Витрата палива до 4 л, запас ходу на батареї 55 км', 'Проходить у категорію «Бізнес» в Uklon'])}
        <a class="link-arrow" href="${ctx.r}new-byd-qin-plus-dm/">Детальніше про Qin Plus${icon('arrow-right')}</a></article>
      <article class="card reveal" style="--d:.05s"><span class="kicker">Пропозиція 2</span><h3>Toyota Corolla 1.8 Hybrid</h3><p><b>Баланс надійності та економії.</b></p>
        ${checkList(['Перевірена роками гібридна технологія Toyota', 'Від 4 л/100 км у місті', 'Рік виробництва — від 2022', 'Авто з пробігом'])}</article>
      <article class="card reveal" style="--d:.1s"><span class="kicker">Пропозиція 3</span><h3>Toyota Corolla 1.5 Gasoline</h3><p><b>Мінімальний поріг входу в бізнес.</b></p>
        ${checkList(['Найнижча вартість купівлі серед конкурентів', 'Просте та дешеве обслуговування', 'Універсальність і ліквідність', 'Швидкий старт з мінімальними інвестиціями'])}</article>
    </div>
    <p class="small muted" style="margin-top:16px">Допомагаємо підібрати авто з урахуванням актуальних вимог сервісу. Остаточне рішення щодо допуску до категорії ухвалює Uklon.</p>
  </div>
</section>

${taxi.length ? `<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Каталог', title: 'Доступні авто для таксі', aside: `<a class="link-arrow" href="${ctx.r}catalog/?brand=BYD&engine=hybrid">Усі гібриди BYD${icon('arrow-right')}</a>` })}
    <div class="cars cars--4">${taxi.map((c) => carCard(ctx, c)).join('')}</div>
  </div>
</section>` : ''}

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Процес', title: 'Як ми доставляємо авто: прозоро та без ризиків' })}
    ${steps([
      ['Підбір авто', 'Аналіз потреб, бюджету та умов експлуатації. Оптимальні моделі з урахуванням витрат і доходу.'],
      ['Викуп авто', 'Безпечне придбання в перевіреного постачальника. Контроль документів і якості.'],
      ['Логістика', 'Повний супровід, страхування під час перевезення та контроль транспортування.'],
      ['Митне оформлення', 'Офіційне розмитнення — усі податки та збори сплачені за законодавством.'],
      ['Передпродажна підготовка', 'Перевірка, сервіс, ремонт за потреби, заміна витратних матеріалів і тест-драйв.'],
      ['Видача', 'Авто з повним пакетом документів, консультацією щодо експлуатації та супроводом.'],
    ], 3)}
  </div>
</section>

${leadSection(ctx, { kicker: 'Розрахунок окупності', title: 'Підберемо авто, яке зароблятиме для вас найбільше', lead: 'Бізнес-рішення базуються на цифрах. Залиште заявку — порівняємо моделі за витратами на кілометр, ресурсом і ліквідністю.', points: ['Гібриди та електромобілі', 'Кредит, лізинг, бронювання від 10%', 'Для водіїв і таксопарків'], variant: 'message', topic: 'Uklon (форма)', submit: 'Отримати консультацію' })}
${seo(ctx, 'uklon', S.seo.uklon, { title: 'Детальніше про авто для Uklon' })}`;
      return { body };
    },
  });

  /* ================= BYD QIN PLUS ================= */
  const QIN_FAQ = (p55, p128) => [
    ['Чи є BYD Qin Plus в наявності та коли будуть авто в дорозі?', 'Так. Частина викуплених авто вже в наявності, частина — в дорозі з підтвердженою датою прибуття. Також приймаємо замовлення. Актуальний статус уточнюйте в менеджера.'],
    ['Скільки коштує BYD Qin Plus DM-i?', `Викуплені нові авто: версія 55KM (2025) — від ${p55}, версія 128KM (2026) — від ${p128}. Повний розрахунок із розмитненням та оформленням надаємо до угоди, без прихованих платежів.`],
    ['Яка різниця між версіями 55 км та 128 км?', 'Версія 55KM — авто 2025 модельного року з батареєю 7,68 кВт·год і запасом ходу до 55 км на електриці. Версія 128KM — 2026 модельного року, зі збільшеною батареєю 15,87 кВт·год і до 128 км на електриці.'],
    ['Чи можна купити в кредит, лізинг або з відстрочкою?', 'Так: кредит від ПриватБанку від 0,01%, лізинг від УЛФ-Фінанс строком до 5 років, а також відстрочка платежу від УкрАвтоІмпорт на час доставки та додатково до трьох років — умови обговорюються індивідуально.'],
    ['Чи є умови для дилерів?', 'Так, за програмою B2D при купівлі партією від 4 авто діє знижка від $800 на кожне авто. Залиште заявку — надішлемо оптовий прайс.'],
  ];
  pages.push({
    path: 'new-byd-qin-plus-dm/',
    nav: 'catalog',
    title: 'Нові BYD Qin Plus DM-i в Україні — ціна, наявність, кредит | УкрАвтоІмпорт',
    description: 'Нові гібридні седани BYD Qin Plus DM-i 55KM (2025) та 128KM (2026): витрата до 4 л/100 км, фіксована ціна, кредит від 0,01%, лізинг, відстрочка до 3 років. Знижка для дилерів від $800.',
    render: (ctx) => {
      const qin = S.onlyCars.filter((c) => /qin plus/i.test(c.name) && c.cond === 'new');
      const minP = (re, fb) => {
        const ps = qin.filter((c) => re.test(c.name) && c.price).map((c) => c.price);
        return usd(ps.length ? Math.min(...ps) : fb);
      };
      const p55 = minP(/^2025/, 17900);
      const p128 = minP(/128/, 20500);
      const list = S.withPhotoFirst(S.rec(qin)).slice(0, 8);
      const equip = ['Адаптивний круїз-контроль', 'Камера заднього руху', 'Автоматичне паркування', 'Двозонний клімат-контроль', 'Бездротова зарядка смартфона', 'Шкіряні сидіння з підігрівом', 'Android Auto / Bluetooth', 'Світлодіодні фари', 'Запуск без ключа'];
      const ver = (tag, km, year, price, bat) => `<article class="version reveal">
        <div class="version__top"><span class="tag">${tag}</span><span class="small muted">${year} рік випуску</span></div>
        <h3 class="h3">Qin Plus DM-i ${km}KM</h3>
        <div class="version__km">${km}<small>км на батареї (CLTC)</small></div>
        <table class="spec-table"><tbody>
          <tr><th scope="row">Ціна</th><td>від ${price}</td></tr>
          <tr><th scope="row">Ємність батареї</th><td>${bat} кВт·год</td></tr>
          <tr><th scope="row">Двигун</th><td>1.5L DM-i + електромотор</td></tr>
          <tr><th scope="row">Витрата пального</th><td>від 3,5 л/100 км</td></tr>
          <tr><th scope="row">Привід</th><td>Передній</td></tr>
          <tr><th scope="row">Стан / пробіг</th><td>Нове · 0 км</td></tr>
          <tr><th scope="row">Специфікація</th><td>Китай · GB/T</td></tr>
        </tbody></table>
        ${btnLead(`Забронювати ${km}KM`, `BYD Qin Plus ${km}KM`, 'btn btn--block')}
      </article>`;
      const body = `${pageHead(ctx, {
        crumbs: [{ name: 'Каталог', path: 'catalog/' }, { name: 'BYD Qin Plus DM-i' }],
        kicker: 'Нові BYD Qin Plus DM-i',
        title: `Нові BYD Qin Plus DM-i — <span class="text-blue">від ${p55}</span>`,
        lead: 'Нові гібридні седани з фіксованою ціною: витрата до 4 л на 100 км, кредит від 0,01% річних та відстрочка платежу до 3 років.',
        facts: [['gauge', 'На батареї: 55 або 128 км'], ['leaf', 'Гібрид DM-i · до 4 л/100 км'], ['road', 'Нові авто · 0 км пробігу']],
        ctas: `${btnLead('Забронювати авто', 'BYD Qin Plus: бронювання')}<a class="btn btn--outline btn--lg" href="#versions">Версії та характеристики</a>`,
        media: qin.find((c) => c.cover) ? `<img src="${ctx.r}assets/cars/${qin.find((c) => c.cover).id}.webp" alt="BYD Qin Plus DM-i" width="720" height="400">` : '',
      })}
<section class="section section--soft" id="versions">
  <div class="container">
    ${sectionHead({ kicker: 'Дві версії', title: 'BYD Qin Plus DM-i: 55KM чи 128KM', lead: 'Plug-in гібрид: щоденні поїздки містом — на електриці, далекі — на гібриді без зупинок на зарядку. Загальний запас ходу — понад 1 000 км.' })}
    <div class="grid cols-2">${ver('55KM · Leading', 55, 2025, p55, '7,68')}${ver('128KM · збільшена батарея', 128, 2026, p128, '15,87')}</div>
    <div class="card reveal" style="margin-top:18px"><h3 class="h4">У стандартній комплектації вже є</h3><ul class="feat-list">${equip.map((e) => `<li>${icon('check')}${e}</li>`).join('')}</ul></div>
  </div>
</section>

<section class="section">
  <div class="container split split--top">
    <div class="stack reveal" style="--stack:18px">
      ${kicker('Ціна на ринку')}
      <h2 class="h2">Купуєте нижче роздрібного рівня ринку</h2>
      <p class="lead">BYD Qin Plus DM-i — один із найпопулярніших гібридів в Україні. Нові авто в салонах та на майданчиках продаються дорожче за нашу ціну викупу: попит стабільний і серед приватних покупців, і серед таксопарків.</p>
      <p>Кожне авто — з VIN, комплектом документів та прозорим розрахунком розмитнення до угоди.</p>
    </div>
    <div class="reveal" style="--d:.1s">
      <div class="price-cmp">
        <div><span>Наша ціна: 55KM (2025)</span><b>від ${p55}</b></div>
        <div><span>Наша ціна: 128KM (2026)</span><b>від ${p128}</b></div>
        <div><span>Роздріб на ринку (55KM, 2025)</span><b>$20 500 – 21 500</b></div>
        <div><span>Роздріб на ринку (128KM, 2026)</span><b>$23 500 – 25 000</b></div>
        <div><span>Ваша економія</span><b>понад $3 000</b></div>
      </div>
      <p class="xs muted" style="margin-top:10px">Орієнтовний діапазон роздрібних цін за оголошеннями салонів на AutoRia. Актуальний розрахунок для вашої угоди надасть менеджер.</p>
    </div>
  </div>
</section>

${list.length ? `<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Актуальні авто', title: 'BYD Qin Plus у каталозі', aside: `<a class="link-arrow" href="${ctx.r}catalog/?brand=BYD&q=Qin%20Plus">Дивитись у каталозі${icon('arrow-right')}</a>` })}
    <div class="cars cars--4">${list.map((c) => carCard(ctx, c)).join('')}</div>
  </div>
</section>` : ''}

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Фінансування', title: 'Три способи не платити всю суму одразу' })}
    <div class="finance finance--3">
      <article class="fin reveal"><span class="fin__label">ПриватБанк</span><div class="fin__big">від 0,01%</div><p>Кредит на нові авто строком до 5 років з мінімальною ставкою. Супроводжуємо оформлення на кожному етапі.</p></article>
      <article class="fin reveal" style="--d:.05s"><span class="fin__label">УЛФ-Фінанс</span><div class="fin__big">до 5 років</div><p>Лізинг від однієї з найбільших лізингових компаній України. Зручно для ФОП, ТОВ, таксопарків і юросіб з ПДВ.</p></article>
      <article class="fin reveal" style="--d:.1s"><span class="fin__label">УкрАвтоІмпорт</span><div class="fin__big">до 3 років</div><p>Відстрочка на час доставки авто в Україну + до трьох років на авто в Україні — умови обговорюються індивідуально.</p></article>
    </div>
    <p class="xs muted" style="margin-top:14px">Умови кредиту та лізингу визначаються банком / лізинговою компанією за результатами розгляду заявки.</p>
  </div>
</section>

<section class="section section--tight">
  <div class="container">
    <div class="band reveal">
      <div class="band__text">
        ${kicker('Партнерство B2D')}
        <h2 class="h2">Для дилерів, автомайданчиків і таксопарків</h2>
        <p class="lead">Постачаємо BYD Qin Plus партіями. Фіксуємо ціну та строки в договорі, даємо повний пакет документів і супровід розмитнення.</p>
        <div class="btn-row">${btnLead('Отримати умови для дилерів', 'B2B: BYD Qin Plus партія')}</div>
      </div>
      <div class="band__stats band__stats--one"><div class="band__stat"><b>від $800</b><span>знижка на кожне авто при купівлі партією від 4 одиниць</span></div></div>
    </div>
  </div>
</section>

${leadSection(ctx, { kicker: 'Бронювання', title: 'Залишити заявку на BYD Qin Plus', lead: 'Менеджер зателефонує, підтвердить наявність версій 55KM / 128KM, зафіксує ціну та зробить розрахунок з розмитненням.', points: ['Фіксована ціна в договорі', 'Кредит, лізинг або відстрочка', 'Видача в Дніпрі або Києві'], variant: 'message', topic: 'BYD Qin Plus (форма)', submit: 'Забронювати' })}

<section class="section">
  <div class="container faq-layout">
    <div class="faq-layout__aside reveal">${kicker('FAQ')}<h2 class="h2">Часті питання про Qin Plus</h2></div>
    <div class="reveal">${faq(QIN_FAQ(p55, p128), ctx)}</div>
  </div>
</section>
${seo(ctx, 'byd', S.seo.byd, { title: 'Детальніше про BYD Qin Plus DM-i' })}`;
      return { body };
    },
  });

  return pages;
}
