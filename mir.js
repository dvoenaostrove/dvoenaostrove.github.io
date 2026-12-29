/* Двое на острове — страница «Горящие туры по миру»: загрузка туров, цены у курортов, фильтры.
   Тексты и фото берутся из window.MIR (заданы на странице), туры из папки tours. */
(function () {
  'use strict';
  var M = window.MIR; if (!M || !window.fetch) return;
  var T = M.tx, UK = window.LANG === 'uk', EN = window.LANG === 'en' && window.EN, BASE = window.BASE || '';
  var REPO = 'dvoenaostrove/dvoenaostrove.github.io', DAYS = 21, FRESH = 1, PAGE = 12;   // FRESH: показываем туры за сегодня и вчера

  /* к какому направлению относится тур (по названию направления на русском) */
  var REG = [
    ['madeira', /Мадейр/],
    ['canary', /Канар|Лансароте|Фуэртевентура|Тенерифе|Гран-Канария|Ла-Пальма|Ла-Гомера/],
    ['mallorca', /Майорк|Менорк|Ибиц|Балеар/],
    ['tunisia', /Тунис|Джерб|Хаммамет|Монастир|Махди/],
    ['malta', /Мальт/],
    ['turkey', /Турци|Анталь|Алани|Кемер|Белек|Сиде|Бодрум|Мармарис|Даламан/],
    ['egypt', /Егип|Хургад|Шарм|Марса-Алам|Кусейр|Сахль|Дахаб|Макади|Сафага|Таба|Эль-Гуна/],
    ['cyprus', /Кипр|Ларнак|Пафос|Айя-Нап|Лимас/],
    ['morocco', /Марокко|Агадир|Марракеш/],
    ['caboverde', /Кабо-Верде|Боа-Вишта/],
    ['uae', /ОАЭ|Дубай|Абу-Даби|Рас-эль-Хайм/],
    ['africa', /Занзибар|Танзани|Кени[яию]|Момбас|Маврики|Сейшел/],
    ['india', /Инди[яию]|Гоа|Керал/],
    ['thailand', /Таиланд|Тайланд|Пхукет|Паттай|Самуи|Краби/],
    ['philippines', /Филиппин|Боракай|Себу|Палаван/],
    ['maldives', /Мальдив/],
    ['mexico', /Мексик|Канкун|Ривьера-Майя/],
    ['dominicana', /Доминикан|Пунта-Кана/],
    ['samerica', /Бразили|Рио-де-Жанейро|Аргентин|Перу|Колумби|Эквадор/]
  ];
  var FROM = ['de', 'pl', 'uk', 'pt', 'ca', 'us', 'other'];
  var BUDGET = [300, 500, 800];

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fld(t, k) { if (EN) return EN.fld(t, k); return UK && t[k + '_uk'] ? t[k + '_uk'] : (t[k] || ''); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function plural(n, f) {                                   // f: [1 тур, 2 тура, 5 туров]
    if (EN) return n + ' ' + (n === 1 ? f[0] : f[1]);
    var a = n % 10, b = n % 100;
    return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]);
  }
  function region(t) {
    var d = t.dest || '';
    for (var i = 0; i < REG.length; i++) if (REG[i][1].test(d)) return REG[i][0];
    return 'x:' + d.split(',')[0].split('—')[0].replace(/ на выходные/, '').trim();
  }
  function regionName(id, t) {
    if (T.reg[id]) return T.reg[id];
    return t ? fld(t, 'dest').split(',')[0].split('—')[0].trim() : EN ? EN.tr(id.slice(2)) : id.slice(2);
  }

  /* ---------- загрузка ---------- */
  function names() {
    var key = 'dn_tours_list', now = Date.now();
    try {
      var c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && now - c.t < 6e5) return Promise.resolve(c.n);
    } catch (e) {}
    return fetch('https://api.github.com/repos/' + REPO + '/contents/tours', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (a) {
        var d = new Date(); d.setDate(d.getDate() - DAYS); var min = iso(d);
        var n = a.map(function (x) { return x.name; })
          .filter(function (s) { return /^\d{4}-\d{2}-\d{2}.*\.json$/.test(s) && s.slice(0, 10) >= min; }).sort().reverse();
        try { sessionStorage.setItem(key, JSON.stringify({ t: now, n: n })); } catch (e) {}
        return n;
      });
  }
  function load() {
    return names().then(function (list) {
      return Promise.all(list.map(function (n) {
        return fetch(BASE + 'tours/' + n, { cache: 'no-cache' })
          .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      })).then(function (files) {
        var today = iso(new Date()), all = [], sh = new URLSearchParams(location.search).get('tour'); GONE = !!sh;
        files.forEach(function (fl, i) {                     // файлы идут от новых к старым
          if (!fl || !fl.tours) return;
          var added = fl.date || list[i].slice(0, 10);
          fl.tours.forEach(function (t) {
            var until = t.until || t.start;
            if (!/^https:\/\//.test(t.url || '') || (until && until < today)) return;
            t._added = added;
            if (sh && !SHARED && window.shareId && shareId(t.hotel, t.dep, t.start) === sh) { SHARED = t; GONE = false; }
            all.push(t);
          });
        });
        // подборка обновляется каждый день: берём туры за сегодня и вчера; если их нет (задача не отработала), показываем что есть
        // (если свежих мало — задача ещё не отработала — добавляем позавчерашние, затем все)
        [FRESH, FRESH + 1].some(function (back) {
          var d = new Date(); d.setDate(d.getDate() - back); var min = iso(d);
          var fresh = all.filter(function (t) { return t._added >= min; });
          if (fresh.length >= 15) { all = fresh; return true; }
          return false;
        });
        var seen = {}, out = [];
        all.forEach(function (t) {                           // один отель из одного города: оставляем самую свежую запись
          var key = (t.hotel || '') + '|' + (t.dep || '') + '|' + (t.country || '');
          if (seen[t.url] || seen[key]) return;
          seen[t.url] = seen[key] = 1;
          t._order = out.length;
          t._reg = region(t);
          out.push(t);
        });
        return out;
      });
    });
  }

  /* ---------- состояние фильтров (хранится в адресе страницы) ---------- */
  var st = { to: 'all', from: 'all', max: 0, sort: 'price', shown: PAGE };
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('to')) st.to = q.get('to');
    if (q.get('from')) st.from = q.get('from');
    if (+q.get('max')) st.max = +q.get('max');
  })();
  function remember() {
    if (!history.replaceState) return;
    var q = new URLSearchParams(location.search);
    ['to', 'from', 'max'].forEach(function (k) { q.delete(k); });
    if (st.to !== 'all') q.set('to', st.to);
    if (st.from !== 'all') q.set('from', st.from);
    if (st.max) q.set('max', st.max);
    var s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }

  var all = [], SHARED = null, GONE = false;
  var box = document.getElementById('list'), fbox = document.getElementById('filters'),
    info = document.getElementById('found'), moreBtn = document.getElementById('more');

  function match(t, skip) {
    if (skip !== 'to' && st.to !== 'all' && t._reg !== st.to) return false;
    if (skip !== 'from' && st.from !== 'all' && (t.country || 'other') !== st.from) return false;
    if (skip !== 'max' && st.max && !(t.eur && t.eur <= st.max)) return false;
    return true;
  }


  /* ---------- «Летите один»: цена для одного и ссылка на анкету попутчика ----------
     t.solo: число = цена для одного в евро; 0 = одному этот тур не продают; нет поля = не проверяли */
  var SOLO = EN ? { pp: 'per person, two sharing', one: 'Going alone: ', two: 'For two only', ask: 'Going alone?', find: 'Find a travel buddy' } : UK ?
    { pp: 'з людини, якщо летите вдвох', one: 'Летите самі: ', two: 'Лише на двох', ask: 'Летите самі?', find: 'Знайти попутника' } :
    { pp: 'с человека, если летите вдвоём', one: 'Летите один: ', two: 'Только на двоих', ask: 'Летите один?', find: 'Найти попутчика' };
  function perTwo(s) { return s.replace(/^(с человека|з людини|per person)/, SOLO.pp).replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/ zł/g, '\u00a0zł'); }
  function soloRow(t) {
    var UKR = UK, p = document.createElement('p'), s = document.createElement('span'), a = document.createElement('a'), q = new URLSearchParams();
    p.className = 'solo';
    s.textContent = t.solo > 0 ? SOLO.one + (/≈/.test(t.price || '') ? '≈\u00a0' : '') + t.solo + '\u00a0€' : t.solo === 0 ? SOLO.two : SOLO.ask;
    [['h', t.hotel], ['d', t.dest], ['du', t.dest_uk !== t.dest && t.dest_uk], ['w', t.dates], ['wu', t.dates_uk], ['f', t.dep], ['fu', t.dep_uk !== t.dep && t.dep_uk], ['m', t.start], ['e', t.eur], ['s', t.solo], ['u', t.url]].forEach(function (x) { if (x[1] != null && x[1] !== '' && x[1] !== false) q.set(x[0], x[1]); });
    a.textContent = SOLO.find; a.href = 'poputchiki.html?' + q.toString();
    p.appendChild(s); p.appendChild(a);
    return p;
  }

  (function () {
    var st = document.createElement('style');
    st.textContent = '.tour .foot{flex-direction:column;align-items:stretch;gap:14px}.tour .foot .btn{width:100%;min-height:48px;font-size:16px}.tour .price{font-size:36px}.tour .price small{font-size:15px;color:var(--ink)}' +
      '.tour{container-type:inline-size}@container (max-width:340px){.tour .solo{flex-direction:column;align-items:flex-start!important}.tour .solo a{min-height:36px!important}}.tour .solo{padding-top:12px!important}.tour .solo{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 14px;padding-top:6px;border-top:1px solid var(--line);font-size:15.5px}' +
      '.tour .solo a{display:inline-flex;align-items:center;min-height:40px;color:var(--sun);font-weight:600;text-decoration:underline;text-underline-offset:4px}';
    document.head.appendChild(st);
  })();

  /* ---------- карточка ---------- */
  function card(t) {
    var a = el('article', 'tour'), ph = el('div', 'ph'), src = M.photo[t._reg];
    if (src && !/^https?:/.test(src)) src = BASE + src;
    if (src) {
      var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.src = src;
      im.onerror = function () { ph.classList.add('none'); im.remove(); };
      ph.appendChild(im);
    } else ph.classList.add('none');
    ph.appendChild(el('span', 'mono', regionName(t._reg, t)));
    a.appendChild(ph);
    var b = el('div', 'body');
    b.appendChild(el('p', 'mono', [t.dep ? T.dep + fld(t, 'dep') : '', fld(t, 'dates')].filter(Boolean).join(' · ')));
    b.appendChild(el('h3', null, EN ? EN.tr(t.hotel) : t.hotel));
    b.appendChild(el('p', 'where', [fld(t, 'dest'), fld(t, 'food').toLowerCase()].filter(Boolean).join(' · ')));
    var f = el('div', 'foot'), p = el('p', 'price', EN ? EN.tr(t.price) : t.price);
    var note = perTwo(fld(t, 'per'));
    if (t.eur && !/€/.test(t.price || '')) note = '≈ ' + t.eur + ' € · ' + note;
    p.appendChild(el('small', null, note));
    var go = el('a', 'btn', T.look); go.href = t.url; go.rel = 'sponsored noopener'; go.target = '_blank';
    f.appendChild(p); f.appendChild(go); f.appendChild(soloRow(t)); b.appendChild(f);
    if (t._added) b.appendChild(el('p', 'seen', T.priceOn + t._added.split('-').reverse().slice(0, 2).join('.') + T.changes));
    a.appendChild(b);
    return a;
  }

  /* ---------- фильтры свёрнуты: сначала туры, кнопки открывает тот, кому они нужны ---------- */
  var FT = EN ? { open: 'Filters', close: 'Hide filters', show: 'Show ', drop: 'Remove: ' } : UK ? { open: 'Фільтри', close: 'Сховати фільтри', show: 'Показати ', drop: 'Прибрати: ' } : { open: 'Фильтры', close: 'Скрыть фильтры', show: 'Показать ', drop: 'Убрать: ' };
  var bar = el('div', 'fbar'), tog = el('button', 'btn ghost ftog'), picked = el('div', 'chips');
  tog.type = 'button'; tog.setAttribute('aria-controls', 'filters');
  fbox.parentNode.insertBefore(bar, fbox); bar.appendChild(tog); bar.appendChild(info); bar.appendChild(picked);
  function openF(on) { fbox.hidden = !on; tog.setAttribute('aria-expanded', String(on)); label(); }
  function label() {
    var n = (st.to !== 'all') + (st.from !== 'all') + !!st.max;
    tog.textContent = fbox.hidden ? FT.open + (n ? ' · ' + n : '') : FT.close;
  }
  tog.addEventListener('click', function () { openF(fbox.hidden); pickedRow(); });
  openF(false);
  /* выбранное видно и при закрытых фильтрах, снимается одним нажатием */
  function pickedRow() {
    picked.textContent = '';
    [['to', 'all', regionName(st.to)], ['from', 'all', T.from[st.from]], ['max', 0, T.upTo + st.max + ' €']].forEach(function (x) {
      if (st[x[0]] === x[1]) return;
      var b = el('button', 'chip'); b.type = 'button'; b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', FT.drop + x[2]);
      b.appendChild(el('b', null, x[2])); b.appendChild(el('span', null, '✕'));
      b.addEventListener('click', function () { st[x[0]] = x[1]; st.shown = PAGE; remember(); render(); tog.focus({ preventScroll: true }); });
      picked.appendChild(b);
    });
    picked.hidden = !picked.childNodes.length || !fbox.hidden;
  }

  /* ---------- кнопки-фильтры ---------- */
  function group(title, key, opts) {
    var g = el('div', 'fgroup');
    g.appendChild(el('p', 'mono', title));
    var row = el('div', 'chips');
    opts.forEach(function (o) {
      var b = el('button', 'chip'); b.type = 'button';
      b.appendChild(el('b', null, o.label));
      if (o.n != null) b.appendChild(el('span', null, String(o.n)));
      b.setAttribute('aria-pressed', String(st[key] === o.v));
      if (o.n === 0 && st[key] !== o.v) b.disabled = true;
      b.addEventListener('click', function () { st[key] = o.v; st.shown = PAGE; remember(); render(); });
      row.appendChild(b);
    });
    g.appendChild(row);
    return g;
  }
  function count(key, v) {
    var keep = st[key]; st[key] = v;
    var n = all.filter(function (t) { return match(t); }).length;
    st[key] = keep; return n;
  }
  function render() {
    /* куда */
    var regs = [], seen = {};
    REG.forEach(function (r) { if (all.some(function (t) { return t._reg === r[0]; })) { regs.push({ v: r[0], label: T.reg[r[0]] }); seen[r[0]] = 1; } });
    all.forEach(function (t) { if (!seen[t._reg]) { seen[t._reg] = 1; regs.push({ v: t._reg, label: regionName(t._reg, t) }); } });
    if (st.to !== 'all' && !seen[st.to]) {                    // направление с шара, по которому сейчас нет туров
      if (T.reg[st.to]) regs.push({ v: st.to, label: T.reg[st.to] }); else st.to = 'all';
    }
    regs.forEach(function (o) { o.n = count('to', o.v); });
    var froms = FROM.filter(function (c) { return all.some(function (t) { return (t.country || 'other') === c; }); })
      .map(function (c) { return { v: c, label: T.from[c], n: count('from', c) }; });
    if (st.from !== 'all' && !froms.some(function (o) { return o.v === st.from; })) st.from = 'all';
    var buds = BUDGET.map(function (m) { return { v: m, label: T.upTo + m + ' €', n: count('max', m) }; });

    fbox.textContent = '';
    fbox.appendChild(group(T.fTo, 'to', [{ v: 'all', label: T.any.to }].concat(regs)));
    fbox.appendChild(group(T.fFrom, 'from', [{ v: 'all', label: T.any.from }].concat(froms)));
    fbox.appendChild(group(T.fMax, 'max', [{ v: 0, label: T.any.max }].concat(buds)));
    fbox.appendChild(group(T.fSort, 'sort', [{ v: 'price', label: T.sortPrice }, { v: 'new', label: T.sortNew }]));

    var list = all.filter(function (t) { return match(t); });
    list.sort(st.sort === 'price'
      ? function (a, b) { return (a.eur || 9e9) - (b.eur || 9e9); }
      : function (a, b) { return a._order - b._order; });

    var done = el('button', 'btn', FT.show + plural(list.length, T.tours)); done.type = 'button';
    done.addEventListener('click', function () { openF(false); pickedRow(); bar.scrollIntoView({ block: 'start' }); tog.focus({ preventScroll: true }); });
    if (list.length) fbox.appendChild(done);
    label(); pickedRow();

    box.textContent = '';
    info.textContent = '';
    if (!list.length) {
      info.appendChild(document.createTextNode(T.none + ' '));
    } else {
      info.appendChild(document.createTextNode(T.found + plural(list.length, T.tours) + '. '));
      list.slice(0, st.shown).forEach(function (t) { box.appendChild(card(t)); });
    }
    if ((st.to !== 'all') + (st.from !== 'all') + !!st.max > (fbox.hidden && list.length ? 1 : 0)) {
      var r = el('button', 'reset', T.reset); r.type = 'button';
      r.addEventListener('click', function () { st.to = 'all'; st.from = 'all'; st.max = 0; st.shown = PAGE; remember(); render(); });
      info.appendChild(r);
    }
    moreBtn.hidden = list.length <= st.shown;
    if (!moreBtn.hidden) moreBtn.textContent = T.more + ' (' + (list.length - st.shown) + ')';
  }
  moreBtn.addEventListener('click', function () { st.shown += PAGE; render(); });

  /* ---------- пришли по ссылке друга: этот тур показываем первым ---------- */
  function gift() {
    var G = EN ? { h: 'A friend sent you this deal', no: 'The deal your friend sent is no longer available', p: 'Below are other fresh deals.' } :
      UK ? { h: 'Цей тур вам надіслав друг', no: 'Тур, який вам надіслали, уже не продається', p: 'Нижче інші свіжі тури.' } :
      { h: 'Этот тур вам прислал друг', no: 'Тур, который вам прислали, уже не продаётся', p: 'Ниже другие свежие туры.' };
    var w = el('div', 'gift'); w.id = 'gift';
    w.appendChild(el('h3', null, SHARED ? G.h : G.no)); w.appendChild(el('p', null, G.p));
    if (SHARED) { var g = el('div', 'tours'); g.appendChild(card(SHARED)); w.insertBefore(g, w.lastChild); }
    bar.parentNode.insertBefore(w, bar);
    var go = function () { scrollTo({ top: w.getBoundingClientRect().top + scrollY - 84, behavior: 'auto' }); };
    go(); setTimeout(go, 700); setTimeout(go, 1800);
  }

  /* ---------- цены у курортов на шаре ---------- */
  function stops() {
    var best = {}, n = {};
    all.forEach(function (t) {
      n[t._reg] = (n[t._reg] || 0) + 1;
      if (t.eur && (!best[t._reg] || t.eur < best[t._reg])) best[t._reg] = t.eur;
    });
    [].forEach.call(document.querySelectorAll('[data-price]'), function (e) {
      var id = e.getAttribute('data-price');
      if (best[id]) { e.textContent = T.fromPrice + best[id] + ' €'; e.hidden = false; }
    });
    [].forEach.call(document.querySelectorAll('[data-count]'), function (e) {
      var id = e.getAttribute('data-count');
      if (n[id]) e.textContent = plural(n[id], T.tours) + T.now;
    });
  }

  /* кнопка у курорта: включает фильтр «куда» и ведёт к списку */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-to]');
    if (!a) return;
    ev.preventDefault();
    st.to = a.getAttribute('data-to'); st.from = 'all'; st.max = 0; st.shown = PAGE;
    remember(); if (all.length) render();
    var s = document.getElementById('all');
    scrollTo({ top: s.getBoundingClientRect().top + scrollY - 70, behavior: 'auto' });
  });

  load().then(function (list) {
    all = list;
    if (SHARED) SHARED._reg = region(SHARED);
    if (SHARED || GONE) gift();
    if (!all.length) throw 0;
    stops(); render();
    document.getElementById('all').classList.add('ready');
  }).catch(function () {
    info.textContent = T.fail;
  });
})();
