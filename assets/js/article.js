/* ==========================================================================
   Блог Webtronics — детальная страница статьи.
   Подключается после blog.js и берёт общие функции из window.WT.
   ========================================================================== */
(function () {
  'use strict';

  var W = window.WT, B = window.BLOG;
  if (!W) return;
  var $ = W.$, $$ = W.$$;
  var POST_ID = 1;
  var prose = $('#prose');
  if (!prose) return;

  /* ---------- Иконки компонентов ---------- */
  var ICO = {
    target: window.ICONS.target, chart: window.ICONS.chart, speed: window.ICONS.speed,
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    doc:    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    link:   '<path d="M10 14a4.5 4.5 0 006.4 0l3.2-3.2a4.5 4.5 0 00-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 00-6.4 0l-3.2 3.2a4.5 4.5 0 006.4 6.4l1-1"/>'
  };
  $$('[data-ico]', prose).forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[el.dataset.ico] || '') + '</svg>';
  });

  /* ---------- Оглавление: строится по заголовкам h2 ---------- */
  var heads = $$('h2[id]', prose);
  var items = heads.map(function (h) { return '<li><a href="#' + h.id + '">' + W.t(h.dataset.toc || h.textContent) + '</a></li>'; }).join('');
  $('#tocList').innerHTML = items;
  $('#mtocPanel ol').innerHTML = items;
  var links = $$('#tocList a'), mlinks = $$('#mtocPanel a');

  function headerOffset() { return $('#header').offsetHeight + ($('#mtoc').offsetHeight || 0) + 16; }
  function go(id) {
    var el = document.getElementById(id); if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - headerOffset() + 4, behavior: 'smooth' });
    history.replaceState(null, '', '#' + id);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var id = a.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    mtoc(false);
    go(id);
    if (a.closest('.toc, .mtoc')) W.track('toc_click', { section: id });
  });

  // мобильное оглавление
  var mt = $('#mtoc'), mbtn = $('.mtoc__btn');
  function mtoc(open) { mt.classList.toggle('is-open', open); mbtn.setAttribute('aria-expanded', open); }
  mbtn.addEventListener('click', function () { mtoc(!mt.classList.contains('is-open')); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#mtoc')) mtoc(false); });

  /* ---------- Прогресс чтения и активный раздел ---------- */
  var bar = document.createElement('div');
  bar.className = 'readbar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
  $('#header').appendChild(bar);
  var readDone = false, cur = -1, ticking = false;
  function update() {
    ticking = false;
    var y = window.pageYOffset, top = prose.getBoundingClientRect().top + y;
    var pct = Math.max(0, Math.min(1, (y + innerHeight * .35 - top) / prose.offsetHeight));
    var p = Math.round(pct * 100) + '%';
    bar.firstChild.style.width = p; $('#mtocBar').style.width = p;
    $('#tocPct').textContent = p;
    var off = headerOffset() + 40, idx = -1;
    heads.forEach(function (h, i) { if (h.getBoundingClientRect().top <= off) idx = i; });
    if (idx !== cur) {
      cur = idx;
      [links, mlinks].forEach(function (list) { list.forEach(function (a, i) { a.classList.toggle('is-active', i === idx); a.classList.toggle('is-done', i < idx); }); });
      $('#mtocCur').textContent = idx < 0 ? 'Содержание' : (heads[idx].dataset.toc || heads[idx].textContent);
      $('#mtocNum').textContent = (idx < 0 ? '—' : String(idx + 1).padStart(2, '0')) + '/' + String(heads.length).padStart(2, '0');
      // активный пункт всегда виден в прокручиваемом оглавлении
      var act = links[idx], box = $('#tocList');
      if (act && (act.offsetTop < box.scrollTop || act.offsetTop > box.scrollTop + box.clientHeight - 40)) box.scrollTop = act.offsetTop - 60;
    }
    if (!readDone && pct > .85) {
      readDone = true;
      var r = W.store.get('read', []); if (r.indexOf(POST_ID) < 0) { r.push(POST_ID); W.store.set('read', r); }
      W.track('article_read', { id: POST_ID });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);

  /* ---------- Частые вопросы ---------- */
  $('#faqAcc').addEventListener('click', function (e) {
    var q = e.target.closest('.acc__q'); if (!q) return;
    var it = q.parentNode, open = !it.classList.contains('is-open');
    $$('.acc__item.is-open', this).forEach(function (o) { o.classList.remove('is-open'); $('.acc__q', o).setAttribute('aria-expanded', 'false'); });
    it.classList.toggle('is-open', open); q.setAttribute('aria-expanded', open);
    if (open) W.track('faq_open', { q: q.textContent.trim().slice(0, 60) });
  });

  /* ---------- Поделиться ---------- */
  function pageUrl() { return location.href.split('#')[0]; }
  function copyLink() {
    var done = function () { W.toast('Ссылка скопирована'); };
    if (navigator.clipboard) navigator.clipboard.writeText(pageUrl()).then(done, done); else done();
  }
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-share]'))) {
      if (navigator.share) navigator.share({ title: document.title, url: pageUrl() }).catch(function () {});
      else copyLink();
      W.track('share', { to: 'native' }); return;
    }
    if ((el = e.target.closest('[data-share-to]'))) {
      e.preventDefault();
      var to = el.dataset.shareTo, u = encodeURIComponent(pageUrl()), tt = encodeURIComponent(document.title);
      var map = { tg: 'https://t.me/share/url?url=' + u + '&text=' + tt, vk: 'https://vk.com/share.php?url=' + u, wa: 'https://wa.me/?text=' + tt + '%20' + u };
      if (to === 'copy') copyLink(); else window.open(map[to], '_blank', 'noopener,width=640,height=560');
      W.track('share', { to: to });
    }
  });

  /* ---------- Оценка статьи ---------- */
  var rate = $('#rate'), rated = W.store.get('rate_' + POST_ID, '');
  if (rated) rate.classList.add('is-done');
  rate.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rate]'); if (!b) return;
    W.store.set('rate_' + POST_ID, b.dataset.rate);
    rate.classList.add('is-done');
    if (b.dataset.rate === 'no') $('.rate__thx', rate).textContent = W.nb('Спасибо! Напишите, чего не хватило, — мы дополним статью.');
    W.track('article_rate', { id: POST_ID, value: b.dataset.rate });
  });

  /* ---------- Читайте также: статьи того же маршрута ---------- */
  $('#related').innerHTML = [10, 9, 6].map(function (id) { return W.card(W.byId(id)).replace('<article class="card ', '<article data-reveal class="card '); }).join('');

  // таблицы: затухание и стрелка справа, пока есть что прокручивать
  [].forEach.call(document.querySelectorAll('.tbl'), function (t) {
    var w = document.createElement('div'); w.className = 'tbl-wrap';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tbl-more'; b.setAttribute('aria-label', 'Прокрутить таблицу');
    b.innerHTML = '<svg width="18" height="18"><use href="#i-arrow"/></svg>'; w.appendChild(b);
    // свой ползунок: iOS Safari не даёт стилизовать системный и прячет его
    var bar = document.createElement('div'); bar.className = 'tbl-bar'; bar.setAttribute('aria-hidden', 'true');
    var th = document.createElement('i'); bar.appendChild(th); w.appendChild(bar);
    // ширину берём по самой таблице, а не по scrollWidth: в WebKit липкая колонка раздувает scrollWidth
    var tb = t.querySelector('table');
    var full = function () { return Math.min(t.scrollWidth, tb ? tb.offsetWidth : t.scrollWidth); };
    // закреплённая первая колонка: копия таблицы поверх, обрезанная по первой колонке
    var fix = document.createElement('div'); fix.className = 'tbl-fix'; fix.setAttribute('aria-hidden', 'true');
    var fin = document.createElement('div'); fin.className = 'tbl'; fix.appendChild(fin);
    var ct = tb ? tb.cloneNode(true) : null;
    if (ct) { var cap = ct.querySelector('caption'); if (cap) cap.remove(); fin.appendChild(ct); w.appendChild(fix); }
    var syncFix = function () {
      if (!ct || !w.classList.contains('has-scroll')) return;
      var c1 = tb.querySelector('tr > *'); ct.style.width = tb.offsetWidth + 'px';
      fix.style.width = (c1 ? c1.offsetWidth : 0) + 'px'; fix.style.height = ct.offsetHeight + 'px';
    };
    var upd = function () {
      var sw = full(), max = sw - t.clientWidth;
      if (max > 2 && t.scrollLeft > max + 1) { t.scrollLeft = max; return; }
      w.classList.toggle('has-scroll', max > 2);
      w.classList.toggle('has-more', max > 2 && t.scrollLeft < max - 2); w.classList.toggle('is-scrolled', t.scrollLeft > 2);
      if (max > 2) { var bw = bar.clientWidth, tw = Math.min(bw, Math.max(36, bw * t.clientWidth / sw)), p = Math.min(1, Math.max(0, t.scrollLeft / max)); th.style.width = tw + 'px'; th.style.transform = 'translateX(' + ((bw - tw) * p) + 'px)'; }
      syncFix();
    };
    var drag = null;
    bar.addEventListener('pointerdown', function (e) {
      e.preventDefault(); var r = bar.getBoundingClientRect(), tw = th.offsetWidth, max = full() - t.clientWidth;
      var tx = th.getBoundingClientRect().left - r.left;
      if (e.clientX < r.left + tx || e.clientX > r.left + tx + tw) { t.scrollLeft = (e.clientX - r.left - tw / 2) / (r.width - tw) * max; }
      drag = { x: e.clientX, s: t.scrollLeft, k: max / Math.max(1, r.width - tw) }; bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', function (e) { if (drag) t.scrollLeft = drag.s + (e.clientX - drag.x) * drag.k; });
    bar.addEventListener('pointerup', function () { drag = null; }); bar.addEventListener('pointercancel', function () { drag = null; });
    b.addEventListener('click', function () { t.scrollBy({ left: t.clientWidth * .6, behavior: 'smooth' }); });
    t.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); if (window.ResizeObserver) new ResizeObserver(upd).observe(t); upd();
  });
  update();
  W.reveal();
  // переход по ссылке с якорем — с учётом липкой шапки
  if (location.hash.length > 1 && document.getElementById(location.hash.slice(1))) setTimeout(function () { go(location.hash.slice(1)); }, 300);
})();
