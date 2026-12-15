/* Оболочка: вход без пароля, роли, два варианта дизайна, плавная смена экранов, окна, уведомления, запуск. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, $ = (id) => document.getElementById(id);
  const UIKEY = "am-ui-v1", THEMEKEY = "am-theme";
  const DEF = { deskRole: "dealer", desk: "req", deskP: null, phoneRole: "buyer", phone: "cat", phoneP: null, logged: false, scn: { on: false, step: 0, entry: "buyer" } };
  function loadUI() { try { const v = JSON.parse(localStorage.getItem(UIKEY) || "null"); if (v && v.desk && v.scn) return v; } catch (e) { /* нет хранилища */ } return {}; }
  const ui = (App.ui = Object.assign(JSON.parse(JSON.stringify(DEF)), loadUI()));
  App.saveUI = () => { try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (e) { /* без сохранения */ } };
  const TMP0 = () => ({ cat: { c: "us", q: "", qa: "" }, pick: {}, gal: {}, calcOpen: false, rqf: null, of: null, reqF: "all", carsF: "all", prF: "all", syncing: false });
  App.tmp = TMP0();
  App.resetTmp = () => { App.tmp = TMP0(); };

  // ===== два варианта дизайна: класс на <html>, выбор хранится в браузере =====
  App.theme = () => (document.documentElement.classList.contains("tB") ? "B" : "A");
  function setTheme(t) {
    const h = document.documentElement;
    h.classList.toggle("tA", t !== "B"); h.classList.toggle("tB", t === "B");
    try { localStorage.setItem(THEMEKEY, t); } catch (e) { /* без сохранения */ }
    document.querySelectorAll("[data-act=theme]").forEach((b) => { b.classList.toggle("on", b.dataset.t === t); b.setAttribute("aria-pressed", b.dataset.t === t); });
    if (App.scenario) setTimeout(App.scenario.decorate, 60);
  }

  // ===== каталог опций (без цен) =====
  App.OPT = {
    customs: { icon: "calc", t: "Калькулятор растаможки по правилам РБ", s: "Точная пошлина по возрасту, объёму и типу двигателя.",
      d: "Растаможка считается по действующим правилам Беларуси: возраст машины, объём и тип двигателя, льготы. Покупатель видит точную сумму в карточке лота, дилер в своём расчёте." },
    container: { icon: "ship", t: "Отслеживание контейнера по данным перевозчика", s: "Этапы обновляются сами, без ручных отметок.",
      d: "Номер контейнера подтягивает данные перевозчика: погрузка, выход из порта, прибытие в Клайпеду. Покупатель и дилер видят положение машины без звонков и ручных отметок." },
    reviews: { icon: "star", t: "Рейтинг и отзывы дилеров", s: "Отзывы после выдачи машины, рейтинг в сравнении цен.",
      d: "После выдачи машины покупатель оставляет отзыв. Рейтинг дилера считается по отзывам и срокам, показывается в сравнении цен. Отзывы проходят модерацию." },
    chat: { icon: "chat", chat: true, t: "Чат покупателя с дилером", s: "Вопросы по лоту прямо в заявке.",
      d: "Покупатель пишет дилеру прямо из заявки, дилер отвечает из кабинета. История переписки хранится в заявке, администратор может подключиться при споре." },
    app: { icon: "phone", t: "Мобильное приложение", s: "iOS и Android с push-уведомлениями.",
      d: "Приложение для покупателя: каталог, избранное, заявки и отслеживание с push-уведомлениями. Делается на основе мобильной версии сайта." },
    credit: { icon: "card", t: "Кредит и лизинг", s: "Заявка в банк или лизинговую компанию из карточки лота.",
      d: "Покупатель рассчитывает платёж и отправляет заявку партнёру прямо из карточки лота. Дилер видит, что покупка идёт в кредит или лизинг." },
  };
  function optHtml(k) {
    const o = App.OPT[k]; if (!o) return "";
    const chat = o.chat ? `<div class="chat-prev"><div class="bub">Можно посмотреть отчёт по VIN до покупки?<small>Алексей · покупатель</small></div><div class="bub me">Да, пришлю в течение часа<small>«Магистраль» · дилер</small></div></div>` : "";
    return `<div class="mh"><div class="mi">${u.icon(o.icon)}</div><div><h2>${u.esc(o.t)}</h2><span class="opt" style="margin-top:6px">${u.icon("spark")}<span class="ol">Дополнительная опция</span></span></div><button class="x" type="button" data-act="closeAny" aria-label="Закрыть">${u.icon("x")}</button></div><p>${u.esc(o.d)}</p>${chat}<div class="note">Не входит в первую версию. Добавляется по вашему выбору сразу или следующим этапом.</div>`;
  }

  // ===== плавная смена содержимого =====
  const TM = new Map();
  const navAt = { desk: 0, phone: 0 };
  function swap(view, html, scroller, after) {
    clearTimeout(TM.get(view));
    view.classList.add("out");
    TM.set(view, setTimeout(() => {
      view.innerHTML = html;
      if (scroller) scroller.scrollTop = 0;
      view.classList.remove("out"); view.classList.add("pre");
      void view.offsetHeight;
      if (after) after();
      view.classList.remove("pre");
    }, 130));
  }
  function put(view, html, after) { view.innerHTML = html; if (after) after(); }

  const ROLE = {
    dealer: () => ({ name: "Андрей Ковалёв", role: "Менеджер «Магистрали»" }),
    admin: () => ({ name: "Елена Гринь", role: "Администратор площадки" }),
  };
  function setOn(sel, val) { document.querySelectorAll(sel).forEach((b) => b.classList.toggle("on", b.dataset.role === val)); }
  function chrome() {
    $("deskUrl").innerHTML = u.icon("lock") + "<span>" + (ui.deskRole === "admin" ? "admin" : "dealer") + ".automarket.by" + u.NB + "/" + u.NB + u.esc(App.D.title(ui.desk)) + "</span>";
    $("deskWho").textContent = ROLE[ui.deskRole]().name;
    setOn("#deskRoles button", ui.deskRole);
    const n = st.newReqs();
    $("dealerDot").classList.toggle("show", n > 0 && ui.deskRole !== "dealer");
  }
  function decorate() { if (App.scenario) App.scenario.decorate(); }

  function renderSide(anim) { const h = App.D.side(ui.deskRole, ui.desk, ROLE[ui.deskRole]()); anim ? swap($("side"), h, null) : put($("side"), h); }
  function renderDesk(anim) {
    if (!App.D.screens[ui.desk]) { ui.desk = App.D.homeOf(ui.deskRole); ui.deskP = null; }
    let h; try { h = App.D.screens[ui.desk](ui.deskP); } catch (e) { console.error(e); ui.desk = App.D.homeOf(ui.deskRole); ui.deskP = null; h = App.D.screens[ui.desk](); }
    anim ? swap($("deskView"), h, $("deskScroll"), decorate) : put($("deskView"), h, decorate);
    chrome();
  }
  function renderPhone(anim) {
    if (!App.P.screens[ui.phone]) { ui.phone = App.P.homeOf(); ui.phoneP = null; }
    if ((ui.phone === "reqs" || ui.phone === "track") && st.unread().length) st.readNotes();
    let h; try { h = App.P.screens[ui.phone](ui.phoneP); } catch (e) { console.error(e); ui.phone = App.P.homeOf(); ui.phoneP = null; h = App.P.screens[ui.phone](); }
    $("ptabs").innerHTML = App.P.tabs(ui.phoneRole, ui.phone);
    $("phoneScroll").parentElement.dataset.scr = ui.phone;
    anim ? swap($("phoneView"), h, $("phoneScroll"), decorate) : put($("phoneView"), h, decorate);
    chrome();
  }
  // force: перерисовать сразу, даже если в поле стоит курсор (нажата кнопка рядом)
  App.refresh = function (force) {
    const now = Date.now();
    const typing = (root) => { const a = document.activeElement; return !force && a && a.closest && a.closest(root) && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"); };
    if (force || now - navAt.desk > 320) { if (!typing("#deskView")) { const sc = $("deskScroll").scrollTop; renderDesk(false); $("deskScroll").scrollTop = sc; } }
    if (force || now - navAt.phone > 320) { if (!typing("#phoneView")) { const sc = $("phoneScroll").scrollTop; renderPhone(false); $("phoneScroll").scrollTop = sc; } }
    renderSide(false); chrome();
  };

  App.go = {
    desk(screen, p, role) {
      closeDesk();
      const roleChanged = role && role !== ui.deskRole;
      if (roleChanged) { ui.deskRole = role; $("dpush").classList.remove("show"); }
      ui.desk = screen; ui.deskP = p == null || p === "" ? null : p; navAt.desk = Date.now(); App.saveUI();
      renderDesk(true); renderSide(!!roleChanged);
      if (App.scenario) App.scenario.onNav();
    },
    phone(screen, p) {
      closeSheet();
      if (screen === "reqs" || screen === "track") $("push").classList.remove("show");
      if (screen === "lot" && (ui.phone !== "lot" || ui.phoneP !== p)) App.tmp.calcOpen = false;
      ui.phone = screen; ui.phoneP = p == null || p === "" ? null : p; navAt.phone = Date.now(); App.saveUI();
      renderPhone(true);
      if (App.scenario) App.scenario.onNav();
    },
  };

  // ===== окна: содержимое строкой или функцией =====
  const W = { drawer: null, modal: null, sheet: null, ov: null };
  const html = (k, h) => { W[k] = typeof h === "function" ? h : null; return typeof h === "function" ? h() : h; };
  function openDesk(kind, h, keep) {
    const el = $(kind), other = kind === "drawer" ? $("modal") : $("drawer");
    const body = html(kind, h);
    if (keep && el.classList.contains("show")) { const sc = el.scrollTop; el.innerHTML = body; el.scrollTop = sc; decorate(); return; }
    other.classList.remove("show"); el.innerHTML = body; el.scrollTop = 0;
    requestAnimationFrame(() => { el.classList.add("show"); $("deskDim").classList.add("show"); decorate(); });
  }
  function closeDesk() { $("drawer").classList.remove("show"); $("modal").classList.remove("show"); $("deskDim").classList.remove("show"); W.drawer = W.modal = null; }
  App.drawer = (h, keep) => openDesk("drawer", h, keep);
  App.modal = (h, keep) => openDesk("modal", h, keep);
  App.closeDesk = closeDesk;
  App.sheet = (h, keep) => {
    const s = $("psheet"), body = '<div class="grab"></div>' + html("sheet", h);
    if (keep && s.classList.contains("show")) { const sc = s.scrollTop; s.innerHTML = body; s.scrollTop = sc; decorate(); return; }
    s.innerHTML = body; s.scrollTop = 0; requestAnimationFrame(() => { s.classList.add("show"); $("pdim").classList.add("show"); decorate(); });
  };
  function closeSheet() { $("psheet").classList.remove("show"); $("pdim").classList.remove("show"); W.sheet = null; }
  App.closeSheet = closeSheet;
  App.overlay = (h) => { $("ovCard").innerHTML = html("ov", h); $("ov").classList.add("show"); };
  App.closeOverlay = () => { $("ov").classList.remove("show"); W.ov = null; };
  let toastT = 0;
  App.toast = (text, ic) => { const t = $("toast"); t.innerHTML = u.icon(ic || "check") + "<span>" + u.esc(text) + "</span>"; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200); };
  App.opt = (k, inPhone) => (inPhone ? App.sheet(() => optHtml(k).replace('data-act="closeAny"', 'data-act="closeSheet"')) : App.modal(() => optHtml(k)));

  // ===== уведомления: телефон покупателя и кабинет дилера =====
  let pushT = 0, dpushT = 0;
  function showPush(n) {
    const p = $("push");
    p.dataset.k = n.k;
    p.innerHTML = `<span class="mk">${App.h.logo()}</span><div><b>Автомаркетплейс</b><p>${u.esc(n.text)}</p></div><small>сейчас</small>`;
    p.classList.remove("show"); void p.offsetWidth; p.classList.add("show");
    clearTimeout(pushT); pushT = setTimeout(() => p.classList.remove("show"), 6000);
  }
  function showDPush(r) {
    const p = $("dpush"), l = st.lot(r.lot);
    p.innerHTML = `<span class="mk">${u.icon("bell")}</span><div><b>Новая заявка · ${u.esc(r.buyer)}</b><p>${u.esc(st.title(l))} · ${u.usd(r.price)} под ключ</p></div><small>сейчас</small>`;
    p.classList.remove("show"); void p.offsetWidth; p.classList.add("show");
    clearTimeout(dpushT); dpushT = setTimeout(() => p.classList.remove("show"), 7000);
  }
  st.on("push", (n) => { if (ui.phone !== "reqs" && ui.phone !== "track") showPush(n); });
  st.on("dpush", (r) => { if (ui.deskRole === "dealer") showDPush(r); chrome(); });

  // ===== экран входа: без логина и пароля =====
  function showLogin(instant) {
    const l = $("login");
    if (instant) { l.classList.add("show", "now"); requestAnimationFrame(() => l.classList.remove("now")); } else l.classList.add("show");
    l.setAttribute("aria-hidden", "false");
  }
  function hideLogin() { const l = $("login"); l.classList.remove("show"); l.setAttribute("aria-hidden", "true"); }
  App.loginShown = () => $("login").classList.contains("show");

  // ===== обработчики =====
  const acts = (App.acts = Object.assign(App.acts || {}, {
    deskRole: (d) => { if (d.role !== ui.deskRole) App.go.desk(App.D.homeOf(d.role), null, d.role); },
    d: (d) => App.go.desk(d.s, d.p || null, d.role || null),
    p: (d) => App.go.phone(d.s, d.p || null),
    theme: (d) => setTheme(d.t),
    login: (d) => { hideLogin(); ui.logged = true; App.saveUI(); if (App.scenario) setTimeout(() => App.scenario.start(d.as), 260); },
    closeDesk: () => closeDesk(),
    closeSheet: () => closeSheet(),
    closeAny: () => { closeDesk(); closeSheet(); App.closeOverlay(); },
    opt: (d, el) => App.opt(d.k, !!el.closest(".screen")),
    toast: (d) => App.toast(d.t, d.i),
    pushOpen: () => { const k = $("push").dataset.k; $("push").classList.remove("show"); App.go.phone(k === "track" ? "track" : "reqs"); },
    dpushOpen: () => { $("dpush").classList.remove("show"); App.go.desk("req", null, "dealer"); },
    reset: () => App.overlay(() => `<span class="opt">${u.icon("refresh")}<span class="ol">Сброс</span></span><h2>Начать демо заново?</h2><p>Все изменения, которые вы сделали в прототипе, пропадут, данные вернутся к исходным. Откроется экран входа.</p><div class="of"><button class="btn pri lg" type="button" data-act="resetYes">Сбросить</button><button class="btn lg" type="button" data-act="closeAny">Отмена</button></div>`),
    resetYes: () => {
      App.closeOverlay(); closeDesk(); closeSheet(); $("push").classList.remove("show"); $("dpush").classList.remove("show");
      if (App.scenario) App.scenario.stop(true);
      st.reset(); Object.assign(ui, JSON.parse(JSON.stringify(DEF))); App.tmp = TMP0();
      App.saveUI(); renderSide(true); renderDesk(true); renderPhone(true); chrome();
      if (App.scenario) App.scenario.render();
      showLogin(false);
    },
  }));
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]"); if (!el) return;
    const fn = acts[el.dataset.act]; if (!fn) return;
    e.preventDefault(); fn(el.dataset, el, e);
  });
  document.addEventListener("input", (e) => {
    const el = e.target.closest("[data-in]"); if (!el) return;
    const fn = App.ins && App.ins[el.dataset.in]; if (fn) fn(el.value, el, e);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDesk(); closeSheet(); App.closeOverlay(); }
    if (e.key === "Enter") { const el = e.target.closest && e.target.closest("[data-enter]"); if (el) { e.preventDefault(); const b = document.querySelector(el.dataset.enter); if (b && !b.disabled) b.click(); } }
  });

  // изменения данных → мягкая перерисовка
  let refT = 0;
  st.on("change", () => { clearTimeout(refT); refT = setTimeout(() => App.refresh(), 0); });

  // часы в строке состояния
  function clock() { const d = new Date(); $("clock").textContent = d.getHours() + ":" + u.pad(d.getMinutes()); }
  clock(); setInterval(clock, 20000);

  // ===== запуск =====
  $("brandMark").innerHTML = App.h.logo();
  document.querySelectorAll(".lg-slot").forEach((x) => { x.innerHTML = App.h.logo(); });
  setTheme(App.theme());
  renderSide(false); renderDesk(false); renderPhone(false); chrome();
  if (!ui.logged) showLogin(true);
  if (App.scenario) App.scenario.init();
  // показываем страницу, когда готовы и шрифты, и интерфейс: без пустых кнопок и сдвигов
  window.__ar = 1; if (window.__fr) document.documentElement.classList.remove("fl");
})(window.App);
