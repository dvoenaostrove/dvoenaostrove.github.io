/* Двое на острове: поиск авиабилетов Aviasales загружается только после согласия посетителя.
   Согласие хранится в браузере (dn_avia), отозвать его можно под поиском и на странице политики. */
(function () {
  var UK = (document.documentElement.lang || "ru").slice(0, 2) === "uk";
  var EN = (document.documentElement.lang || "").slice(0, 2) === "en";
  var T = EN ? {
    h: "Aviasales flight search",
    p: "If you turn the search on, Aviasales will save cookies and other records in your browser, for the search to work and for statistics. We don’t load it without your consent.",
    go: "I agree, show the search", more: "Read more", off: "Turn the search off and withdraw consent", wait: "Loading the search…",
    err: "The search didn’t load. Your browser or connection may be blocking it."
  } : UK ? {
    h: "Пошук авіаквитків Aviasales",
    p: "Якщо ввімкнути пошук, Aviasales збереже у вашому браузері файли cookie та інші записи: для роботи пошуку й статистики. Без вашої згоди ми його не завантажуємо.",
    go: "Погоджуюсь, показати пошук", more: "Докладніше", off: "Вимкнути пошук і відкликати згоду", wait: "Завантажуємо пошук…",
    err: "Пошук не завантажився. Можливо, його блокує браузер або зв’язок."
  } : {
    h: "Поиск авиабилетов Aviasales",
    p: "Если включить поиск, Aviasales сохранит в вашем браузере файлы cookie и другие записи: для работы поиска и статистики. Без вашего согласия мы его не загружаем.",
    go: "Согласен, показать поиск", more: "Подробнее", off: "Отключить поиск и отозвать согласие", wait: "Загружаем поиск…",
    err: "Поиск не загрузился. Возможно, его блокирует браузер или связь."
  };
  var KEY = "dn_avia";
  function given() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function set(on) { try { on ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} }

  /* убираем то, что поиск успел сохранить на нашем сайте */
  function wipe() {
    try {
      Object.keys(localStorage).forEach(function (k) { if (/^snowplow|cascoon/i.test(k)) localStorage.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (/^snowplow|cascoon/i.test(k)) sessionStorage.removeItem(k); });
    } catch (e) {}
    var host = location.hostname, root = host.split(".").slice(-2).join(".");
    document.cookie.split("; ").forEach(function (c) {
      var n = c.split("=")[0]; if (!/^_sp_|cascoon/i.test(n)) return;
      ["", "; domain=" + host, "; domain=." + root].forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
    });
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  var boxes = [].slice.call(document.querySelectorAll(".widget[data-flights]"));
  if (!given()) wipe();

  if (boxes.length) {
    var st = el("style");
    st.textContent = ".fl-ask{padding:18px 16px;display:grid;gap:12px;justify-items:start;color:#262626}.fl-ask b{font-size:19px;line-height:1.25}.fl-ask p{margin:0;font-size:16px;line-height:1.5;color:#262626;max-width:62ch}" +
      ".fl-go{font:inherit;font-weight:600;font-size:17px;min-height:50px;padding:0 22px;border:0;border-radius:10px;background:#14678a;color:#fff;cursor:pointer}.fl-go:hover{background:#0f5472}.fl-go:focus-visible,.fl-off:focus-visible{outline:3px solid #14678a;outline-offset:3px}" +
      ".fl-ask a{color:#0f5472;text-decoration:underline}.fl-off{font:inherit;font-size:14px;background:none;border:0;padding:10px 6px;color:#4a4a4a;text-decoration:underline;cursor:pointer}@media(max-width:520px){.fl-go{width:100%}}";
    document.head.appendChild(st);
  }
  function ask(box) {
    box.textContent = "";
    var a = el("div", "fl-ask"); a.appendChild(el("b", null, T.h));
    var p = el("p", null, T.p + " "), m = el("a", null, T.more); m.href = (EN ? "/en/" : UK ? "/ua/" : "/") + "privacy.html#aviasales"; p.appendChild(m); a.appendChild(p);
    var b = el("button", "fl-go", T.go); b.type = "button";
    b.addEventListener("click", function () { set(true); boxes.forEach(load); box.tabIndex = -1; box.focus({ preventScroll: true }); });
    a.appendChild(b); box.appendChild(a);
  }
  function load(box) {
    box.textContent = "";
    var w = el("p", "fl-wait", T.wait); w.style.cssText = "margin:0;padding:18px 16px;color:#262626"; w.setAttribute("role", "status"); box.appendChild(w);
    var hold = el("div"), s = document.createElement("script"); s.async = true; s.charset = "utf-8"; s.src = box.dataset.flights;
    s.onload = function () { w.remove(); }; s.onerror = function () { w.textContent = T.err; };
    hold.appendChild(s); box.appendChild(hold);
    var o = el("button", "fl-off", T.off); o.type = "button"; o.addEventListener("click", function () { set(false); wipe(); location.reload(); }); box.appendChild(o);
  }
  boxes.forEach(given() ? load : ask);

  /* кнопка на странице политики */
  var off = document.getElementById("avia-off"), say = document.getElementById("avia-msg");
  if (off) {
    var row = off.parentNode; if (given()) row.hidden = false; else row.style.display = "none";
    off.addEventListener("click", function () { set(false); wipe(); off.style.display = "none"; say.textContent = say.dataset.done; });
  }
})();
