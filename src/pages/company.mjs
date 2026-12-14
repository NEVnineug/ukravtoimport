import { SITE } from '../lib/site.mjs';
import { icon } from '../lib/icons.mjs';
import { esc, sectionHead, kicker, faq, leadSection, seo, ctaStrip, btnLead, btnPhone, btnTg, pageHead, checkList, socialLinks, reviews } from '../lib/ui.mjs';
import { HOME_FAQ } from './home.mjs';
import { B2B_FAQ } from './business.mjs';

export default function company(S) {
  const pages = [];

  /* ================= ПРО НАС ================= */
  pages.push({
    path: 'pro-nas/',
    nav: 'about',
    title: 'Про компанію УкрАвтоІмпорт — імпортер авто з Китаю з 2014 року',
    description: 'УкрАвтоІмпорт — один з найбільших імпортерів електромобілів і гібридів з Китаю в Україні. Історія з 2010 року, офіс і майданчик у Дніпрі, офіс у Києві, 20+ співробітників.',
    render: (ctx) => {
      const tl = [
        ['2010–2015', 'Комісійний продаж і переоформлення автомобілів у двох містах — Маріуполі та Дніпрі.'],
        ['2014', 'Заснування компанії «УкрАвтоІмпорт» у Дніпрі.'],
        ['2014–2019', 'Імпорт автомобілів з Грузії та США, роздрібні продажі в Дніпрі.'],
        ['2019–2021', 'Оптовий імпорт з Південної Кореї для таксопарків і компаній з прокату, продажі на замовлення по всій Україні.'],
        ['2021', 'Початок оптового імпорту електромобілів і гібридів з Китаю для дилерів, бізнесу та приватних клієнтів.'],
        ['2022 — дотепер', 'Один з найбільших імпортерів електромобілів з Китаю в Україні.'],
      ];
      const body = `${pageHead(ctx, {
        dark: true,
        crumbs: [{ name: 'Про нас' }],
        kicker: 'Про компанію',
        title: 'Від комісійного майданчика — до <span class="mark">ТОП-10 імпортерів</span> авто в Україні',
        lead: 'Працюємо на авторинку з 2010 року. Наш досвід формувався через імпорт авто з США, Європи, Японії, Грузії, Південної Кореї та Китаю — тому ми розуміємо ринок і знаємо, як привезти авто вигідно й безпечно.',
        ctas: `${btnLead('Отримати консультацію', 'Консультація (про нас)')}<a class="btn btn--ghost btn--lg" href="${ctx.r}contact-us/">Контакти</a>`,
        media: `<img src="${ctx.r}assets/img/lot-n8l-1000.webp" alt="Автомайданчик УкрАвтоІмпорт" width="1000" height="750">`,
      })}
<section class="section section--tight">
  <div class="container">
    <div class="stats stats--4 reveal">
      <div class="stats__item"><b>з ${SITE.founded}</b><span>року офіційно — компанія заснована в Дніпрі</span></div>
      <div class="stats__item"><b>600+</b><span>авто імпортовано та продано у 2024 році</span></div>
      <div class="stats__item"><b>20+</b><span>співробітників у команді</span></div>
      <div class="stats__item"><b>15×</b><span>зростання обороту з 2019 по 2024 рік</span></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Історія', title: 'Як ми росли' })}
    <div class="timeline reveal">${tl.map(([y, t]) => `<div class="timeline__item"><span class="timeline__year">${y}</span><p>${t}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    <div class="grid cols-3">
      <article class="card reveal"><span class="card__icon">${icon('key')}</span><h3>Авто з Китаю під ключ</h3>${checkList(['Підбір під бюджет і потреби', 'Перевірка технічного стану та історії', 'Викуп на аукціонах і в дилерів', 'Доставка в Україну', 'Розмитнення та оформлення'])}</article>
      <article class="card reveal" style="--d:.05s"><span class="card__icon">${icon('zap')}</span><h3>Спеціалізація</h3>${checkList(['Електромобілі з Китаю', 'Гібридні авто з Китаю', 'LPG-автомобілі', 'Сучасні технологічні моделі'])}</article>
      <article class="card reveal" style="--d:.1s"><span class="card__icon">${icon('handshake')}</span><h3>Як ми працюємо</h3>${checkList(['Прозора ціна без прихованих платежів', 'Юридичний супровід', 'Контроль кожного етапу', 'Підтримка клієнта 24/7'])}</article>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Де нас знайти', title: 'Дніпро та Київ', lead: 'Працюємо з клієнтами по всій Україні. У Дніпрі — офіс і майданчик, у Києві — офіс і партнерське СТО для прийому та видачі автомобілів.' })}
    <div class="grid cols-2">${SITE.locations
      .map((l, i) => `<div class="loc reveal" style="--d:${i * 0.05}s">${kicker(l.role)}<div class="loc__city">${l.city}</div><div class="loc__row">${icon('pin')}<span>${l.address}</span></div><div class="loc__row">${icon('clock')}<span>${SITE.hoursLong}</span></div><a class="link-arrow" href="${l.map}" target="_blank" rel="noopener">Відкрити на карті${icon('external')}</a></div>`)
      .join('')}</div>
  </div>
</section>

${reviews(ctx)}
${leadSection(ctx, { title: 'Обговорімо ваше авто', lead: 'Розкажіть, яке авто шукаєте, — запропонуємо варіанти та розрахуємо вартість під ключ.', points: ['Більше 10 років досвіду', 'Прямі поставки з Китаю', 'Повний цикл послуг під ключ'], topic: 'Підбір авто (про нас)', submit: 'Отримати пропозицію' })}
${seo(ctx, 'about', S.seo.about, { title: 'Детальніше про компанію' })}`;
      return { body };
    },
  });

  /* ================= FAQ ================= */
  pages.push({
    path: 'faq/',
    nav: 'how',
    title: 'Як купити авто з Китаю: 5 кроків, терміни, оплата — FAQ | УкрАвтоІмпорт',
    description: 'Як відбувається купівля авто з Китаю під ключ: передоплата $500, огляд і викуп, доставка через Гданськ або Чорноморськ, розмитнення, сертифікація, документи для реєстрації. Відповіді на часті питання.',
    render: (ctx) => {
      const groups = [
        ['Купівля та оплата', [HOME_FAQ[1], HOME_FAQ[2], ['Чи можна забронювати конкретне авто?', 'Так. Авто в дорозі або під замовлення можна забронювати від 10% вартості, а залишок сплатити після прибуття в Україну.'], B2B_FAQ[4], B2B_FAQ[2]]],
        ['Доставка та строки', [HOME_FAQ[0], HOME_FAQ[3], ['Через які порти їде авто?', 'Автомобіль прибуває до порту Гданськ (Польща) або Чорноморськ (Україна), після чого доставляється автовозом до пункту призначення.'], HOME_FAQ[6]]],
        ['Гарантія та документи', [HOME_FAQ[4], B2B_FAQ[5], ['Які документи я отримаю?', 'Повністю розмитнене та сертифіковане авто з повним пакетом документів, необхідних для постановки на облік у сервісному центрі МВС.']]],
        ['Фінансування та обмін', [HOME_FAQ[5], ['Які ставки за кредитом?', 'Ставка залежить від авансу та строку: від 0,01% річних при авансі 50–70% на короткий строк до 11% при авансі 20% на 60 місяців. Повна таблиця — на сторінці кредиту.'], ['Які умови лізингу?', 'Аванс від 15%, строк до 5 років, ставки від 1,9% на місяць, рішення до 2 годин, без довідки про доходи — лише ІПН.']]],
      ];
      ctx.schema.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: groups.flatMap(([, it]) => it).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      });
      const body = `${pageHead(ctx, {
        crumbs: [{ name: 'Як купити авто з Китаю' }],
        kicker: 'Як купити',
        title: 'Придбання авто з Китаю <span class="text-blue">в 5 кроків</span>',
        lead: 'Процес придбання та доставки розбивається на п’ять ключових етапів. На кожному ви знаєте, що відбувається з вашим авто і що робити далі.',
        ctas: `${btnLead('Почати з консультації', 'Консультація (FAQ)')}${btnTg('btn btn--outline btn--lg', 'Запитати в Telegram')}`,
      })}
<section class="section section--tight">
  <div class="container">
    <ol class="journey">
      <li class="journey__step reveal"><span class="journey__n">1</span><div><h2 class="h3">Вибір авто</h2><ul>
        <li>Після укладання попереднього договору та внесення передоплати (еквівалент $500 у гривні) на рахунок компанії ми розпочинаємо підбір.</li>
        <li>Щойно ви підтвердите вибір, резервуємо авто в Китаї, підписуємо договір поставки та здійснюємо фінальний розрахунок.</li></ul></div></li>
      <li class="journey__step reveal"><span class="journey__n">2</span><div><h2 class="h3">Огляд та викуп</h2><ul>
        <li>Перед відправкою проводимо повну перевірку авто та надаємо детальний фото- і відеозвіт.</li>
        <li>Ви отримуєте рахунок на оплату 20–100% вартості автомобіля в гривнях відповідно до контракту.</li>
        <li>Після оплати на рахунок УкрАвтоІмпорт ми викуповуємо обраний автомобіль у Китаї.</li></ul></div></li>
      <li class="journey__step reveal"><span class="journey__n">3</span><div><h2 class="h3">Доставка</h2><ul>
        <li>Авто транспортується до міста відправлення та завантажується на судно.</li>
        <li>Ми оформлюємо експортні документи, а вам надсилаємо фото завантаження та трекінг-номер.</li>
        <li>Авто прибуває до порту Гданськ (Польща) або Чорноморськ (Україна) і далі доставляється автовозом.</li></ul></div></li>
      <li class="journey__step reveal"><span class="journey__n">4</span><div><h2 class="h3">Розмитнення та сертифікація</h2><ul>
        <li>Займаємося розмитненням і сплатою всіх обов’язкових платежів до бюджету.</li>
        <li>Авто проходить сертифікацію відповідно до вимог українського законодавства — це дозволяє офіційно його зареєструвати.</li></ul></div></li>
      <li class="journey__step journey__step--final reveal"><span class="journey__n">${icon('key')}</span><div><h2 class="h3">Ви — власник нового автомобіля</h2><ul>
        <li>Отримуєте розмитнене та сертифіковане авто, готове до реєстрації у зручний для вас час.</li>
        <li>Надаємо повний пакет документів для постановки на облік.</li></ul></div></li>
    </ol>
    <div style="margin-top:clamp(32px,5vw,48px)">${ctaStrip({ title: 'Готові почати?', text: 'Перший крок — безкоштовна консультація та розрахунок вартості під ключ.', btn: btnLead('Отримати розрахунок', 'Розрахунок під ключ (FAQ)', 'btn btn--dark btn--lg') })}</div>
  </div>
</section>

<section class="section section--soft">
  <div class="container">
    ${sectionHead({ kicker: 'Питання та відповіді', title: 'Часті питання' })}
    <div class="faq-groups">${groups.map(([t, it]) => `<div class="faq-group reveal"><h3 class="h4">${t}</h3>${faq(it)}</div>`).join('')}</div>
  </div>
</section>

${leadSection(ctx, { title: 'Не знайшли відповідь?', lead: 'Поставте питання — менеджер відповість телефоном або в Telegram.', points: ['Консультація безкоштовна', 'Відповідаємо щодня 10:00–19:00'], variant: 'message', topic: 'Питання (FAQ)', submit: 'Надіслати питання' })}
${seo(ctx, 'faq', S.seo.faq, { title: 'Детальніше про процес купівлі' })}`;
      return { body };
    },
  });

  /* ================= КОНТАКТИ ================= */
  pages.push({
    path: 'contact-us/',
    nav: 'contacts',
    title: 'Контакти УкрАвтоІмпорт — Дніпро та Київ, телефон, Telegram',
    description: `Контакти УкрАвтоІмпорт: ${SITE.phoneHuman}, Telegram, ${SITE.email}. Дніпро — вул. Набережна Перемоги, 2Д (офіс і майданчик). Київ — вул. Миколи Грінченка, 4. ${SITE.hoursLong}.`,
    render: (ctx) => {
      const body = `${pageHead(ctx, {
        crumbs: [{ name: 'Контакти' }],
        kicker: 'Контакти',
        title: 'Зв’яжіться з нами — <span class="text-blue">ми на зв’язку щодня</span>',
        lead: `Працюємо без вихідних, ${SITE.hours}. Найшвидше — телефоном або в Telegram.`,
      })}
<section class="section section--tight">
  <div class="container">
    <div class="contact-cards">
      <a class="contact-card reveal" href="tel:${SITE.phone}">${icon('phone')}<span><small>Телефон</small><b>${SITE.phoneHuman}</b></span></a>
      <a class="contact-card reveal" style="--d:.05s" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span><small>Telegram</small><b>@UkrAvtoImportUA</b></span></a>
      <a class="contact-card reveal" style="--d:.1s" href="mailto:${SITE.email}">${icon('mail')}<span><small>E-mail</small><b>${SITE.email}</b></span></a>
      <div class="contact-card reveal" style="--d:.15s">${icon('clock')}<span><small>Графік роботи</small><b>${SITE.hoursLong}</b></span></div>
    </div>
  </div>
</section>

${SITE.locations
  .map(
    (l, i) => `<section class="section${i ? ' section--soft' : ''}">
  <div class="container split">
    <div class="loc reveal">
      ${kicker(l.role)}
      <h2 class="loc__city">${l.city}</h2>
      <div class="loc__row">${icon('pin')}<span>${l.address}</span></div>
      <div class="loc__row">${icon('clock')}<span>${SITE.hoursLong}</span></div>
      <div class="loc__row">${icon('phone')}<a class="link" href="tel:${SITE.phone}">${SITE.phoneHuman}</a></div>
      <div class="btn-row">${btnLead('Записатися на візит', `Візит в офіс (${l.city})`, 'btn')}<a class="btn btn--outline" href="${l.map}" target="_blank" rel="noopener">Прокласти маршрут${icon('external')}</a></div>
    </div>
    <div class="map reveal" style="--d:.1s"><iframe src="${l.embed}" title="Карта: ${esc(l.city)}, ${esc(l.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </div>
</section>`,
  )
  .join('')}

<section class="section section--tight">
  <div class="container"><div class="socials-row reveal"><span class="h4">Ми в соцмережах</span><div class="socials">${socialLinks()}</div></div></div>
</section>

${leadSection(ctx, { title: 'Залиште заявку — ми передзвонимо', lead: 'Менеджер зв’яжеться з вами протягом робочого дня, відповість на питання та зробить розрахунок.', points: ['Безкоштовна консультація', 'Розрахунок вартості під ключ'], variant: 'message', topic: 'Контакти (форма)', submit: 'Надіслати заявку' })}`;
      return { body };
    },
  });

  /* ================= ПРАВИЛА ================= */
  pages.push({
    path: 'privacy-policy/',
    nav: '',
    title: 'Правила користування сайтом | УкрАвтоІмпорт',
    description: 'Правила користування сайтом ukravtoimport.ua та обробки персональних даних ТОВ «УкрАвтоІмпорт».',
    render: (ctx) => {
      const sec = [
        ['Загальні положення', ['1.1. Ці Правила регулюють використання сайту ukravtoimport.ua (далі — «Сайт»).', '1.2. Використовуючи Сайт, ви підтверджуєте, що ознайомлені з Правилами та погоджуєтесь їх дотримуватися.', '1.3. Сайт належить компанії ТОВ «УкрАвтоІмпорт» (далі — «Компанія»).']],
        ['Використання матеріалів', ['2.1. Всі матеріали (тексти, фото, відео, логотипи, документи) є власністю Компанії або використовуються на законних підставах.', '2.2. Забороняється копіювати чи розповсюджувати контент без письмової згоди Компанії.', '2.3. Допускається цитування з обов’язковим посиланням на джерело.']],
        ['Інформаційний характер', ['3.1. Вся інформація на Сайті має ознайомчий характер.', '3.2. Умови лізингу, акцій чи пропозицій можуть відрізнятися від вказаних на Сайті. Точні умови надаються при укладанні договору.', '3.3. Компанія залишає за собою право змінювати інформацію без попередження.']],
        ['Послуги та заявки', ['4.1. Подання заявки на лізинг або інші послуги через Сайт не гарантує автоматичного надання послуги.', '4.2. Остаточне рішення ухвалюється після перевірки документів і підписання відповідного договору.', '4.3. Компанія не несе відповідальності за відмову у наданні послуги лізинговими компаніями-партнерами.']],
        ['Персональні дані', ['5.1. Заповнюючи форми на Сайті, ви надаєте згоду на обробку персональних даних згідно із Законом України «Про захист персональних даних».', '5.2. Дані використовуються виключно для обробки заявок і покращення сервісу.', '5.3. Компанія гарантує конфіденційність і захист інформації від несанкціонованого доступу.']],
        ['Відповідальність', ['6.1. Користувач зобов’язаний надавати достовірну інформацію.', '6.2. Компанія не відповідає за: перебої в роботі інтернет-провайдерів чи доступності Сайту; недостовірність даних, наданих користувачем; шкоду, спричинену використанням сторонніх ресурсів, на які ведуть посилання з Сайту.']],
        ['Обмеження', ['7.1. Забороняється: використовувати Сайт у шахрайських чи незаконних цілях; завантажувати або передавати віруси, шкідливі програми чи спам; здійснювати дії, що можуть зашкодити роботі Сайту.']],
        ['Зміни до Правил', ['8.1. Компанія може вносити зміни до Правил у будь-який час.', '8.2. Нові редакції набирають чинності з моменту публікації на Сайті.']],
        ['Контакти', [`Для питань щодо цих Правил звертайтесь: ТОВ «УкрАвтоІмпорт», e-mail: <a class="link" href="mailto:info@ukravtoimport.ua">info@ukravtoimport.ua</a>.`]],
      ];
      const body = `${pageHead(ctx, { crumbs: [{ name: 'Правила користування сайтом' }], title: 'Правила користування сайтом' })}
<section class="section section--tight"><div class="container"><div class="prose prose--doc">${sec.map(([t, ps], i) => `<h2>${i + 1}. ${t}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}`).join('')}</div></div></section>`;
      return { body };
    },
  });

  /* ================= 404 ================= */
  pages.push({
    path: '404.html',
    file: '404.html',
    absRoot: true,
    noindex: true,
    nav: '',
    title: 'Сторінку не знайдено | УкрАвтоІмпорт',
    description: 'Сторінку не знайдено. Перейдіть до каталогу авто з Китаю або зв’яжіться з нами.',
    render: (ctx) => ({
      body: `<section class="section notfound"><div class="container stack" style="--stack:20px;justify-items:center">
  <span class="notfound__code" aria-hidden="true">404</span>
  <h1 class="h2">Такої сторінки немає</h1>
  <p class="lead" style="max-width:520px">Можливо, авто вже продане або посилання застаріло. Подивіться актуальні пропозиції в каталозі — або попросіть менеджера підібрати схоже.</p>
  <div class="btn-row" style="justify-content:center"><a class="btn btn--lg" href="${ctx.r}catalog/">Перейти до каталогу${icon('arrow-right', 'icon--arrow')}</a>${btnLead('Підібрати схоже авто', 'Підбір авто (404)', 'btn btn--outline btn--lg')}</div>
  <div class="pill-nav" style="justify-content:center;margin-top:8px"><a href="${ctx.r}">Головна</a><a href="${ctx.r}electromobili/">Електромобілі</a><a href="${ctx.r}hybrid-auto/">Гібриди</a><a href="${ctx.r}faq/">Як купити</a><a href="${ctx.r}contact-us/">Контакти</a></div>
</div></section>`,
    }),
  });

  return pages;
}
