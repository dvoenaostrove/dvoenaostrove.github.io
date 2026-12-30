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
  window.dnPhone.load = function () { load().catch(function () {}); };
  function sent() { try { return JSON.parse(localStorage.getItem("dn_ask") || "[]").filter(function (t) { return t > Date.now() - 864e5; }); } catch (e) { return []; } }
  window.dnAsk = { full: function () { return sent().length >= 2; }, add: function () { try { localStorage.setItem("dn_ask", JSON.stringify(sent().concat(Date.now()))); } catch (e) {} } };
})();
