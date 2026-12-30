/* Двое на острове: проверка телефона в заявках. База номеров (phone-lib.js) грузится, только когда открыли форму.
   dnPhone(номер, куда) -> Promise {ok, num, why}; why: code (нет кода страны), bad (такого номера не бывает), land (городской, а писать хотят в мессенджер).
   dnAsk: не больше двух заявок в сутки с одного устройства. */
(function () {
  var L = window.LANG || "ru", src = document.currentScript && document.currentScript.src, lib = null;
  window.dnPhoneText = L === "en" ? {
    code: "Add the country code, starting with +. For example, +44 for the UK or +49 for Germany.",
    bad: "This phone number doesn’t exist. Please check the digits.",
    land: "This is a landline. For Telegram or WhatsApp, please enter a mobile number.",
    many: "You’ve already sent two requests today. We’ll reply soon. If it’s urgent, ", tg: "message us on Telegram"
  } : L === "uk" ? {
    code: "Додайте код країни, починаючи з +. Наприклад, +380 для України або +49 для Німеччини.",
    bad: "Такого номера не існує. Перевірте, будь ласка, цифри.",
    land: "Це міський номер. Для Telegram або WhatsApp вкажіть, будь ласка, мобільний.",
    many: "Сьогодні ви вже надіслали дві заявки. Ми скоро відповімо. Якщо терміново, ", tg: "напишіть нам у Telegram"
  } : {
    code: "Добавьте код страны, начиная с +. Например, +49 для Германии или +48 для Польши.",
    bad: "Такого номера не существует. Проверьте, пожалуйста, цифры.",
    land: "Это городской номер. Для Telegram или WhatsApp укажите, пожалуйста, мобильный.",
    many: "Сегодня вы уже отправили две заявки. Мы скоро ответим. Если срочно, ", tg: "напишите нам в Telegram"
  };
  function load() {
    return lib || (lib = new Promise(function (ok, no) {
      if (window.libphonenumber) return ok(window.libphonenumber);
      var s = document.createElement("script"); s.src = (src || "/phone.js").replace(/phone\.js.*$/, "phone-lib.js?v=1");
      s.onload = function () { window.libphonenumber ? ok(window.libphonenumber) : no(); }; s.onerror = function () { lib = null; no(); };
      document.head.appendChild(s); setTimeout(no, 9000);
    }));
  }
  function parse(P, n) { try { return P.parsePhoneNumberFromString(n) || null; } catch (e) { return null; } }
  window.dnPhone = function (v, via) {
    var n = String(v || "").trim().replace(/\(0\)/g, "").replace(/[^\d+]/g, "").replace(/^00/, "+"), plus = n.charAt(0) === "+";
    n = (plus ? "+" : "") + n.replace(/\+/g, "");
    return load().then(function (P) {
      var p = parse(P, plus ? n : "+" + n);
      if (!plus && !(p && p.isValid())) return { ok: false, why: "code" };
      if (!p || !p.isValid()) return { ok: false, why: "bad" };
      if (via !== "Звонок" && p.getType() === "FIXED_LINE") return { ok: false, why: "land" };
      return { ok: true, num: p.number };
    }, function () {               /* база не загрузилась: не теряем настоящего клиента, проверяем только длину */
      return !plus ? { ok: false, why: "code" } : /^\+[1-9]\d{8,14}$/.test(n) ? { ok: true, num: n } : { ok: false, why: "bad" };
    });
  };
  /* последний шаг заявки: человек пишет Виктору из своего мессенджера, так видно, что номер настоящий. Заявка уходит только по нажатию этой кнопки (решение Виктора от 30.12.2026).
     dnConfirm(окно, {name, what, via, cls, sub, send}); send() -> Promise отправки */
  var C = L === "en" ? {
    h: "One last step", p: "Press the button to send your request. A chat with Viktor will open with a ready-made message: send it, and he will reply right there.",
    b: "Confirm in ", n: "Your request won’t be sent without this step.",
    h2: "Your request has been sent", p2: "Now send the ready-made message in the chat, and Viktor will reply right there.", n2: "The chat didn’t open? Press the button again. Viktor already has your request.",
    e: "We couldn’t send the request. Send the message in the chat or press the button again.",
    m: function (o) { return "Hello Viktor! This is " + o.name + ". I confirm my request: " + o.what + "."; }
  } : L === "uk" ? {
    h: "Залишився один крок", p: "Натисніть кнопку, щоб надіслати заявку. Відкриється чат з Віктором і готовим повідомленням: надішліть його, і він відповість вам там же.",
    b: "Підтвердити в ", n: "Без цього кроку заявка не надійде.",
    h2: "Заявку надіслано", p2: "Тепер надішліть готове повідомлення в чаті, і Віктор відповість вам там же.", n2: "Чат не відкрився? Натисніть кнопку ще раз. Заявка вже у Віктора.",
    e: "Не вдалося надіслати заявку. Надішліть повідомлення в чаті або натисніть кнопку ще раз.",
    m: function (o) { return "Вітаю, Вікторе! Це " + o.name + ". Підтверджую заявку: " + o.what + "."; }
  } : {
    h: "Остался один шаг", p: "Нажмите кнопку, чтобы отправить заявку. Откроется чат с Виктором и готовым сообщением: отправьте его, и он ответит вам там же.",
    b: "Подтвердить в ", n: "Без этого шага заявка не отправится.",
    h2: "Заявка отправлена", p2: "Теперь отправьте готовое сообщение в чате, и Виктор ответит вам там же.", n2: "Чат не открылся? Нажмите кнопку ещё раз. Заявка уже у Виктора.",
    e: "Не получилось отправить заявку. Отправьте сообщение в чате или нажмите кнопку ещё раз.",
    m: function (o) { return "Здравствуйте, Виктор! Это " + o.name + ". Подтверждаю заявку: " + o.what + "."; }
  };
  window.dnConfirm = function (box, o) {
    var t = encodeURIComponent(C.m(o).replace(/\.\.$/, ".")), num = ["351", "912", "459", "584"].join("");
    function add(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; box.appendChild(e); return e; }
    var h = add("h2", "", C.h), p = add("p", o.sub, C.p), first = null, note, state = 0;   /* 0 не отправлена, 1 отправляется, 2 отправлена */
    p.setAttribute("role", "status");
    function send() {
      if (state) return; state = 1;
      o.send().then(function () { state = 2; dnAsk.add(); h.textContent = C.h2; p.textContent = C.p2; note.textContent = C.n2; }, function () { state = 0; p.textContent = C.e; });
    }
    (o.via === "WhatsApp" || o.via === "Telegram" ? [o.via] : ["WhatsApp", "Telegram"]).forEach(function (v) {
      var a = add("a", o.cls, C.b + v); a.href = v === "WhatsApp" ? "https://wa.me/" + num + "?text=" + t : "https://t.me/+" + num + "?text=" + t;
      a.target = "_blank"; a.rel = "noopener"; a.style.cssText = "text-decoration:none;margin-top:16px"; a.addEventListener("click", send); first = first || a;
    });
    note = add("p", o.sub, C.n); note.style.margin = "14px 0 0"; first.focus();
  };
  window.dnPhone.load = function () { load().catch(function () {}); };
  function sent() { try { return JSON.parse(localStorage.getItem("dn_ask") || "[]").filter(function (t) { return t > Date.now() - 864e5; }); } catch (e) { return []; } }
  window.dnAsk = { full: function () { return sent().length >= 2; }, add: function () { try { localStorage.setItem("dn_ask", JSON.stringify(sent().concat(Date.now()))); } catch (e) {} } };
})();
