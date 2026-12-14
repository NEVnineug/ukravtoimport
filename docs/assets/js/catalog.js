/* Каталог: клієнтська фільтрація, сортування, синхронізація з URL */
(function () {
  'use strict';
  var d = document, w = window, root = (w.UAI && w.UAI.root) || './';
  var app = d.getElementById('catalog-app');
  if (!app) return;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var form = $('#filters-form'), grid = $('#results-grid'), countEl = $('#results-count'), moreBtn = $('#results-more'),
    chips = $('#active-filters'), sortSel = $('#sort'), panel = $('#filters'), fcount = $$('.js-fcount');
  var PAGE = 24, shown = PAGE, DATA = [], preset = JSON.parse(app.getAttribute('data-preset') || '{}');

  var STATUS = { stock: 'В наявності', transit: 'В дорозі', order: 'Під замовлення', promo: 'Акція' };
  var ENGINE = { ev: 'Електро', hybrid: 'Гібрид', petrol: 'Бензин', diesel: 'Дизель' };
  var RANK = { stock: 0, promo: 1, transit: 2, order: 3 };
  var ic = function (n) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var num = function (n) { return Number(n).toLocaleString('uk-UA').replace(/\s/g, ' '); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function card(c) {
    var img = c.cover ? root + 'assets/cars/' + c.id + '.webp' : '';
    var specs = [];
    if (c.year) specs.push('<span>' + ic('calendar') + c.year + '</span>');
    if (c.engine) specs.push('<span>' + ic(c.engine === 'ev' ? 'zap' : c.engine === 'hybrid' ? 'leaf' : 'fuel') + ENGINE[c.engine] + '</span>');
    if (c.range) specs.push('<span>' + ic('gauge') + num(c.range) + ' км' + (c.engine === 'hybrid' ? ' на е-тязі' : '') + '</span>');
    if (c.cat === 'car') specs.push('<span>' + ic('road') + (c.cond === 'new' || !c.mileage ? 'Без пробігу' : num(c.mileage) + ' км') + '</span>');
    if (c.cat === 'charger') { if (c.power) specs.push('<span>' + ic('zap') + esc(c.power) + '</span>'); if (c.current) specs.push('<span>' + ic('plug') + esc(c.current) + '</span>'); }
    var media = img ? '<img src="' + img + '" alt="' + esc(c.name) + '" width="720" height="400" loading="lazy" decoding="async">'
      : '<div class="car__noimg"><img src="' + root + 'assets/img/icon-192.png" alt="" width="48" height="48">Фото надішлемо на запит</div>';
    return '<article class="car">' +
      '<div class="car__media">' + media + (c.status ? '<span class="status status--' + c.status + ' car__status">' + STATUS[c.status] + '</span>' : '') +
      (c.photos > 1 ? '<span class="car__photos">' + ic('images') + c.photos + '</span>' : '') + '</div>' +
      '<div class="car__body"><h2 class="car__title"><a href="' + root + 'listing/' + c.slug + '/">' + esc(c.name) + '</a></h2>' +
      '<div class="car__specs">' + specs.join('') + '</div>' +
      '<div class="car__foot"><div class="car__price' + (c.price ? '' : ' car__price--ask') + '">' + (c.price ? '<small>від</small>$' + num(c.price) : '<small>Ціна</small>за запитом') + '</div>' +
      '<button class="car__ask" type="button" data-lead="car" data-car="' + esc(c.name) + '" data-car-id="' + c.id + '" data-car-img="' + img + '">' + ic('chat') + 'Запит</button></div>' +
      '</div></article>';
  }
  var promoTile = function () {
    return '<div class="tile-cta"><div class="stack" style="--stack:10px"><span class="kicker" style="color:#9fd0f7">Під замовлення</span><h3 class="h3">Не знайшли потрібну комплектацію?</h3><p>Знайдемо авто на ринку Китаю під ваш бюджет: колір, батарея, привід, опції. Строк поставки за договором — до 105 днів.</p></div>' +
      '<button type="button" class="btn" data-lead="Підбір авто під замовлення (каталог)">Підібрати під замовлення' + ic('arrow-right') + '</button></div>';
  };

  /* ---------- state ---------- */
  var MULTI = ['status', 'engine', 'cond', 'body', 'drive'];
  var SINGLE = ['brand', 'model', 'pmin', 'pmax', 'rmin', 'ymin', 'cat', 'q'];
  function readState() {
    var p = new URLSearchParams(location.search), s = {};
    MULTI.forEach(function (k) { var v = p.get(k) || preset[k]; s[k] = v ? String(v).split(',').filter(Boolean) : []; });
    SINGLE.forEach(function (k) { s[k] = p.get(k) || preset[k] || ''; });
    s.sort = p.get('sort') || preset.sort || 'rec';
    if (!s.cat) s.cat = 'car';
    return s;
  }
  var state = readState();

  function writeUrl() {
    var p = new URLSearchParams();
    MULTI.forEach(function (k) { if (state[k].length && String(state[k]) !== String(preset[k] || '')) p.set(k, state[k].join(',')); });
    SINGLE.forEach(function (k) { if (state[k] && state[k] !== (preset[k] || (k === 'cat' ? 'car' : ''))) p.set(k, state[k]); });
    if (state.sort !== (preset.sort || 'rec')) p.set('sort', state.sort);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }

  function match(c, s, skip) {
    if (c.cat !== s.cat) return false;
    for (var i = 0; i < MULTI.length; i++) { var k = MULTI[i]; if (k !== skip && s[k].length && s[k].indexOf(c[k]) === -1) return false; }
    if (skip !== 'brand' && s.brand && c.brand !== s.brand) return false;
    if (skip !== 'model' && s.model && c.model !== s.model) return false;
    if (s.pmin && (!c.price || c.price < +s.pmin)) return false;
    if (s.pmax && (!c.price || c.price > +s.pmax)) return false;
    if (s.rmin && (!c.range || c.range < +s.rmin)) return false;
    if (s.ymin && (!c.year || c.year < +s.ymin)) return false;
    if (s.q) { var q = s.q.toLowerCase(); if ((c.name + ' ' + (c.brand || '') + ' ' + (c.model || '')).toLowerCase().indexOf(q) === -1) return false; }
    return true;
  }
  var SORTS = {
    rec: function (a, b) { return (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9) || (b.mod || '').localeCompare(a.mod || ''); },
    new: function (a, b) { return (b.mod || '').localeCompare(a.mod || ''); },
    pasc: function (a, b) { return (a.price || 1e9) - (b.price || 1e9); },
    pdesc: function (a, b) { return (b.price || 0) - (a.price || 0); },
    year: function (a, b) { return (b.year || 0) - (a.year || 0); },
    range: function (a, b) { return (b.range || 0) - (a.range || 0); },
  };

  /* ---------- form <-> state ---------- */
  function syncForm() {
    MULTI.forEach(function (k) { $$('input[name="' + k + '"]', form).forEach(function (i) { i.checked = state[k].indexOf(i.value) !== -1; }); });
    ['pmin', 'pmax', 'rmin', 'ymin', 'q'].forEach(function (k) { var el = form.elements[k]; if (el) el.value = state[k]; });
    var b = form.elements.brand; if (b) b.value = state.brand;
    fillModels();
    var m = form.elements.model; if (m) m.value = state.model;
    if (sortSel) sortSel.value = state.sort;
    $$('[data-status-tab]').forEach(function (t) {
      var v = t.getAttribute('data-status-tab');
      var on = v === '' ? !state.status.length : (state.status.length === 1 && state.status[0] === v);
      t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function fillModels() {
    var sel = form.elements.model; if (!sel) return;
    var models = {};
    DATA.forEach(function (c) { if (c.cat === state.cat && (!state.brand || c.brand === state.brand) && c.model) models[c.model] = (models[c.model] || 0) + 1; });
    var keys = Object.keys(models).sort(function (a, b) { return a.localeCompare(b, 'uk'); });
    sel.innerHTML = '<option value="">' + (state.brand ? 'Усі моделі' : 'Спершу оберіть марку') + '</option>' + keys.map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + ' (' + models[k] + ')</option>'; }).join('');
    sel.disabled = !state.brand;
    if (state.model && !models[state.model]) state.model = '';
  }
  function updateCounts() {
    MULTI.forEach(function (k) {
      $$('input[name="' + k + '"]', form).forEach(function (i) {
        var n = DATA.filter(function (c) { return c[k] === i.value && match(c, state, k); }).length;
        var cEl = i.parentNode.querySelector('.count'); if (cEl) cEl.textContent = n;
        i.parentNode.style.opacity = n || i.checked ? '' : '.45';
      });
    });
  }

  var LABELS = { status: STATUS, engine: ENGINE, cond: { new: 'Нові', used: 'З пробігом' } };
  function renderChips() {
    var out = [];
    MULTI.forEach(function (k) { var pre = preset[k] ? String(preset[k]).split(',') : []; state[k].forEach(function (v) { if (pre.indexOf(v) === -1) out.push(['m', k, v, (LABELS[k] && LABELS[k][v]) || v]); }); });
    if (state.brand && state.brand !== preset.brand) out.push(['s', 'brand', '', state.brand]);
    if (state.model) out.push(['s', 'model', '', state.model]);
    if (state.pmin) out.push(['s', 'pmin', '', 'від $' + num(state.pmin)]);
    if (state.pmax) out.push(['s', 'pmax', '', 'до $' + num(state.pmax)]);
    if (state.rmin) out.push(['s', 'rmin', '', 'запас ходу від ' + state.rmin + ' км']);
    if (state.ymin) out.push(['s', 'ymin', '', 'від ' + state.ymin + ' р.']);
    if (state.q) out.push(['s', 'q', '', '«' + state.q + '»']);
    chips.innerHTML = out.map(function (o) { return '<button type="button" data-k="' + o[1] + '" data-v="' + esc(o[2]) + '">' + esc(o[3]) + ic('x') + '</button>'; }).join('') +
      (out.length > 1 ? '<button type="button" class="clear" data-clear>Скинути все</button>' : '');
    chips.hidden = !out.length;
    fcount.forEach(function (el) { el.textContent = out.length ? '(' + out.length + ')' : ''; });
  }

  function render(resetPage) {
    if (resetPage) shown = PAGE;
    var list = DATA.filter(function (c) { return match(c, state); }).sort(SORTS[state.sort] || SORTS.rec);
    var n = list.length;
    countEl.innerHTML = 'Знайдено <b>' + n + '</b> ' + (state.cat === 'charger' ? 'позицій' : 'авто');
    $$('.js-apply-count').forEach(function (el) { el.textContent = n; });
    if (!n) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3 class="h3">За цими параметрами авто не знайдено</h3><p class="muted">Спробуйте змінити фільтри — або залиште заявку, і ми знайдемо таке авто в Китаї під замовлення.</p><div class="btn-row" style="justify-content:center"><button type="button" class="btn" data-lead="Підбір авто під замовлення (порожній пошук)">Підібрати під замовлення</button><button type="button" class="btn btn--outline" data-clear>Скинути фільтри</button></div></div>';
    } else {
      var html = list.slice(0, shown).map(card);
      if (state.cat === 'car' && html.length > 6) html.splice(6, 0, promoTile());
      grid.innerHTML = html.join('');
    }
    moreBtn.hidden = n <= shown;
    moreBtn.querySelector('span').textContent = 'Показати ще ' + Math.min(PAGE, n - shown);
    updateCounts(); renderChips(); syncForm(); writeUrl();
  }

  /* ---------- events ---------- */
  form.addEventListener('change', function (e) {
    var t = e.target, k = t.name;
    if (MULTI.indexOf(k) !== -1) state[k] = $$('input[name="' + k + '"]:checked', form).map(function (i) { return i.value; });
    else if (k === 'brand') { state.brand = t.value; state.model = ''; }
    else if (SINGLE.indexOf(k) !== -1) state[k] = t.value.trim();
    render(true);
  });
  var qT;
  form.addEventListener('input', function (e) { if (e.target.name === 'q') { clearTimeout(qT); qT = setTimeout(function () { state.q = e.target.value.trim(); render(true); }, 250); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); closePanel(); });
  sortSel && sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(true); });
  moreBtn.addEventListener('click', function () { shown += PAGE; render(false); });
  $$('[data-status-tab]').forEach(function (t) {
    t.addEventListener('click', function (e) { e.preventDefault(); var v = t.getAttribute('data-status-tab'); state.status = v ? [v] : []; render(true); });
  });
  d.addEventListener('click', function (e) {
    var chip = e.target.closest('#active-filters button[data-k]');
    if (chip) { var k = chip.getAttribute('data-k'), v = chip.getAttribute('data-v'); if (MULTI.indexOf(k) !== -1) state[k] = state[k].filter(function (x) { return x !== v; }); else { state[k] = ''; if (k === 'brand') state.model = ''; } render(true); }
    if (e.target.closest('[data-clear]')) { MULTI.forEach(function (k) { state[k] = preset[k] ? String(preset[k]).split(',') : []; }); SINGLE.forEach(function (k) { if (k !== 'cat') state[k] = preset[k] || ''; }); render(true); }
  });
  // mobile panel
  var openPanel = function () { panel.classList.add('is-open'); d.documentElement.style.overflow = 'hidden'; };
  var closePanel = function () { panel.classList.remove('is-open'); d.documentElement.style.overflow = ''; };
  $$('[data-filters-open]').forEach(function (b) { b.addEventListener('click', openPanel); });
  $$('[data-filters-close]').forEach(function (b) { b.addEventListener('click', closePanel); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  /* ---------- load ---------- */
  fetch(app.getAttribute('data-src')).then(function (r) { return r.json(); }).then(function (json) {
    DATA = json;
    app.classList.add('is-ready');
    syncForm();
    render(true);
  }).catch(function () { /* залишаємо серверну розмітку */ });
})();
