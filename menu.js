/* Двое на острове: единое меню для телефона и планшета. Кнопка в шапке, список разделов поверх страницы. */
(function () {
  var bar = document.querySelector("header.bar"); if (!bar || !window.HTMLDialogElement) return;
  var LG = (document.documentElement.lang || "ru").slice(0, 2), UK = LG === "uk", EN = LG === "en", B = EN ? "/en/" : UK ? "/ua/" : "/";
  var old = bar.querySelector(".wrap"), row = old || bar;
  var T = EN ? { menu: "Menu", close: "Close", nav: "Site sections", l: "Language", pol: "Privacy policy", tg: "Telegram channel" }
    : UK ? { menu: "Меню", close: "Закрити", nav: "Розділи сайту", l: "Мова", pol: "Політика конфіденційності", tg: "Telegram-канал" }
             : { menu: "Меню", close: "Закрыть", nav: "Разделы сайта", l: "Язык", pol: "Политика конфиденциальности", tg: "Telegram-канал" };
  var L = EN ? [["mir.html", "Deals worldwide"], ["#tours", "Holidays to Madeira"], ["avia.html", "Flights"], ["madeira.html", "Madeira guide"], ["poputchiki.html", "Find a travel buddy"], ["poezdka.html", "Plan your trip"]]
    : UK ? [["mir.html", "Гарячі тури світом"], ["#tours", "Тури на Мадейру"], ["avia.html", "Авіаквитки"], ["madeira.html", "Гід по Мадейрі"], ["poputchiki.html", "Знайти попутника"], ["poezdka.html", "Зібрати подорож"]]
             : [["mir.html", "Горящие туры по миру"], ["#tours", "Туры на Мадейру"], ["avia.html", "Авиабилеты"], ["madeira.html", "Гид по Мадейре"], ["poputchiki.html", "Найти попутчика"], ["poezdka.html", "Собрать поездку"]];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  var st = el("style"), W = old ? "" : "@media (max-width:1020px)";
  st.textContent =
    ".mn-b{display:none;align-items:center;gap:9px;min-height:44px;padding:0 14px;border:0;border-radius:10px;background:#ffb454;color:#20140a;font:inherit;font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}" +
    ".mn-b i{width:18px;height:12px;border-top:2px solid;border-bottom:2px solid;position:relative}.mn-b i::after{content:'';position:absolute;left:0;right:0;top:3px;border-top:2px solid}" +
    (old ? "header.bar .mn-b{display:inline-flex;margin-left:8px}header.bar nav{display:none!important}header.bar .wrap{min-height:58px}@media(max-width:520px){header.bar .logo{font-size:17px!important}header.bar .logo::before{content:none!important}}"
         : W + "{header.bar .mn-b{display:inline-flex}header.bar .tg,header.bar .en{display:none}}") +
    "header.bar .lang{min-height:44px;display:inline-flex;align-items:center}" + "@media (max-width:520px){header.bar .en{display:none}}" +
    ".mn{position:fixed;inset:0 0 0 auto;margin:0;width:min(420px,100vw);max-width:none;height:100vh;height:100dvh;max-height:none;border:0;padding:0;background:#071a26;color:#f3ecdf;overflow-y:auto;overscroll-behavior:contain;font-family:inherit;color-scheme:dark}" +
    ".mn::backdrop{background:rgba(3,12,18,.62)}.mn-in{display:flex;flex-direction:column;min-height:100%;box-sizing:border-box;padding:9px clamp(16px,5vw,24px) max(24px,env(safe-area-inset-bottom))}" +
    ".mn-x{align-self:flex-end;min-height:44px;padding:0 14px;border:1px solid rgba(243,236,223,.4);border-radius:10px;background:none;color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer}" +
    ".mn nav{display:block!important;margin:10px 0 0}.mn a{color:inherit;text-decoration:none}.mn nav a{display:flex;align-items:center;min-height:56px;padding:0;font-size:21px;line-height:1.25;font-weight:500;border-bottom:1px solid rgba(243,236,223,.16)}" +
    ".mn nav a[aria-current]{color:#ffb454}.mn a:hover{color:#ffb454}.mn-f{margin-top:auto;padding-top:22px;display:grid;gap:6px;font-size:16px}.mn-f a{display:inline-flex;align-items:center;min-height:44px}.mn-f .p{text-decoration:underline;text-underline-offset:3px}" +
    ".mn-l{display:flex;flex-wrap:wrap;gap:8px}.mn-l a,.mn-l span{padding:0 14px;min-height:44px;display:inline-flex;align-items:center;border:1px solid rgba(243,236,223,.35);border-radius:10px}.mn-l span{background:#f3ecdf;color:#071a26;font-weight:600}" +
    ".mn-b:focus-visible,.mn-x:focus-visible,.mn a:focus-visible{outline:3px solid #ffb454;outline-offset:3px}.mn-b:focus-visible{outline-color:#fff}" +
    "@media (prefers-reduced-motion:no-preference){.mn[open]{animation:mn .2s ease-out}@keyframes mn{from{transform:translateX(24px);opacity:0}}}";
  document.head.appendChild(st);

  var b = el("button", "mn-b"); b.type = "button"; b.setAttribute("aria-haspopup", "dialog"); b.appendChild(el("i")); b.appendChild(document.createTextNode(T.menu)); row.appendChild(b);

  var d = el("dialog", "mn"), box = el("div", "mn-in"), x = el("button", "mn-x", T.close), n = el("nav"); x.type = "button";
  d.setAttribute("aria-label", T.menu); n.setAttribute("aria-label", T.nav);
  var here = location.pathname.replace(/^\/(ua\/|en\/)?/, "") || "index.html";
  L.forEach(function (i) {
    var a = el("a", null, i[1]); a.href = B + i[0]; if (i[0] === here) a.setAttribute("aria-current", "page"); n.appendChild(a);
  });
  var tg = el("a", null, T.tg); tg.href = "https://t.me/goryashie_dvoenaostrove"; n.appendChild(tg);

  var f = el("div", "mn-f"), ls = el("div", "mn-l"); ls.setAttribute("role", "group"); ls.setAttribute("aria-label", T.l);
  [["ru", "Русский"], ["uk", "Українська"], ["en", "English"]].forEach(function (i) {
    if (i[0] === (EN ? "en" : UK ? "uk" : "ru")) { var s = el("span", null, i[1]); s.setAttribute("aria-current", "true"); ls.appendChild(s); return; }
    var a = el("a", null, i[1]); a.lang = i[0]; a.hreflang = i[0]; 
    /* та же страница на другом языке; у двух страниц пары нет */
    var pg = here === "index.html" || here === "partners.html" ? "" : here === "podbor.html" && i[0] === "en" ? "mir.html" : here;
    a.href = { ru: "/", uk: "/ua/", en: "/en/" }[i[0]] + pg;
    a.addEventListener("click", function () { try { localStorage.setItem("dn_lang", i[0]); } catch (e) {} });
    ls.appendChild(a);
  });
  var p = el("a", "p", T.pol); p.href = B + "privacy.html"; f.appendChild(ls); f.appendChild(p);
  if (EN) { var pr = el("a", "p", "For partners"); pr.href = "/en/partners.html"; f.appendChild(pr); }
  box.appendChild(x); box.appendChild(n); box.appendChild(f); d.appendChild(box); document.body.appendChild(d);

  function open() { d.showModal(); document.documentElement.style.overflow = "hidden"; d.scrollTop = 0; }
  b.addEventListener("click", open); x.addEventListener("click", function () { d.close(); });
  d.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
  d.addEventListener("click", function (e) {
    if (e.target === d) { d.close(); return; }                       /* нажали мимо списка */
    var a = e.target.closest("a"); if (a) d.close();
  });
})();
