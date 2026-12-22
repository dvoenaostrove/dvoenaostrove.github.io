/* Двое на острове: карточка авторского тура и заявка на бронь */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwWSW3b_JBXwRSuh2veCal_BtkfYe6LcTR-cn5C8jzsnsTkqzhj_QMSq4IM-uoxwwNk/exec"; /* адрес приёма заявок (Google Apps Script) */
  var UK = (window.LANG || "ru") === "uk";
  var T = UK ? {
    h: "Мадейра з нами", tag: "Авторський тур від «Двоє на острові»",
    lead: "Цілий день островом із тими, для кого він став домом.",
    li: ["🗺 Маршрут під вас: узгодимо заздалегідь або їдемо туди, де сьогодні найкраща погода",
      "⏱ Від 8 годин: океан, гори, оглядові майданчики, місця не з путівника",
      "🧺 Пікнік із краєвидом, уже в ціні",
      "📍 Забираємо й повертаємо туди ж, звідки забрали",
      "🪪 Тур проводять ліцензовані гіди острова"],
    p2h: "Удвох", p2: "Їдемо легковим авто або кабріолетом, як домовимося",
    p6h: "Компанією до 6 людей", p6: "Їдемо комфортабельним мікроавтобусом",
    all: "Ціна за всіх, а не з людини.", book: "Забронювати",
    fh: "Заявка на тур", fp: "Залиште контакт — Віктор напише вам і узгодить маршрут. Оплата після розмови, не на сайті.",
    date: "Дата туру", ppl: "Скільки вас", cab: "Хочу кабріолет", name: "Ваше ім'я", phone: "Телефон із кодом країни",
    via: "Де з вами зв'язатися", send: "Надіслати заявку", sending: "Надсилаємо…", total: "Ціна за всіх: ",
    ok: "Заявку прийнято!", okp: "Віктор зв'яжеться з вами найближчим часом.",
    err: "Не вдалося надіслати. Спробуйте ще раз або напишіть нам у Telegram.",
    need: "Заповніть дату, ім'я та телефон.", close: "Закрити", tg: "Написати в Telegram"
  } : {
    h: "Мадейра с нами", tag: "Авторский тур от «Двое на острове»",
    lead: "Целый день по острову с теми, для кого он стал домом.",
    li: ["🗺 Маршрут под вас: согласуем заранее или едем туда, где сегодня лучшая погода",
      "⏱ От 8 часов: океан, горы, смотровые, места не из путеводителя",
      "🧺 Пикник с видом, уже в цене",
      "📍 Забираем и возвращаем туда же, откуда забрали",
      "🪪 Тур проводят лицензированные гиды острова"],
    p2h: "Вдвоём", p2: "Едем на легковом автомобиле или кабриолете, как договоримся",
    p6h: "Компанией до 6 человек", p6: "Едем на комфортабельном микроавтобусе",
    all: "Цена за всех, а не с человека.", book: "Забронировать",
    fh: "Заявка на тур", fp: "Оставьте контакт — Виктор напишет вам и согласует маршрут. Оплата после разговора, не на сайте.",
    date: "Дата тура", ppl: "Сколько вас", cab: "Хочу кабриолет", name: "Ваше имя", phone: "Телефон с кодом страны",
    via: "Где с вами связаться", send: "Отправить заявку", sending: "Отправляем…", total: "Цена за всех: ",
    ok: "Заявка принята!", okp: "Виктор свяжется с вами в ближайшее время.",
    err: "Не получилось отправить. Попробуйте ещё раз или напишите нам в Telegram.",
    need: "Заполните дату, имя и телефон.", close: "Закрыть", tg: "Написать в Telegram"
  };
  var TG = "https://t.me/goryashie_dvoenaostrove";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function price(n) { return n <= 2 ? 249 : 499; }

  var css = ".ot{background:linear-gradient(135deg,#0f5a3c,#0a6e8f);color:#fff;border-radius:18px;padding:20px}" +
    ".ot h2{color:#fff;font-size:28px;margin:0}.ot .ot-tag{margin:2px 0 12px;color:#dff2f7;font-weight:500}" +
    ".ot ul{list-style:none;margin:12px 0 16px;padding:0;display:grid;gap:8px;font-size:15px}" +
    ".ot-pr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:10px}" +
    ".ot-pr div{background:rgba(255,255,255,.14);border-radius:14px;padding:12px}" +
    ".ot-pr b{display:block;font-size:26px;font-weight:800;line-height:1.1}.ot-pr strong{display:block;font-size:14px}" +
    ".ot-pr span{display:block;font-size:13px;color:#dff2f7;margin-top:4px}.ot .ot-all{font-size:13px;color:#dff2f7;margin:0 0 14px}" +
    ".of label{display:block;font-weight:700;font-size:14px;margin:14px 0 6px}" +
    ".of input[type=date],.of input[type=text],.of input[type=tel]{width:100%;min-height:48px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;padding:8px 12px}" +
    ".of .chk{display:flex;align-items:center;gap:10px;font-weight:400;font-size:16px}.of .chk input{width:22px;height:22px;accent-color:var(--sea)}" +
    ".of .sum{font-size:20px;font-weight:800;margin:16px 0 12px}.of .msg{color:var(--coral);font-size:14px;margin:10px 0 0;min-height:1em}" +
    ".of .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    "@media (max-width:420px){.ot-pr{grid-template-columns:1fr}}";
  var st = el("style"); st.textContent = css; document.head.appendChild(st);

  function card(box) {
    var c = el("div", "ot");
    c.appendChild(el("h2", null, T.h));
    c.appendChild(el("p", "ot-tag", T.tag));
    c.appendChild(el("p", null, T.lead)).style.margin = "0";
    var ul = el("ul"); T.li.forEach(function (x) { ul.appendChild(el("li", null, x)); }); c.appendChild(ul);
    var pr = el("div", "ot-pr");
    [[T.p2h, "249 €", T.p2], [T.p6h, "499 €", T.p6]].forEach(function (p) {
      var d = el("div"); d.appendChild(el("strong", null, p[0])); d.appendChild(el("b", null, p[1])); d.appendChild(el("span", null, p[2])); pr.appendChild(d);
    });
    c.appendChild(pr);
    c.appendChild(el("p", "ot-all", T.all));
    var b = el("button", "btn-main", T.book); b.type = "button"; b.addEventListener("click", open); c.appendChild(b);
    box.appendChild(c);
  }

  function open() {
    if (document.querySelector(".sheet-bg")) return;
    var bg = el("div", "sheet-bg"), s = el("div", "sheet of");
    s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", T.fh);
    function close() { bg.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    var x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", T.close); x.addEventListener("click", close); s.appendChild(x);
    s.appendChild(el("h2", null, T.fh));
    s.appendChild(el("p", "sub", T.fp));

    var f = el("form"); f.noValidate = true;
    function field(label, input) { var l = el("label", null, label); l.htmlFor = input.id; f.appendChild(l); f.appendChild(input); return input; }
    var d = el("input"); d.type = "date"; d.id = "of-date"; d.required = true;
    var t = new Date(Date.now() + 864e5); d.min = t.toISOString().slice(0, 10);
    field(T.date, d);

    var n = 2;
    f.appendChild(el("label", null, T.ppl));
    var opts = el("div", "opts"); opts.setAttribute("role", "group"); opts.setAttribute("aria-label", T.ppl);
    var btns = [];
    for (var i = 1; i <= 6; i++) (function (k) {
      var o = el("button", "opt", String(k)); o.type = "button"; o.style.minWidth = "48px";
      o.addEventListener("click", function () { n = k; upd(); }); btns.push(o); opts.appendChild(o);
    })(i);
    f.appendChild(opts);

    var cabL = el("label", "chk"), cab = el("input"); cab.type = "checkbox";
    cabL.appendChild(cab); cabL.appendChild(document.createTextNode(T.cab)); cabL.style.marginTop = "14px"; f.appendChild(cabL);

    var nm = el("input"); nm.type = "text"; nm.id = "of-name"; nm.autocomplete = "given-name"; nm.maxLength = 60; field(T.name, nm);
    var ph = el("input"); ph.type = "tel"; ph.id = "of-phone"; ph.autocomplete = "tel"; ph.placeholder = "+"; ph.maxLength = 25; field(T.phone, ph);

    f.appendChild(el("label", null, T.via));
    var via = "Telegram", vo = el("div", "opts"), vb = [];
    ["Telegram", "WhatsApp"].forEach(function (m) {
      var o = el("button", "opt", m); o.type = "button";
      o.addEventListener("click", function () { via = m; upd(); }); vb.push(o); vo.appendChild(o);
    });
    f.appendChild(vo);

    var hp = el("input", "hp"); hp.type = "text"; hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true"); f.appendChild(hp);

    var sum = el("p", "sum"); sum.setAttribute("aria-live", "polite"); f.appendChild(sum);
    var go = el("button", "btn-main", T.send); go.type = "submit"; f.appendChild(go);
    var msg = el("p", "msg"); msg.setAttribute("role", "alert"); f.appendChild(msg);

    function upd() {
      btns.forEach(function (o, i) { o.setAttribute("aria-pressed", i + 1 === n ? "true" : "false"); });
      vb.forEach(function (o) { o.setAttribute("aria-pressed", o.textContent === via ? "true" : "false"); });
      cabL.style.display = n <= 2 ? "flex" : "none"; if (n > 2) cab.checked = false;
      sum.textContent = T.total + price(n) + " €";
    }
    upd();

    f.addEventListener("submit", function (e) {
      e.preventDefault(); msg.textContent = "";
      var phone = ph.value.replace(/[^\d+]/g, "");
      if (!d.value || !nm.value.trim() || phone.length < 8) { msg.textContent = T.need; return; }
      if (hp.value) { done(); return; }
      var data = { date: d.value, people: n, price: price(n), cabrio: cab.checked, name: nm.value.trim(), phone: phone, via: via, lang: UK ? "uk" : "ru", page: location.href };
      go.disabled = true; go.textContent = T.sending;
      if (!ENDPOINT) { fail(); return; }
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
        .then(done, fail);
    });
    function fail() {
      go.disabled = false; go.textContent = T.send; msg.textContent = T.err + " ";
      var a = el("a", null, T.tg); a.href = TG; msg.appendChild(a);
    }
    function done() {
      s.textContent = "";
      s.appendChild(el("h2", null, T.ok)); s.appendChild(el("p", "sub", T.okp));
      var b = el("button", "btn-main", T.close); b.type = "button"; b.addEventListener("click", close); s.appendChild(b); b.focus();
    }

    s.appendChild(f); bg.appendChild(s); document.body.appendChild(bg); d.focus();
  }

  function init() { var box = document.getElementById("ourtour"); if (box) card(box); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
