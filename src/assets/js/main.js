/* УкрАвтоІмпорт — основна логіка інтерфейсу (без залежностей) */
(function () {
  'use strict';
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  w.dataLayer = w.dataLayer || [];
  var track = function (event, data) { try { w.dataLayer.push(Object.assign({ event: event }, data || {})); } catch (e) {} };

  /* ---------- header shadow + action bar ---------- */
  var header = $('.header'), bar = $('#actionbar');
  var onScroll = function () {
    var y = w.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.classList.toggle('is-visible', y > 420);
  };
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- desktop dropdowns ---------- */
  var coarse = w.matchMedia('(hover: none)').matches;
  $$('[data-dd]').forEach(function (item) {
    var link = item.querySelector('.nav__link'), t;
    var open = function () { clearTimeout(t); $$('[data-dd].is-open').forEach(function (o) { if (o !== item) close(o); }); item.classList.add('is-open'); link.setAttribute('aria-expanded', 'true'); };
    var close = function (el) { (el || item).classList.remove('is-open'); (el || item).querySelector('.nav__link').setAttribute('aria-expanded', 'false'); };
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', function () { t = setTimeout(function () { close(); }, 140); });
    item.addEventListener('focusin', open);
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) close(); });
    link.addEventListener('click', function (e) { if (coarse && !item.classList.contains('is-open')) { e.preventDefault(); open(); } });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); link.focus(); } });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('[data-dd]')) $$('[data-dd].is-open').forEach(function (o) { o.classList.remove('is-open'); }); });

  /* ---------- mobile drawer ---------- */
  var drawer = $('#drawer'), lastFocus;
  var lock = function (on) { d.documentElement.style.overflow = on ? 'hidden' : ''; };
  var openDrawer = function () {
    if (!drawer) return; lastFocus = d.activeElement;
    drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); lock(true);
    $$('[data-drawer-open]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () { var f = drawer.querySelector('button, a'); f && f.focus(); }, 60);
  };
  var closeDrawer = function () {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); lock(false);
    $$('[data-drawer-open]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    lastFocus && lastFocus.focus();
  };
  $$('[data-drawer-open]').forEach(function (b) { b.addEventListener('click', openDrawer); });
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  w.addEventListener('resize', function () { if (w.innerWidth > 1024) closeDrawer(); });

  /* ---------- lead modal ---------- */
  var modal = $('#lead-modal');
  var TITLES = {
    car: ['Дізнатися ціну під ключ', 'Менеджер підтвердить наявність, зафіксує ціну та розрахує вартість з доставкою й оформленням.'],
    'Підбір авто': ['Підберемо авто під ваш запит', 'Залиште номер — уточнимо бюджет і побажання, запропонуємо варіанти в наявності, в дорозі та під замовлення.'],
    'Кредит': ['Розрахунок кредиту', 'Підготуємо попередній розрахунок за обраним авто та першим внеском.'],
    'Лізинг': ['Перевірити можливість лізингу', 'Безкоштовно перевіримо можливість лізингу та передзвонимо з умовами.'],
    'Trade-in': ['Оцінка вашого авто', 'Попередню оцінку надаємо після заявки та базових даних про автомобіль.'],
    'B2B': ['Дилерський прайс-лист', 'Надішлемо закритий B2B-прайс і умови співпраці для вашого бізнесу.'],
  };
  var openLead = function (btn) {
    if (!modal) return;
    var topic = btn.getAttribute('data-lead') || 'Заявка з сайту';
    var car = btn.getAttribute('data-car') || '';
    var img = btn.getAttribute('data-car-img') || '';
    var key = car ? 'car' : (Object.keys(TITLES).filter(function (k) { return topic.indexOf(k) === 0; })[0] || 'Підбір авто');
    var tt = TITLES[key] || TITLES['Підбір авто'];
    $('#lead-modal-title').textContent = tt[0];
    $('#lead-modal-sub').textContent = tt[1];
    var carBox = $('.modal__car', modal);
    if (car) {
      carBox.hidden = false;
      carBox.innerHTML = (img ? '<img src="' + img + '" alt="">' : '') + '<span></span>';
      carBox.querySelector('span').textContent = car;
    } else { carBox.hidden = true; carBox.innerHTML = ''; }
    var form = $('form', modal);
    resetForm(form);
    form.querySelector('[name=topic]').value = car ? 'Запит по авто' : topic;
    form.querySelector('[name=car]').value = car ? car + (btn.getAttribute('data-car-id') ? ' (ID ' + btn.getAttribute('data-car-id') + ')' : '') : '';
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    lock(true);
    setTimeout(function () { var inp = form.querySelector('[name=phone]'); inp && inp.focus(); }, 80);
    track('lead_open', { topic: topic, car: car });
  };
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lead]');
    if (b) { e.preventDefault(); closeDrawer(); openLead(b); }
  });
  if (modal) {
    modal.addEventListener('close', function () { lock(false); });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-modal-close]')) modal.close(); });
  }

  /* ---------- phone mask ---------- */
  var formatPhone = function (v) {
    var digits = v.replace(/\D/g, '');
    if (digits.indexOf('380') === 0) digits = digits.slice(3);
    else if (digits.indexOf('80') === 0 && digits.length > 9) digits = digits.slice(2);
    else if (digits.indexOf('0') === 0) digits = digits.slice(1);
    digits = digits.slice(0, 9);
    var out = '+380';
    if (digits.length) out += ' (' + digits.slice(0, 2);
    if (digits.length >= 2) out += ')';
    if (digits.length > 2) out += ' ' + digits.slice(2, 5);
    if (digits.length > 5) out += '-' + digits.slice(5, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    return out;
  };
  var phoneOk = function (v) { return v.replace(/\D/g, '').length === 12; };
  d.addEventListener('input', function (e) {
    if (e.target.matches('input[type=tel]')) {
      var el = e.target;
      if (e.inputType && e.inputType.indexOf('delete') === 0 && el.value.replace(/\D/g, '').length <= 3) { el.value = ''; return; }
      el.value = formatPhone(el.value);
      var f = el.closest('.field');
      if (f && f.classList.contains('is-invalid') && phoneOk(el.value)) { f.classList.remove('is-invalid'); f.querySelector('.field__err').hidden = true; }
    }
  });
  d.addEventListener('focusin', function (e) { if (e.target.matches('input[type=tel]') && !e.target.value) e.target.value = '+380 ('; });
  d.addEventListener('focusout', function (e) { if (e.target.matches('input[type=tel]') && e.target.value.replace(/\D/g, '').length <= 3) e.target.value = ''; });

  /* ---------- UTM ---------- */
  try {
    var qs = new URLSearchParams(location.search), utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem('uai_utm', JSON.stringify(utm));
  } catch (e) {}

  /* ---------- lead forms ---------- */
  var resetForm = function (form) {
    if (!form) return;
    form.reset();
    var fields = form.querySelector('.form__fields'), ok = form.querySelector('.form__success');
    if (fields) fields.hidden = false; if (ok) ok.hidden = true;
    $$('.form__error', form).forEach(function (x) { x.remove(); });
    $$('.is-invalid', form).forEach(function (x) { x.classList.remove('is-invalid'); });
  };
  var demo = /github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) || location.protocol === 'file:';
  d.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.classList.contains('js-lead')) return;
    e.preventDefault();
    if (form.website && form.website.value) return; // honeypot
    var phone = form.querySelector('[name=phone]'), field = phone.closest('.field');
    if (!phoneOk(phone.value)) {
      field.classList.add('is-invalid'); field.querySelector('.field__err').hidden = false; phone.focus();
      return;
    }
    form.querySelector('[name=page]').value = location.href;
    var btn = form.querySelector('[type=submit]');
    btn.classList.add('is-loading'); btn.disabled = true;
    var fd = new FormData(form);
    try { var u = JSON.parse(sessionStorage.getItem('uai_utm') || '{}'); Object.keys(u).forEach(function (k) { fd.append(k, u[k]); }); } catch (er) {}
    var done = function () {
      btn.classList.remove('is-loading'); btn.disabled = false;
      form.querySelector('.form__fields').hidden = true;
      var ok = form.querySelector('.form__success'); ok.hidden = false;
      if (demo && !ok.querySelector('.demo-note')) {
        var p = d.createElement('p'); p.className = 'form__note demo-note';
        p.textContent = 'Демо-режим: на робочому хостингу заявка надходить менеджеру на пошту / в Telegram (api/lead.php).';
        ok.appendChild(p);
      }
      track('lead_submit', { topic: fd.get('topic'), car: fd.get('car') });
    };
    var fail = function () {
      btn.classList.remove('is-loading'); btn.disabled = false;
      if (!form.querySelector('.form__error')) {
        var div = d.createElement('div'); div.className = 'form__error'; div.setAttribute('role', 'alert');
        div.innerHTML = 'Не вдалося надіслати заявку. Будь ласка, зателефонуйте <a href="tel:+380960010016"><b>+38 096 001 00 16</b></a> або напишіть у <a href="https://t.me/UkrAvtoImportUA" target="_blank" rel="noopener"><b>Telegram</b></a>.';
        btn.parentNode.insertBefore(div, btn);
      }
      track('lead_error', { topic: fd.get('topic') });
    };
    if (demo) { setTimeout(done, 700); return; }
    fetch(form.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) { j && j.ok ? done() : fail(); })
      .catch(fail);
  });

  /* ---------- reveal on scroll ---------- */
  var reveals = $$('.reveal, .speed__card');
  if ('IntersectionObserver' in w && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('[role=tab]', wrap);
    var activate = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        var p = d.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      var p = d.getElementById(tab.getAttribute('aria-controls'));
      if (p) $$('.reveal', p).forEach(function (el) { el.classList.add('is-in'); });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); activate(n, true); }
      });
    });
  });

  /* ---------- gallery (car page) ---------- */
  var gal = $('[data-gallery]');
  if (gal) {
    var imgs = JSON.parse(gal.getAttribute('data-gallery') || '[]');
    var main = $('.gallery__main img', gal), counter = $('.gallery__counter', gal), thumbs = $$('.gallery__thumbs button', gal);
    var idx = 0;
    var show = function (i) {
      if (!imgs.length) return;
      idx = (i + imgs.length) % imgs.length;
      main.src = imgs[idx].l; main.alt = gal.getAttribute('data-alt') + ' — фото ' + (idx + 1);
      if (counter) counter.textContent = (idx + 1) + ' / ' + imgs.length;
      thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === idx ? 'true' : 'false'); });
      var th = thumbs[idx]; if (th && th.scrollIntoView && gal.dataset.ready) th.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      gal.dataset.ready = '1';
      // preload next
      var nx = new Image(); nx.src = imgs[(idx + 1) % imgs.length].l;
    };
    thumbs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
    var prev = $('.gallery__nav--prev', gal), next = $('.gallery__nav--next', gal);
    prev && prev.addEventListener('click', function () { show(idx - 1); });
    next && next.addEventListener('click', function () { show(idx + 1); });
    var sx = null;
    var mainWrap = $('.gallery__main', gal);
    mainWrap.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    mainWrap.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
    gal.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
    // lightbox
    var lb = $('#lightbox');
    if (lb) {
      var lbImg = $('.lightbox__img', lb), lbCount = $('.lightbox__count', lb);
      var lbShow = function () { lbImg.src = imgs[idx].l; lbImg.alt = main.alt; lbCount.textContent = (idx + 1) + ' / ' + imgs.length; };
      main.addEventListener('click', function () { lbShow(); lb.showModal(); lock(true); });
      $('[data-lb-prev]', lb).addEventListener('click', function () { show(idx - 1); lbShow(); });
      $('[data-lb-next]', lb).addEventListener('click', function () { show(idx + 1); lbShow(); });
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { show(idx + 1); lbShow(); } if (e.key === 'ArrowLeft') { show(idx - 1); lbShow(); } });
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-modal-close]')) lb.close(); });
      lb.addEventListener('close', function () { lock(false); });
    }
    show(0);
  }

  /* ---------- outbound/contacts tracking ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href*="t.me/"]');
    if (a) track(a.href.indexOf('tel:') === 0 ? 'click_phone' : 'click_telegram', { place: a.closest('header, footer, .actionbar, main') ? a.closest('header, footer, .actionbar, main').tagName.toLowerCase() : '' });
  });
})();
