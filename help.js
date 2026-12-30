/* Двое на острове: кнопка «Сделаем за вас». Человек оставляет телефон, Виктор связывается и обсуждает,
   что забронировать и сколько это стоит. Заявка уходит туда же, куда заявки на авторский тур (почта и таблица). */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwWSW3b_JBXwRSuh2veCal_BtkfYe6LcTR-cn5C8jzsnsTkqzhj_QMSq4IM-uoxwwNk/exec";
  var TG = "https://t.me/goryashie_dvoenaostrove";
  var UK = (window.LANG || "ru") === "uk";
  var EN = window.LANG === "en";
  var T = EN ? {
    h: "We’ll do it for you",
    p: "Leave your phone number. Viktor will call or write, and together you’ll decide what to book and what it will cost. You don’t pay anything on this site.",
    need: "What do you need?", needs: ["Holiday", "Flights", "Hotel", "Car hire", "Insurance", "Excursions"],
    name: "Your name", phone: "Phone number with country code", via: "How should we contact you?", call: "Phone call",
    note: "Where and when would you like to go? (optional)", send: "Send request", sending: "Sending…",
    ok: "We’ve got your request!", okp: "Viktor will be in touch soon.",
    err: "That didn’t go through. Try again or write to us on Telegram.",
    bad: "Enter your name and a phone number with the country code.", close: "Close", tg: "Write on Telegram",
    pol: "We only use your phone number to answer this request.", pola: "Privacy policy"
  } : UK ? {
    h: "Зробимо за вас",
    p: "Залиште телефон. Віктор зателефонує або напише, і ви разом вирішите, що забронювати і скільки це коштуватиме. На сайті нічого платити не потрібно.",
    need: "Що потрібно", needs: ["Тур", "Квитки", "Готель", "Авто", "Страховка", "Екскурсії"],
    name: "Ваше ім'я", phone: "Телефон із кодом країни", via: "Як із вами зв'язатися", call: "Дзвінок",
    note: "Куди й коли хочете поїхати (необов'язково)", send: "Надіслати заявку", sending: "Надсилаємо…",
    ok: "Заявку прийнято!", okp: "Віктор зв'яжеться з вами найближчим часом.",
    err: "Не вдалося надіслати. Спробуйте ще раз або напишіть нам у Telegram.",
    bad: "Вкажіть ім'я та телефон із кодом країни.", close: "Закрити", tg: "Написати в Telegram",
    pol: "Телефон потрібен, лише щоб відповісти на заявку.", pola: "Політика конфіденційності"
  } : {
    h: "Сделаем за вас",
    p: "Оставьте телефон. Виктор позвонит или напишет, и вы вместе решите, что забронировать и сколько это будет стоить. На сайте ничего платить не нужно.",
    need: "Что нужно", needs: ["Тур", "Билеты", "Отель", "Машина", "Страховка", "Экскурсии"],
    name: "Ваше имя", phone: "Телефон с кодом страны", via: "Как с вами связаться", call: "Звонок",
    note: "Куда и когда хотите поехать (необязательно)", send: "Отправить заявку", sending: "Отправляем…",
    ok: "Заявка принята!", okp: "Виктор свяжется с вами в ближайшее время.",
    err: "Не получилось отправить. Попробуйте ещё раз или напишите нам в Telegram.",
    bad: "Укажите имя и телефон с кодом страны.", close: "Закрыть", tg: "Написать в Telegram",
    pol: "Телефон нужен, только чтобы ответить на заявку.", pola: "Политика конфиденциальности"
  };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var css = ".hb-bg{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(2,10,14,.74)}" +
    ".hb{position:relative;width:100%;max-width:560px;max-height:92vh;max-height:92dvh;overflow:auto;padding:24px 20px 28px;border-radius:18px 18px 0 0;background:#0a2230;color:#f3ecdf;border:1px solid rgba(243,236,223,.2);font:17px/1.5 \"Golos Text\",system-ui,-apple-system,\"Segoe UI\",sans-serif}" +
    ".hb h2{font:400 30px/1.15 \"Prata\",Georgia,serif;margin:0 44px 10px 0}.hb .hb-sub{margin:0 0 6px;color:#c4c6c2;font-size:16px}" +
    ".hb .hb-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border:0;border-radius:10px;background:none;color:#c4c6c2;font-size:28px;line-height:1;cursor:pointer}" +
    ".hb .hb-x:hover{color:#f3ecdf;background:rgba(243,236,223,.08)}" +
    ".hb label,.hb .hb-l{display:block;margin:18px 0 8px;font:500 12.5px/1.4 \"IBM Plex Mono\",ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#c4c6c2}" +
    ".hb input[type=text],.hb input[type=tel],.hb textarea{display:block;width:100%;min-height:50px;padding:10px 14px;border-radius:10px;border:1px solid rgba(243,236,223,.3);background:rgba(243,236,223,.06);color:#f3ecdf;font:inherit;font-size:17px}" +
    ".hb textarea{min-height:76px;resize:vertical}" +
    ".hb input:focus-visible,.hb textarea:focus-visible,.hb button:focus-visible{outline:2px solid #5fd0e8;outline-offset:2px}" +
    ".hb .hb-opts{display:flex;flex-wrap:wrap;gap:8px}" +
    ".hb .hb-o{min-height:44px;padding:0 15px;border-radius:999px;border:1px solid rgba(243,236,223,.25);background:rgba(243,236,223,.05);color:#f3ecdf;font:inherit;font-size:15.5px;cursor:pointer}" +
    ".hb .hb-o[aria-pressed=true]{background:#ffb65c;border-color:#ffb65c;color:#20140a;font-weight:600}" +
    ".hb .hb-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:22px;border:0;border-radius:10px;background:#ffb65c;color:#20140a;font:inherit;font-weight:600;cursor:pointer}" +
    ".hb .hb-go:hover{background:#ffc87f}.hb .hb-go:disabled{opacity:.6;cursor:default}" +
    ".hb .hb-msg{min-height:1.4em;margin:12px 0 0;color:#ffb65c;font-size:15px}.hb .hb-msg a{color:#f3ecdf}" +
    ".hb .hb-pol{margin:4px 0 0;font-size:14px;color:#c4c6c2}.hb .hb-pol a{color:#f3ecdf}" +
    ".hb .hb-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    "@media (min-width:700px){.hb-bg{align-items:center}.hb{border-radius:18px;padding:30px 30px 32px}}";
  var st = el("style"); st.textContent = css; document.head.appendChild(st);

  function open(from) {
    if (document.querySelector(".hb-bg")) return;
    var bg = el("div", "hb-bg"), s = el("div", "hb");
    s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", T.h);
    function close() { bg.remove(); document.removeEventListener("keydown", esc); if (from && from.focus) from.focus(); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    var x = el("button", "hb-x", "×"); x.type = "button"; x.setAttribute("aria-label", T.close); x.addEventListener("click", close); s.appendChild(x);
    s.appendChild(el("h2", null, T.h));
    s.appendChild(el("p", "hb-sub", T.p));

    var f = el("form"); f.noValidate = true;
    f.appendChild(el("p", "hb-l", T.need));
    var need = {}, no = el("div", "hb-opts"); no.setAttribute("role", "group"); no.setAttribute("aria-label", T.need);
    T.needs.forEach(function (n) {
      var o = el("button", "hb-o", n); o.type = "button"; o.setAttribute("aria-pressed", "false");
      o.addEventListener("click", function () { need[n] = !need[n]; o.setAttribute("aria-pressed", need[n] ? "true" : "false"); });
      no.appendChild(o);
    });
    f.appendChild(no);

    function field(label, input) { var l = el("label", null, label); l.htmlFor = input.id; f.appendChild(l); f.appendChild(input); return input; }
    var nm = el("input"); nm.type = "text"; nm.id = "hb-name"; nm.autocomplete = "given-name"; nm.maxLength = 60; field(T.name, nm);
    var ph = el("input"); ph.type = "tel"; ph.id = "hb-phone"; ph.autocomplete = "tel"; ph.placeholder = "+"; ph.maxLength = 25; field(T.phone, ph); dnPhone.load();

    f.appendChild(el("p", "hb-l", T.via));
    var via = "Telegram", vo = el("div", "hb-opts"), vb = []; vo.setAttribute("role", "group"); vo.setAttribute("aria-label", T.via);
    [["Telegram", "Telegram"], ["WhatsApp", "WhatsApp"], ["Звонок", T.call]].forEach(function (m) {
      var o = el("button", "hb-o", m[1]); o.type = "button";
      o.addEventListener("click", function () { via = m[0]; upd(); }); o._v = m[0]; vb.push(o); vo.appendChild(o);
    });
    f.appendChild(vo);
    function upd() { vb.forEach(function (o) { o.setAttribute("aria-pressed", o._v === via ? "true" : "false"); }); }
    upd();

    var note = el("textarea"); note.id = "hb-note"; note.maxLength = 500; note.rows = 2; field(T.note, note);
    var hp = el("input", "hb-hp"); hp.type = "text"; hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true"); f.appendChild(hp);

    var go = el("button", "hb-go", T.send); go.type = "submit"; f.appendChild(go);
    var msg = el("p", "hb-msg"); msg.setAttribute("role", "alert"); f.appendChild(msg);
    var pol = el("p", "hb-pol", T.pol + " "), pa = el("a", null, T.pola);
    pa.href = EN ? "/en/privacy.html" : UK ? "/ua/privacy.html" : "/privacy.html"; pa.target = "_blank"; pa.rel = "noopener"; pol.appendChild(pa); f.appendChild(pol);

    f.addEventListener("submit", function (e) {
      e.preventDefault(); msg.textContent = "";
      if (!nm.value.trim() || !ph.value.trim()) { msg.textContent = T.bad; (nm.value.trim() ? ph : nm).focus(); return; }
      if (hp.value) { done(); return; }
      if (dnAsk.full()) { msg.textContent = dnPhoneText.many; var ta = el("a", null, dnPhoneText.tg); ta.href = TG; msg.appendChild(ta); return; }
      go.disabled = true; go.textContent = T.sending; ph.removeAttribute("aria-invalid");
      dnPhone(ph.value, via).then(function (r) { if (r.ok) return post(r.num); go.disabled = false; go.textContent = T.send; msg.textContent = dnPhoneText[r.why]; ph.setAttribute("aria-invalid", "true"); ph.focus(); });
    });
    function post(phone) {
      var data = { t: "help", name: nm.value.trim(), phone: phone, via: via,
        need: T.needs.filter(function (n) { return need[n]; }).join(", "), note: note.value.trim(),
        lang: EN ? "en" : UK ? "uk" : "ru", page: location.pathname };
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
        .then(function () { dnAsk.add(); done(data); }, fail);
    }
    function fail() {
      go.disabled = false; go.textContent = T.send; msg.textContent = T.err + " ";
      var a = el("a", null, T.tg); a.href = TG; msg.appendChild(a);
    }
    function done(q) {
      s.textContent = "";
      if (q) {
        dnConfirm(s, { name: q.name, via: q.via, cls: "hb-go", sub: "hb-sub", what: (EN ? "“" + T.h + "”" : "«" + T.h + "»") + "" + (q.need ? ", " + q.need.toLowerCase() : "") });
        var c = el("button", "hb-o", T.close); c.type = "button"; c.style.marginTop = "16px"; c.addEventListener("click", close); s.appendChild(c); return;
      }
      s.appendChild(el("h2", null, T.ok)); s.appendChild(el("p", "hb-sub", T.okp));
      var b = el("button", "hb-go", T.close); b.type = "button"; b.addEventListener("click", close); s.appendChild(b); b.focus();
    }

    s.appendChild(f); bg.appendChild(s); document.body.appendChild(bg); nm.focus();
  }

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-help]");
    if (!a) return;
    ev.preventDefault(); open(a);
  });
})();
