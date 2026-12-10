/* ==========================================================================
   Блог Webtronics — логика главной страницы
   ========================================================================== */
(function () {
  'use strict';

  var B = window.BLOG, I = window.ICONS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('wt_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('wt_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem('wt_' + k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem('wt_' + k, v); } catch (e) {} }
  };
  var DAY = 864e5;
  var NOW = Date.now();

  /* ---------- Аналитика: события в dataLayer и Метрику ---------- */
  function track(name, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, params || {}));
    if (typeof window.ym === 'function' && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', name, params);
  }

  /* ---------- Типограф: предлоги и союзы не висят в конце строки ---------- */
  var SHORT = /(^|[\s(«"„—–-])((?:в|во|с|со|к|ко|у|о|об|обо|на|по|за|из|от|до|для|без|под|при|про|над|и|а|но|не|ни|или|да|что|как|же|ли|бы|из-за|это|мы|вы|я|он|ее|её|их|его|всё|все)[^\S ])/gi; // после слова — только обычный пробел, иначе цепочка «как по» не склеивается
  function nb(str) {
    if (!str) return str;
    var prev;
    do { prev = str; str = str.replace(SHORT, function (m, a, b) { return a + b.replace(/\s$/, ' '); }); } while (str !== prev);
    str = str.replace(/(\d)([–-])(\d)/g, '$1$2⁠$3'); // «2–3» не разрывается
    str = str.replace(/(^|[\s(«"])([0-9A-Za-zА-Яа-яЁё]{1,3})-(?=[0-9A-Za-zА-Яа-яЁё])/g, '$1$2-⁠'); // «ИИ-ответ», «топ-3» не рвутся на дефисе
    return str.replace(/\s([—–])\s/g, ' $1 ').replace(/(\d)\s(?=\S)/g, '$1 ');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // короткие слова через дефис («веб-ресурс», «1С-Битрикс») не разрываются переносом
  function t(s) { return esc(nb(s)).replace(/(^|[\s («])([0-9A-Za-zА-Яа-яЁё]{1,3}-[0-9A-Za-zА-Яа-яЁё]+)/g, '$1<span class="nw">$2</span>'); }

  /* ---------- Форматирование ---------- */
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function fmtDate(iso) { var d = new Date(iso + 'T12:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== new Date(NOW).getFullYear() ? ' ' + d.getFullYear() : ''); } // год — только если не текущий
  function fmtViews(n) { return n >= 1000 ? (Math.round(n / 100) / 10).toString().replace('.', ',') + ' тыс.' : String(n); }
  function plural(n, f) { var a = n % 100, b = n % 10; return f[(a > 4 && a < 20) ? 2 : b === 1 ? 0 : (b > 1 && b < 5) ? 1 : 2]; }
  function isNew(p) { return NOW - new Date(p.date + 'T12:00:00').getTime() < 8 * DAY; }
  function byId(id) { for (var i = 0; i < B.posts.length; i++) if (B.posts[i].id === id) return B.posts[i]; }
  function catName(c) { return B.cats[c] ? B.cats[c].name : ''; }
  // ссылка на статью: свёрстанная страница макета (page), иначе статья на webtronics.ru
  function href(p) { return p.page || p.url; }
  function svgIcon(name, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || '') + '</svg>'; }

  /* ---------- Обложки: единый фирменный стиль вместо стоковых фото ---------- */
  function cover(p) {
    // у каждой статьи своё расположение цветовых пятен, чтобы обложки не повторялись
    var h = 0, s = String(p.id);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var pos = '--x1:' + (5 + h % 30) + '%;--y1:' + (60 + (h >> 3) % 35) + '%;--x2:' + (65 + (h >> 6) % 30) + '%;--y2:' + (5 + (h >> 9) % 35) + '%;--x3:' + (30 + (h >> 12) % 40) + '%';
    return '<span class="cover' + (p.img ? ' cover--img' : '') + '" data-cat="' + p.cat + '" style="' + pos + '" aria-hidden="true">' +
      (p.img ? '<img class="cover__img" src="' + p.img + '" alt="" loading="' + (p.featured ? 'eager' : 'lazy') + '" decoding="async">' : '') +
      '<span class="cover__tag">' + esc(catName(p.cat)) + '</span>' +
    '</span>';
  }

  function meta(p, withAuthor) {
    var a = B.authors[p.author];
    return '<div class="meta">' +
      (withAuthor && a ? '<span class="author">' + avatar(a, 26) + esc(a.name) + '</span>' : '') +
      '<span><svg width="15" height="15"><use href="#i-clock"/></svg>' + p.read + ' мин</span>' +
      '<span><svg width="15" height="15"><use href="#i-eye"/></svg>' + fmtViews(p.views) + '</span>' +
    '</div>';
  }
  function avatar(a, s) {
    return a.photo ? '<img src="' + a.photo + '" alt="" width="' + s + '" height="' + s + '" loading="lazy">'
      : '<img alt="" width="' + s + '" height="' + s + '" src="data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g"><stop offset="0" stop-color="#9b22f2"/><stop offset="1" stop-color="#e112e4"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/><text x="20" y="25" font-family="Arial" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">' + initials(a.name) + '</text></svg>') + '">';
  }
  function initials(n) {
    if (/^Отдел/.test(n)) return 'SEO';
    var w = String(n).replace(/^Компания\s+/, '').split(/\s+/);
    return (w[0].charAt(0) + (w[1] ? w[1].charAt(0) : '')).toUpperCase();
  }
  function saveBtn(p) {
    var on = saved().indexOf(p.id) > -1;
    return '<button class="save' + (on ? ' is-on' : '') + '" type="button" data-save="' + p.id + '" aria-label="' + (on ? 'Убрать из закладок' : 'В закладки') + '"><svg width="16" height="16"><use href="#i-bookmark' + (on ? '-f' : '') + '"/></svg></button>';
  }

  function card(p, cls) {
    return '<article class="card ' + (cls || '') + '">' +
      cover(p) + saveBtn(p) +
      '<div class="card__body">' +
        '<span class="card__cat"><span class="card__date">' + fmtDate(p.date) + '</span>' + (isNew(p) ? '<span class="new-dot">Новое</span>' : '') + '</span>' +
        '<h3 class="card__title"><a href="' + href(p) + '" data-read="' + p.id + '">' + t(p.title) + '</a></h3>' +
        '<p class="card__ex">' + t(p.ex) + '</p>' +
        meta(p, true) +
      '</div></article>';
  }

  /* ---------- Хиро ---------- */
  function renderHero() {
    var f = B.posts.filter(function (p) { return p.featured; })[0] || B.posts[0];
    $('#featured').innerHTML =
      '<a class="feature" href="' + href(f) + '" data-read="' + f.id + '" data-track="hero_feature">' +
        '<span class="feature__badge">★ Статья месяца</span>' + cover(f) +
        '<div class="feature__body"><div class="feature__title">' + t(f.title) + '</div>' +
        '<div class="feature__meta"><span>' + esc(catName(f.cat)) + '</span><span><svg width="15" height="15"><use href="#i-clock"/></svg>' + f.read + ' мин чтения</span><span>Обновлено ' + fmtDate(f.updated || f.date) + '</span></div></div>' +
      '</a>';
    var s = B.stats;
    $('#heroStats').innerHTML =
      '<div><b>' + s.articles + '</b><span>статей</span></div>' +
      '<div><b>' + s.readers + '</b><span>читателей в&nbsp;месяц</span></div>' +
      '<div><b>' + s.years + ' лет</b><span>в&nbsp;SEO</span></div>';
    $('#hints').innerHTML = B.searchHints.map(function (h) { return '<button type="button" data-hint="' + esc(h) + '">' + esc(h) + '</button>'; }).join('');
  }

  /* ---------- Главное + популярное ---------- */
  function renderTop() {
    var list = B.posts.filter(function (p) { return !p.featured; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var big = list[0], duo = list.slice(1, 3);
    state.topIds = [big.id, duo[0].id, duo[1].id].concat(B.posts.filter(function (p) { return p.featured; }).map(function (p) { return p.id; }));
    $('#topMain').innerHTML =
      '<article class="big-card card" data-reveal>' + cover(big) + saveBtn(big) +
        '<div class="card__body"><span class="card__cat"><span class="card__date">' + fmtDate(big.date) + '</span>' + (isNew(big) ? '<span class="new-dot">Новое</span>' : '') + '</span>' +
        '<h3 class="card__title"><a href="' + href(big) + '" data-read="' + big.id + '">' + t(big.title) + '</a></h3>' +
        '<p class="card__ex">' + t(big.ex) + '</p>' + meta(big, true) + '</div></article>' +
      '<div class="duo">' + duo.map(function (p) { return card(p).replace('<article class="card ', '<article data-reveal class="card '); }).join('') + '</div>';
    renderRank('month');
  }
  function renderRank(mode) {
    var src = B.posts.slice();
    // «за месяц» считаем от самой свежей статьи, чтобы демо-список не пустел со временем
    var last = Math.max.apply(null, src.map(function (p) { return new Date(p.date).getTime(); }));
    var byViews = function (a, b) { return b.views - a.views; };
    if (mode === 'month') {
      var fresh = src.filter(function (p) { return last - new Date(p.date).getTime() < 45 * DAY; }).sort(byViews);
      // свежих меньше семи — добираем самыми читаемыми за всё время, чтобы блок не пустел
      src = fresh.concat(src.filter(function (p) { return fresh.indexOf(p) < 0; }).sort(byViews));
    } else src.sort(byViews);
    $('#rank').innerHTML = src.slice(0, 7).map(function (p) {
      return '<li><a href="' + href(p) + '" data-read="' + p.id + '"><b>' + t(p.title) + '</b><small><span>' + esc(catName(p.cat)) + '</span><span>' + fmtViews(p.views) + ' просмотров</span></small></a></li>';
    }).join('');
  }

  /* ---------- Маршруты чтения с прогрессом ---------- */
  function readList() { return store.get('read', []); }
  function renderRoutes() {
    var read = readList();
    $('#routesList').innerHTML = B.routes.map(function (r, i) {
      var done = r.ids.filter(function (id) { return read.indexOf(id) > -1; }).length;
      var pct = Math.round(done / r.ids.length * 100);
      var next = r.ids.filter(function (id) { return read.indexOf(id) === -1; })[0] || r.ids[0];
      return '<article class="route" data-reveal>' +
        '<span class="route__ico">' + svgIcon(r.icon, 26) + '</span>' +
        '<span class="route__who">' + t(r.who) + '</span>' +
        '<h3>' + t(r.title) + '</h3>' +
        '<ol>' + r.ids.map(function (id) { var p = byId(id); return '<li' + (read.indexOf(id) > -1 ? ' style="text-decoration:line-through;opacity:.6"' : '') + '><span>' + t(shortTitle(p.title)) + '</span></li>'; }).join('') + '</ol>' +
        '<div class="route__bar" title="Прочитано ' + done + ' из ' + r.ids.length + '"><i style="--p:' + pct + '%"></i></div>' +
        '<div class="route__foot"><span>' + r.ids.length + ' статьи · ' + r.time + ' мин</span>' +
        '<a class="link-more" href="' + href(byId(next)) + '" data-read="' + next + '" data-track="route_' + (i + 1) + '"><span>' + (done ? 'Продолжить' : 'Начать') + '</span><svg width="16" height="16"><use href="#i-arrow"/></svg></a></div>' +
      '</article>';
    }).join('');
  }
  function shortTitle(s) { return s.split(':')[0]; }

  /* ---------- Рубрики и лента ---------- */
  var state = { cat: 'all', sort: 'new', q: '', shown: 0, page: 6 };
  function renderChips() {
    var counts = {};
    B.posts.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var html = '<button class="chip is-active" type="button" role="tab" data-cat="all">Все статьи <sup>' + B.posts.length + '</sup></button>';
    Object.keys(B.cats).forEach(function (k) { html += '<button class="chip" type="button" role="tab" data-cat="' + k + '">' + esc(B.cats[k].name) + ' <sup>' + (counts[k] || 0) + '</sup></button>'; });
    $('#chips').innerHTML = html;
    var ch = $('#chips'), chEnd = function () { ch.classList.toggle('is-end', ch.scrollLeft + ch.clientWidth >= ch.scrollWidth - 4); };
    chEnd(); ch.addEventListener('scroll', chEnd, { passive: true }); window.addEventListener('resize', chEnd);
  }
  function filtered() {
    var q = state.q.toLowerCase();
    var hideTop = state.cat === 'all' && !q && state.sort === 'new' && !state.full;
    var list = B.posts.filter(function (p) {
      if (hideTop && (state.topIds || []).indexOf(p.id) > -1) return false;
      return (state.cat === 'all' || p.cat === state.cat) && (!q || (p.title + ' ' + p.ex + ' ' + catName(p.cat)).toLowerCase().indexOf(q) > -1);
    });
    list.sort(function (a, b) {
      if (state.sort === 'pop') return b.views - a.views;
      if (state.sort === 'short') return a.read - b.read;
      return b.date.localeCompare(a.date);
    });
    return list;
  }
  function promoCard() {
    return '<article class="card card--promo"><span class="card--promo__deco"></span><div><span class="card__cat" style="color:rgba(255,255,255,.85)">Калькулятор</span>' +
      '<h3>' + t('Сколько стоит продвижение вашего сайта?') + '</h3><p>' + t('4 вопроса — и вы получите расчёт бюджета и план работ. Это бесплатно.') + '</p><ul class="promo-steps"><li><i></i>Тип сайта</li><li><i></i>Регион продвижения</li><li><i></i>Цель и&nbsp;сроки</li></ul></div>' +
      '<button class="btn btn--block" type="button" data-open="quiz" data-track="feed_calc">Рассчитать за 1 минуту</button></article>';
  }
  function magnetBlock() {
    return '<div class="wide magnet">' +
      '<div class="doc"><div class="doc__page doc__page--back"></div><div class="doc__page"><div class="doc__brand"><svg width="12" height="14"><use href="#logo"/></svg>WEBTRONICS</div><div class="doc__title"><span>47</span>пунктов SEO-аудита</div><div class="doc__rows"><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="doc__pdf">PDF</div></div>' +
      '<div><h3>' + t('Бесплатный чек-лист: SEO-аудит сайта за 1 час') + '</h3>' +
        '<p>' + t('Тот же список, по которому наши специалисты проверяют сайты клиентов. Пройдите его сами и найдите, где теряется трафик.') + '</p>' +
        '<ul class="magnet__list"><li><span class="tick"><svg width="12" height="12"><use href="#i-tick"/></svg></span>47 пунктов</li><li><span class="tick"><svg width="12" height="12"><use href="#i-tick"/></svg></span>' + t('Ссылки на бесплатные сервисы') + '</li><li><span class="tick"><svg width="12" height="12"><use href="#i-tick"/></svg></span>' + t('Версия 2026 года') + '</li></ul>' +
        '<form class="magnet__form" data-form="magnet_inline" novalidate><label class="field"><span class="field__label">E-mail для отправки *</span><input type="email" name="email" required></label><button class="btn btn--grad" type="submit">Получить чек-лист</button></form>' +
        '<div class="success" style="padding-top:8px"><h3 style="font-size:22px">' + t('Отправили! Проверьте почту 📬') + '</h3></div>' +
        '<div class="magnet__alt">' + t('или') + ' <a href="#" data-track="magnet_tg_inline"><svg width="18" height="18" style="background:#2aa3e0;border-radius:50%;padding:3px"><use href="#i-tg"/></svg>' + t('забрать в Telegram-боте') + '</a></div>' +
      '</div></div>';
  }
  // В сетке из 2 колонок последняя карточка без пары растягивается на всю ширину (горизонтальная)
  function spanOrphan(grid) {
    $$('.card--span', grid).forEach(function (c) { c.classList.remove('card--span'); });
    if (getComputedStyle(grid).gridTemplateColumns.split(' ').length !== 2) return;
    var kids = [].slice.call(grid.children), mag = $('.magnet', grid), start = mag ? kids.indexOf(mag) + 1 : 0;
    var tail = kids.slice(start), last = tail[tail.length - 1];
    if (tail.length % 2 && last && last.classList.contains('card') && !last.classList.contains('card--promo')) last.classList.add('card--span');
  }
  function renderFeed(append) {
    var list = filtered(), grid = $('#grid');
    var isDefault = state.cat === 'all' && !state.q;
    if (!append) { state.shown = 0; grid.innerHTML = ''; }
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><p style="font-size:20px;color:var(--ink);font-weight:600">' + t('Ничего не нашли') + '</p><p style="margin-top:8px">' + t('Попробуйте другой запрос или задайте вопрос эксперту — ответим в блоге.') + '</p><a class="btn btn--outline btn--sm" style="margin-top:20px" href="#qa">' + t('Задать вопрос') + '</a></div>';
      $('#feedMore').style.display = 'none';
      return;
    }
    var from = state.shown, to = Math.min(list.length, from + (append ? state.page : 8)), html = '';
    for (var i = from; i < to; i++) {
      if (isDefault && i === 4) html += promoCard();
      html += card(list[i], append ? 'is-enter' : '');
    }
    if (!append && list.length > 4) html += magnetBlock();
    grid.insertAdjacentHTML('beforeend', html);
    state.shown = to;
    $('#feedMore').style.display = '';
    $('#feedCount').textContent = 'Показано ' + state.shown + ' из ' + list.length + ' ' + plural(list.length, ['статьи', 'статей', 'статей']);
    $('#feedProgress').style.width = Math.round(state.shown / list.length * 100) + '%';
    $('#loadMore').style.display = state.shown >= list.length ? 'none' : '';
    // порядок: лид-магнит всегда после второго ряда
    var mag = $('.magnet', grid);
    if (mag) { var cards = $$('.card', grid); var anchor = cards[Math.min(cards.length, isDefault ? 6 : 6) - 1]; if (anchor && anchor.nextSibling !== mag) anchor.after(mag); }
    $('#feedTitle').textContent = state.q ? 'Поиск: «' + state.q + '»' : (state.cat === 'all' ? (state.sort === 'new' ? 'Свежие статьи' : 'Все статьи') : catName(state.cat));
    spanOrphan(grid);
    bindForms(grid);
  }
  function setCat(cat, scroll) {
    state.cat = cat; state.q = ''; $('#q').value = '';
    $$('.chip').forEach(function (c) { c.classList.toggle('is-active', c.dataset.cat === cat); c.setAttribute('aria-selected', c.dataset.cat === cat); });
    renderFeed(false);
    if (scroll) scrollToEl('#feed');
    track('blog_category', { category: cat });
  }
  function scrollToEl(sel) {
    var el = $(sel); if (!el) return;
    var off = $('#header').offsetHeight + ($('#rubrics') ? $('#rubrics').offsetHeight : 0) - 1;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'smooth' });
  }

  /* ---------- Поиск с подсказками ---------- */
  function initSearch() {
    var input = $('#q'), drop = $('#searchDrop');
    // на телефоне длинный плейсхолдер обрезается — подставляем короткий
    var phFull = input.placeholder, mq = window.matchMedia('(max-width: 760px)');
    var setPh = function () { input.placeholder = mq.matches ? (input.dataset.phM || phFull) : phFull; };
    setPh(); if (mq.addEventListener) mq.addEventListener('change', setPh);
    function show() {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { drop.classList.remove('is-open'); return; }
      var res = B.posts.filter(function (p) { return (p.title + ' ' + p.ex).toLowerCase().indexOf(q) > -1; }).slice(0, 5);
      drop.innerHTML = res.length ? res.map(function (p) { return '<a href="' + href(p) + '" data-read="' + p.id + '"><span>' + t(p.title) + '</span><small>' + esc(catName(p.cat)) + '</small></a>'; }).join('')
        : '<div class="search__empty">' + t('Ничего не нашли. Задайте вопрос эксперту — разберём в статье.') + '</div>';
      drop.classList.add('is-open');
    }
    input.addEventListener('input', show);
    input.addEventListener('focus', show);
    document.addEventListener('click', function (e) { if (!e.target.closest('#search')) drop.classList.remove('is-open'); });
    $('#search').addEventListener('submit', function (e) {
      e.preventDefault();
      state.q = input.value.trim(); state.cat = 'all';
      $$('.chip').forEach(function (c) { c.classList.toggle('is-active', c.dataset.cat === 'all'); });
      drop.classList.remove('is-open');
      renderFeed(false); scrollToEl('#feed');
      track('blog_search', { query: state.q });
    });
    $('#hints').addEventListener('click', function (e) {
      var b = e.target.closest('[data-hint]'); if (!b) return;
      input.value = b.dataset.hint; input.focus(); show();
    });
  }

  /* ---------- Ответы читателям ---------- */
  function renderQA() {
    $('#acc').innerHTML = B.qa.map(function (x, i) {
      var a = B.authors[x.author];
      return '<div class="acc__item" data-reveal>' +
        '<button class="acc__q" type="button" aria-expanded="false"><span><span class="who">' + t(x.who) + '</span>' + t(x.q) + '</span><span class="plus"><svg width="16" height="16"><use href="#i-plus"/></svg></span></button>' +
        '<div class="acc__a"><div><p>' + t(x.a) + '</p><div class="acc__by"><span class="author">' + avatar(a, 32) + 'Отвечает ' + esc(a.name) + '</span><a class="link-more" href="' + x.url + '"><span>Читать ответ полностью</span><svg width="16" height="16"><use href="#i-arrow"/></svg></a></div></div></div>' +
      '</div>';
    }).join('');
    $('#acc').addEventListener('click', function (e) {
      var q = e.target.closest('.acc__q'); if (!q) return;
      var it = q.parentNode, open = !it.classList.contains('is-open');
      // открыт только один пункт: остальные сворачиваем
      $$('.acc__item.is-open', this).forEach(function (o) { o.classList.remove('is-open'); $('.acc__q', o).setAttribute('aria-expanded', 'false'); });
      it.classList.toggle('is-open', open); q.setAttribute('aria-expanded', open);
    });
  }

  /* ---------- Эксперты ---------- */
  function renderExperts() {
    $('#expertsList').innerHTML = Object.keys(B.authors).filter(function (k) { return B.authors[k].blog; }).map(function (k) {
      var a = B.authors[k];
      var posts = B.posts.filter(function (p) { return p.author === k; });
      var views = posts.reduce(function (s, p) { return s + p.views; }, 0);
      return '<div class="person" data-reveal>' +
        '<div class="person__ph">' + (a.photo ? '<img src="' + a.photo + '" alt="' + esc(a.name) + '" loading="lazy">' : '<span class="ini">' + initials(a.name) + '</span>') + '</div>' +
        '<b>' + esc(a.name) + '</b><span>' + t(a.role) + '</span>' +
        '<div class="person__stats"><div><b>' + posts.length + '</b>' + plural(posts.length, ['статья', 'статьи', 'статей']) + '</div><div><b>' + fmtViews(views).replace(' тыс.', 'K') + '</b>просмотров</div></div>' +
        '<button class="btn btn--grad btn--sm btn--block" type="button" data-author="' + k + '">Статьи автора</button>' +
      '</div>';
    }).join('');
  }

  /* ---------- Закладки и прочитанное ---------- */
  function saved() { return store.get('saved', []); }
  function toggleSave(id, btn) {
    var s = saved(), i = s.indexOf(id);
    if (i > -1) s.splice(i, 1); else s.push(id);
    store.set('saved', s);
    $$('[data-save="' + id + '"]').forEach(function (b) {
      var on = s.indexOf(id) > -1;
      b.classList.toggle('is-on', on);
      b.innerHTML = '<svg width="16" height="16"><use href="#i-bookmark' + (on ? '-f' : '') + '"/></svg>';
    });
    toast(i > -1 ? 'Убрали из закладок' : 'Сохранили в закладки. Они хранятся в этом браузере');
    track('blog_bookmark', { id: id });
  }
  function markRead(id) { var r = readList(); if (r.indexOf(id) === -1) { r.push(id); store.set('read', r); } }

  var toastTimer;
  function toast(msg) { var el = $('#toast'); el.textContent = nb(msg); el.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2600); }

  /* ---------- Модальные окна ---------- */
  var lastFocus;
  function openModal(name, source) {
    var m = $('#m-' + name); if (!m) return;
    closeModals();
    lastFocus = document.activeElement;
    m.classList.add('is-open'); document.body.style.overflow = 'hidden';
    var f = $('input:not([type=hidden]):not([type=radio]), button', m.querySelector('form') || m);
    setTimeout(function () { (f || m).focus && (f || m).focus({ preventScroll: true }); }, 50);
    track('popup_open', { popup: name, source: source || 'click' });
  }
  function closeModals() {
    $$('.modal.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function anyModalOpen() { return !!$('.modal.is-open') || $('#mnav').classList.contains('is-open'); }

  /* ---------- Формы ---------- */
  function phoneMask(inp) {
    inp.addEventListener('input', function () {
      var d = inp.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var r = '+7';
      if (d.length > 1) r += ' (' + d.slice(1, 4);
      if (d.length >= 4) r += ') ' + d.slice(4, 7);
      if (d.length >= 7) r += '-' + d.slice(7, 9);
      if (d.length >= 9) r += '-' + d.slice(9, 11);
      inp.value = r;
    });
  }
  function valid(inp) {
    var v = inp.value.trim();
    if (inp.type === 'tel') return v.replace(/\D/g, '').length === 11;
    if (inp.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (inp.name === 'site') return /\.[a-zа-я]{2,}/i.test(v);
    return !inp.required || v.length > 1;
  }
  function bindForms(root) {
    $$('form[data-form]', root).forEach(function (f) {
      if (f.dataset.bound) return; f.dataset.bound = 1;
      $$('input[type=tel]', f).forEach(phoneMask);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        $$('input, textarea', f).forEach(function (inp) {
          var good = valid(inp);
          inp.closest('.field') && inp.closest('.field').classList.toggle('is-error', !good);
          if (!good && ok) { inp.focus(); ok = false; }
        });
        if (!ok) return;
        // TODO: отправка в CRM / Bitrix24 / amoCRM. Сейчас только событие аналитики.
        track('lead', { form: f.dataset.form });
        store.set('lead', NOW);
        var box = f.closest('.modal__box, .modal__content, .audit__card, .ask, .sub__col, .magnet > div, .quiz__step') || f.parentNode;
        box.classList.add('is-done');
      });
      $$('input, textarea', f).forEach(function (inp) { inp.addEventListener('input', function () { inp.closest('.field') && inp.closest('.field').classList.remove('is-error'); }); });
    });
  }

  /* ---------- Квиз-калькулятор ---------- */
  function initQuiz() {
    var step = 1, total = 4, q = $('#quiz');
    var next = $('#quizNext'), back = $('#quizBack');
    function go(n) {
      step = n;
      $$('.quiz__step', q).forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
      var pct = Math.round((Math.min(n, total + 1) - 1) / total * 100);
      $('#quizBar').style.width = pct + '%'; $('#quizPct').textContent = pct + '%';
      $('#quizStep').innerHTML = n > total ? 'Расчёт готов' : 'Вопрос ' + n + ' из&nbsp;' + total;
      $('#quizNav').style.display = n > total ? 'none' : '';
      back.style.visibility = n > 1 ? 'visible' : 'hidden';
      next.disabled = !$('.quiz__step.is-active input:checked', q);
      if (n > total) calc();
    }
    function calc() {
      var goal = ($('input[name=goal]:checked', q) || {}).value || 'base';
      var base = { base: 60000, optimum: 90000, turbo: 120000 }[goal];
      var k = parseFloat(($('input[name=type]:checked', q) || {}).value || 1) * parseFloat(($('input[name=geo]:checked', q) || {}).value || 1);
      var price = Math.round(base * k / 5000) * 5000;
      $('#quizPrice').textContent = 'от ' + price.toLocaleString('ru-RU') + ' ₽/мес';
      $('#quizPlan').textContent = 'Тариф ' + goal.charAt(0).toUpperCase() + goal.slice(1) + ' · точная цена — после аудита сайта';
      track('quiz_complete', { goal: goal });
    }
    q.addEventListener('change', function () { next.disabled = false; setTimeout(function () { if (step <= total) go(step + 1); }, 250); });
    next.addEventListener('click', function () { go(step + 1); });
    back.addEventListener('click', function () { if (step > 1) go(step - 1); });
    go(1);
  }

  /* ---------- Маркетинговые механики: правила показа ----------
     - не больше одного автоматического окна за визит;
     - ничего автоматического первые 20 секунд;
     - кто оставил заявку — больше не видит автоматических окон;
     - закрытое окно не показывается 3 дня.                       */
  var started = NOW;
  function canAuto(key, anyTime) {
    if (session.get('auto_shown')) return false;
    if (!anyTime && Date.now() - started < 20000) return false;
    if (store.get('lead', 0)) return false;
    if (anyModalOpen()) return false;
    var until = store.get('snooze_' + key, 0);
    return Date.now() > until;
  }
  function snooze(key, days) { store.set('snooze_' + key, Date.now() + days * DAY); }

  function initMarketing() {
    // Промо-полоса
    var promo = $('#promo');
    if (store.get('promo_closed', 0) > Date.now()) promo.classList.add('is-hidden');
    $('[data-close-promo]').addEventListener('click', function () { promo.classList.add('is-hidden'); store.set('promo_closed', Date.now() + 7 * DAY); track('promo_close'); });

    // Cookie
    var cookie = $('#cookie');
    if (!store.get('cookie_ok', false)) setTimeout(function () { cookie.classList.add('is-visible'); }, 1200);
    $('[data-cookie-ok]').addEventListener('click', function () { store.set('cookie_ok', true); cookie.classList.remove('is-visible'); });

    // Кнопка «подарок» появляется после хиро
    var fab = $('#giftFab'), hero = $('.hero') || $('.ahero');
    // Выезжающая консультация: после 55% страницы или 60 секунд чтения
    var slide = $('#slidein');
    function showSlide(src) {
      if (!canAuto('slidein')) return;
      session.set('auto_shown', '1');
      slide.classList.add('is-visible');
      track('popup_open', { popup: 'slidein', source: src });
    }
    $('[data-close-slidein]').addEventListener('click', function () { slide.classList.remove('is-visible'); snooze('slidein', 3); });

    // Статья: акция для читателей. Заменяет выезжающую консультацию (одно авто-окно за визит).
    // Показ: читатель дошёл до середины текста статьи (без ограничения по времени на странице).
    // Срок акции личный: 48 часов с первого показа, хранится в браузере.
    var offer = $('#m-offer'), offerMid = $('#prose'), offerTick = null;
    function offerTimer() {
      var el = $('#offerLeft'); if (!el) return;
      var d = store.get('offer_deadline', 0);
      if (!d || d < Date.now()) { d = Date.now() + 48 * 3600 * 1000; store.set('offer_deadline', d); }
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      var tick = function () {
        var s = Math.max(0, Math.floor((d - Date.now()) / 1000));
        el.textContent = p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
        if (!offer.classList.contains('is-open')) clearInterval(offerTick);
      };
      clearInterval(offerTick); tick(); offerTick = setInterval(tick, 1000);
    }
    function showOffer(src) {
      if (!canAuto('offer', true)) return;
      session.set('auto_shown', '1'); snooze('offer', 3);
      openModal('offer', src); offerTimer();
    }
    // Проверка/показ без условий: article.html#offer
    if (offer && location.hash === '#offer') setTimeout(function () { openModal('offer', 'hash'); offerTimer(); }, 400);
    if (!offer) setTimeout(function () { showSlide('timer'); }, 60000);

    // Кнопка «наверх»: появляется после первого экрана, прячется под окном консультации
    var toTop = document.createElement('button');
    toTop.className = 'to-top'; toTop.type = 'button'; toTop.setAttribute('aria-label', 'Наверх');
    toTop.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); track('cta_click', { cta: 'to_top' }); });
    document.body.appendChild(toTop);

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.pageYOffset;
        var fb = document.querySelector(".footer__bottom"), atFoot = fb && fb.getBoundingClientRect().top < innerHeight - 16;
        $('#header').classList.toggle('is-scrolled', y > 10);
        fab.classList.toggle('is-visible', y > hero.offsetHeight * .8 && !slide.classList.contains('is-visible') && !atFoot);
        toTop.classList.toggle('is-visible', y > innerHeight && !slide.classList.contains('is-visible') && !atFoot);
        var depth = (y + innerHeight) / document.documentElement.scrollHeight;
        if (offer) { if (offerMid) { var pr = offerMid.getBoundingClientRect(); if (pr.top + pr.height / 2 < innerHeight * .5) showOffer('read_half'); } }
        else if (depth > .55) showSlide('scroll');
      });
    }, { passive: true });

    // Exit-intent на компьютере: курсор ушёл к вкладкам — предлагаем подарок
    document.addEventListener('mouseout', function (e) {
      if (e.relatedTarget || e.clientY > 0) return;
      if (!canAuto('exit')) return;
      session.set('auto_shown', '1'); snooze('exit', 3);
      $('#magnetBadge').textContent = '⏳ Подождите! Подарок перед уходом';
      openModal('magnet', 'exit_intent');
    });
  }

  /* ---------- Делегирование кликов ---------- */
  function initClicks() {
    document.addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-open]'))) { e.preventDefault(); if (el.dataset.open === 'magnet') $('#magnetBadge').textContent = '🎁 Подарок читателям блога'; openModal(el.dataset.open, el.dataset.track || 'click'); $('#slidein').classList.remove('is-visible'); return; }
      if (e.target.closest('[data-close]') || e.target.classList.contains('modal')) { closeModals(); return; }
      if ((el = e.target.closest('[data-save]'))) { e.preventDefault(); toggleSave(+el.dataset.save, el); return; }
      if ((el = e.target.closest('.chip')) && $('#feed')) { setCat(el.dataset.cat, window.pageYOffset < $('#feed').offsetTop - 200 ? true : true); return; }
      if ((el = e.target.closest('[data-pop]'))) { $$('[data-pop]').forEach(function (b) { b.classList.toggle('is-active', b === el); }); renderRank(el.dataset.pop); return; }
      if ((el = e.target.closest('[data-author]')) && $('#grid')) {
        var k = el.dataset.author; state.q = ''; state.cat = 'all';
        var list = B.posts.filter(function (p) { return p.author === k; });
        $('#grid').innerHTML = list.map(function (p) { return card(p, 'is-enter'); }).join('');
        $('#feedTitle').textContent = 'Статьи: ' + B.authors[k].name;
        $('#feedMore').style.display = 'none';
        $$('.chip').forEach(function (c) { c.classList.remove('is-active'); });
        scrollToEl('#feed'); return;
      }
      if ((el = e.target.closest('[data-goto]'))) { closeModals(); scrollToEl(el.dataset.goto); return; }
      if ((el = e.target.closest('[data-read]'))) { markRead(+el.dataset.read); track('article_click', { id: +el.dataset.read }); if (el.getAttribute('href') === '#') { e.preventDefault(); toast('Демо-статья: на сайте здесь откроется материал'); renderRoutes(); revealAll(); } return; }
      if ((el = e.target.closest('[data-track]'))) { track('cta_click', { cta: el.dataset.track }); }
      if (e.target.closest('[data-seo-toggle]')) { var s = $('#seoText'); s.classList.toggle('is-open'); $('[data-seo-toggle] span').textContent = s.classList.contains('is-open') ? 'Свернуть' : 'Читать полностью'; }
      if (e.target.closest('[data-open-menu]')) { $('#mnav').classList.add('is-open'); $('#mnav').setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
      if (e.target.closest('[data-close-menu]') || (e.target.closest('#mnav a'))) { $('#mnav').classList.remove('is-open'); $('#mnav').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModals(); $('#mnav').classList.remove('is-open'); document.body.style.overflow = ''; } });
    if ($('#loadMore')) $('#loadMore').addEventListener('click', function () { renderFeed(true); track('feed_more'); });
    if ($('#grid')) { var spanT; window.addEventListener('resize', function () { clearTimeout(spanT); spanT = setTimeout(function () { spanOrphan($('#grid')); }, 150); }); }
    if ($('#sort')) $('#sort').addEventListener('change', function () { state.sort = this.value; renderFeed(false); });
    $$('.select select').forEach(dropdown);
    navMenus();
  }

  /* ---------- Выпадающие меню шапки: наведение (CSS) + клик/клавиатура ---------- */
  function navMenus() {
    var items = $$('.nav__dd');
    function set(dd, open) {
      dd.classList.toggle('is-open', open); dd.classList.toggle('is-closed', !open);
      $('button', dd).setAttribute('aria-expanded', open);
    }
    items.forEach(function (dd) {
      $('button', dd).addEventListener('click', function () {
        var open = !dd.classList.contains('is-open');
        items.forEach(function (o) { if (o !== dd) set(o, false); });
        set(dd, open);
      });
      dd.addEventListener('mouseleave', function () { dd.classList.remove('is-open', 'is-closed'); $('button', dd).setAttribute('aria-expanded', 'false'); });
      dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) dd.classList.remove('is-open', 'is-closed'); });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav__dd')) items.forEach(function (o) { o.classList.remove('is-open'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') items.forEach(function (o) { set(o, false); }); });
  }

  /* ---------- Выпадающий список в стиле сайта поверх нативного select ---------- */
  function dropdown(sel) {
    var box = sel.parentNode, btn = document.createElement('button'), list = document.createElement('ul');
    box.classList.add('dd');
    btn.type = 'button'; btn.className = 'dd__btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    list.className = 'dd__list'; list.setAttribute('role', 'listbox');
    list.innerHTML = Array.prototype.map.call(sel.options, function (o) {
      return '<li role="option"><button type="button" data-v="' + esc(o.value) + '">' + esc(o.text) + '</button></li>';
    }).join('');
    function sync() {
      btn.textContent = sel.options[sel.selectedIndex].text;
      $$('[data-v]', list).forEach(function (b) { var on = b.getAttribute('data-v') === sel.value; b.classList.toggle('is-sel', on); b.parentNode.setAttribute('aria-selected', on); });
    }
    function toggle(open) { box.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); }
    btn.addEventListener('click', function () { toggle(!box.classList.contains('is-open')); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return;
      toggle(false);
      if (sel.value !== b.getAttribute('data-v')) { sel.value = b.getAttribute('data-v'); sync(); sel.dispatchEvent(new Event('change')); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) toggle(false); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
    sel.classList.add('dd__native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    box.appendChild(btn); box.appendChild(list); sync();
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var io;
  function revealAll() {
    if (!('IntersectionObserver' in window)) { $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); }); return; }
    io = io || new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]:not(.is-in)').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Типограф для статичного текста ---------- */
  function typographDom(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName) ? 2 : 1; } });
    var n; while ((n = w.nextNode())) { var v = nb(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  }

  /* ---------- Старт ----------
     Скрипт общий для главной и страницы статьи: блоки главной рисуются, только если они есть на странице */
  if (/static/.test(location.hash)) document.documentElement.classList.add('is-static');
  var isHome = !!$('#featured');
  if (isHome) {
    renderHero();
    renderTop();
    renderRoutes();
    renderChips();
    renderFeed(false);
    renderQA();
    renderExperts();
    $('#tags').innerHTML = B.seoTags.map(function (x) { return '<a href="#">' + esc(x) + '</a>'; }).join('');
    initSearch();
  }
  if ($('#year')) $('#year').textContent = new Date().getFullYear();
  if ($('#quiz')) initQuiz();
  // общие функции для страницы статьи (article.js)
  window.WT = { $: $, $$: $$, t: t, nb: nb, esc: esc, card: card, cover: cover, avatar: avatar, fmtDate: fmtDate, fmtViews: fmtViews, plural: plural, byId: byId, catName: catName, href: href, track: track, toast: toast, openModal: openModal, store: store, typograph: typographDom, reveal: function () { revealAll(); } };
  bindForms(document);
  initClicks();
  initMarketing();
  typographDom(document.body);
  // Прямые ссылки на окна: /blog/#open=magnet, #open=quiz, #open=callback (удобно для рассылок и рекламы)
  var hm = location.hash.match(/open=(\w+)/); if (hm) openModal(hm[1], 'link');
  revealAll();
})();
