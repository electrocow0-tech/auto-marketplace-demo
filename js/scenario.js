/* Экскурсия по прототипу: от поиска машины покупателем до «Что входит».
   Затемняет экран, подсвечивает нужный элемент и показывает рядом подсказку «что сделать сейчас».
   Запускается сразу после входа, выйти можно в любой момент. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, I = u.icon, E = u.esc;
  const $ = (id) => document.getElementById(id);
  const sc = () => App.ui.scn;
  const q = (sel) => document.querySelector(sel);
  const NEXT = () => ({ act: "scnNext", actLabel: "Дальше", pri: true });
  const sheetOpen = () => $("psheet").classList.contains("show");
  const modalOpen = () => $("modal").classList.contains("show");
  // телефон или компьютер не на том экране: подсказываем дорогу
  function phoneAt(tab, name) {
    if (App.ui.phone !== tab) return { sel: `#ptabs [data-tab="${tab}"]`, tip: `Откройте вкладку «${name}» на телефоне` };
    return null;
  }
  function deskAt(role, screen, name) {
    if (App.ui.deskRole !== role) return { sel: `#deskRoles [data-role="${role}"]`, tip: role === "admin" ? "Переключите компьютер на администратора" : "Переключите компьютер на дилера" };
    if (App.ui.desk !== screen) return { sel: `#side [data-nav="${screen}"]`, tip: `Откройте «${name}»` };
    return null;
  }
  const LOT = "kr1";
  const myReq = () => st.S.reqs.find((r) => r.mine && r.lot === LOT && r.dealer === st.ME);
  const myCar = () => { const r = myReq(); return r ? st.carOfReq(r.id) : null; };
  const synced = () => st.S.sync.runs.some((r) => r.fresh);

  // Каждый шаг: что показать (go) и подсказка для текущего состояния (hint → {sel, tip, act, actLabel})
  const STEPS = [
    { k: "intro", who: ["grid", "Знакомство"], t: "Прототип площадки и два варианта дизайна",
      p: "Слева компьютер: кабинет дилера или панель администратора. Справа телефон покупателя. Действие одной роли сразу видно у другой.",
      go: () => { App.go.desk("req", null, "dealer"); App.go.phone("cat"); }, manual: true,
      hint: () => Object.assign({ sel: "#designSw", tip: "Это прототип с двумя вариантами дизайна, переключатель вверху. Сравнить A и Б можно в любой момент, экскурсия не прервётся." }, NEXT()) },
    { k: "search", who: ["search", "Покупатель"], t: "Покупатель ищет машину в Корее",
      p: "Каталог лотов приходит из партнёрского API: вкладки стран, поиск по марке и модели, году, VIN или номеру лота.",
      go: () => App.go.phone("cat"),
      hint: () => {
        const t = App.tmp.cat;
        if (App.ui.phone !== "cat") return { sel: '#ptabs [data-tab="cat"]', tip: "Откройте каталог" };
        if (t.c !== "kr") return { sel: '#phoneView [data-hl="tab-kr"]', tip: "Откройте вкладку «Корея»." };
        if (!/glc/i.test(t.q)) return { sel: '#phoneView [data-hl="q"]', tip: "Введите в поиск «GLC» или заполните одной кнопкой.", act: "scnQ", actLabel: "Заполнить за меня" };
        return { sel: '#phoneView [data-hl="q-go"]', tip: "Нажмите «Найти»." };
      } },
    { k: "lot", who: ["car", "Покупатель"], t: "Расчёт под ключ и цены трёх дилеров",
      p: "В карточке лота ставка с аукциона, расчёт под ключ по статьям и цены дилеров площадки: покупатель сравнивает цену, срок и рейтинг.",
      go: () => { const t = App.tmp.cat; if (t.c !== "kr" || !/glc/i.test(t.qa)) { t.c = "kr"; t.q = t.qa = "GLC"; } App.go.phone(App.ui.phone === "lot" && App.ui.phoneP === LOT ? "lot" : "cat", App.ui.phone === "lot" ? LOT : null); },
      hint: () => {
        if (App.ui.phone !== "lot" || App.ui.phoneP !== LOT) {
          if (App.ui.phone !== "cat") return { sel: '#ptabs [data-tab="cat"]', tip: "Откройте каталог" };
          return { sel: `#phoneView [data-hl="lot-${LOT}"]`, tip: "Нашёлся Mercedes-Benz GLC 300 2021 года. Откройте лот." };
        }
        if (!App.tmp.calcOpen) return { sel: '#phoneView [data-hl="calc-open"]', tip: "Цена под ключ в Минске. Нажмите, чтобы увидеть статьи: ставка, сбор площадки, доставка, растаможка, услуги дилера." };
        return { sel: '#phoneView [data-hl="dl-d1"]', tip: "Три дилера дали свою цену под ключ. Выберите «Магистраль»: дешевле всех и выше рейтинг." };
      } },
    { k: "request", who: ["send", "Покупатель"], t: "Заявка выбранному дилеру",
      p: "Заявка уходит выбранному дилеру сразу, с уведомлением в его кабинет. Без звонков и пересылки ссылок в мессенджерах.",
      go: () => { App.tmp.pick[LOT] = "d1"; App.go.phone("lot", LOT); },
      hint: () => {
        if (App.ui.phone !== "lot" || App.ui.phoneP !== LOT) return { sel: '#ptabs [data-tab="cat"]', tip: "Вернитесь к лоту в каталоге" };
        if (!sheetOpen()) return { sel: '#phoneView [data-hl="req-btn"]', tip: "Нажмите «Оставить заявку»." };
        return { sel: '#psheet [data-hl="rq-send"]', tip: "Имя и телефон подставлены из профиля. Отправьте заявку." };
      } },
    { k: "offer", who: ["bell", "Дилер"], t: "У дилера новая заявка",
      p: "Андрей из «Магистрали» получил уведомление. Он берёт заявку в работу и отправляет предложение с ценой под ключ.",
      go: () => App.go.desk("req", null, "dealer"),
      hint: () => {
        const r = myReq(); if (!r || r.status === "offer" || r.status === "deal") return null;
        if (modalOpen()) {
          if (!App.tmp.of || !App.tmp.of.note.trim()) return { sel: '#modal [data-hl="of-note"]', tip: "Цена под ключ уже посчитана по статьям. Добавьте комментарий для покупателя.", act: "ofFill", actLabel: "Заполнить за меня" };
          return { sel: '#modal [data-hl="of-send"]', tip: "Отправьте предложение покупателю." };
        }
        const w = deskAt("dealer", "req", "Заявки"); if (w) return w;
        if (r.status === "new") return { sel: `#deskView [data-hl="rq-take-${r.id}"]`, tip: "Новая заявка от Алексея Новика. Нажмите «Взять в работу»." };
        return { sel: `#deskView [data-hl="rq-offer-${r.id}"]`, tip: "Теперь отправьте покупателю предложение." };
      } },
    { k: "confirm", who: ["check", "Покупатель"], t: "Покупатель подтверждает предложение",
      p: "Предложение пришло на телефон уведомлением. Покупатель видит цену, срок и комментарий дилера и подтверждает сделку.",
      go: () => App.go.phone("reqs"),
      hint: () => phoneAt("reqs", "Заявки") || { sel: '#phoneView [data-hl="offer-ok"]', tip: "Предложение «Магистрали» с ценой под ключ. Нажмите «Подтвердить»." } },
    { k: "status", who: ["truck", "Дилер"], t: "Дилер ведёт машину по статусам",
      p: "Машина появилась в «Моих машинах». Дилер отмечает этапы, а у покупателя сразу обновляется отслеживание.",
      go: () => { App.tmp.carsF = "all"; App.go.desk("cars", null, "dealer"); App.go.phone("track"); },
      hint: () => {
        const c = myCar(); if (!c || c.status >= 2) return null;
        const w = deskAt("dealer", "cars", "Машины"); if (w) return w;
        if (App.tmp.carsF !== "all" && App.tmp.carsF !== c.status) return { sel: '#deskView [data-act="carsF"][data-k="all"]', tip: "Покажите все машины" };
        return { sel: `#deskView [data-hl="car-next-${c.id}"]`, tip: c.status === 0 ? "Машину выкупили на аукционе. Нажмите «Куплена» и посмотрите на телефон справа." : "Машину погрузили в контейнер. Нажмите «В пути»." };
      } },
    { k: "fin", who: ["coin", "Дилер"], t: "Финансы по машине",
      p: "По каждой машине видны расходы по статьям и маржа дилера. Цифры считаются из тех же данных, что и цена для покупателя.",
      go: () => { const c = myCar(); App.go.desk("fin", c ? c.id : null, "dealer"); }, manual: true,
      hint: () => deskAt("dealer", "fin", "Финансы") || Object.assign({ sel: '#deskView [data-hl="fin-margin"]', tip: "Расходы: ставка, сбор, доставка, растаможка, свои расходы. Ниже маржа дилера и итог для клиента." }, NEXT()) },
    { k: "admin", who: ["sync", "Администратор"], t: "Администратор: каталог из API и дилеры",
      p: "Каталог обновляется из партнёрского API по расписанию: новые лоты добавляются, проданные снимаются. Здесь же дилеры и их тарифы.",
      go: () => App.go.desk("sync", null, "admin"),
      hint: () => {
        if (!synced()) {
          if (App.tmp.syncing) return null;
          return deskAt("admin", "sync", "Каталог и API") || { sel: '#deskView [data-hl="sync-btn"]', tip: "Нажмите «Синхронизировать сейчас»: прототип покажет, сколько лотов добавлено и снято." };
        }
        if (App.ui.deskRole !== "admin") return { sel: '#deskRoles [data-role="admin"]', tip: "Переключите компьютер на администратора" };
        return { sel: '#side [data-nav="dealers"]', tip: "Каталог обновлён, запись появилась в журнале. Откройте «Дилеры»." };
      } },
    { k: "end", who: ["spark", "Готово"], t: "Что входит в первую версию",
      p: "Вы прошли путь от поиска машины до сделки и доставки. В «Что входит» первая версия, следующий этап и опции на выбор.",
      go: () => { App.go.desk("included", null, "dealer"); App.go.phone("cat"); }, final: true, hint: () => null },
  ];
  const N = STEPS.length - 1;
  const ENTRY = { buyer: 1, dealer: 4, admin: 8 };

  // ---------- нижняя панель ----------
  function dock() {
    const s = sc(), el = $("dock");
    let h;
    if (!s.on) {
      h = `<div class="free"><span>Прототип для обсуждения. Данные вымышленные, курс условный: 1 USD = 3,25 BYN.</span><button class="btn sm" type="button" data-act="scnStart">${I("play")}Пройти экскурсию</button></div>`;
    } else {
      const step = STEPS[s.step], pct = Math.round((Math.min(s.step, N) / N) * 100);
      h = `<div class="stp" style="--p:${pct}"><span>${step.final ? I("check") : s.step + 1 + "/" + N}</span></div>
        <div class="txt"><h4><span class="tt">${E(step.t)}</span><span class="who">${I(step.who[0])}${E(step.who[1])}</span></h4><p>${E(step.p)}</p></div>
        <div class="acts">${step.final ? `<button class="btn pri" type="button" data-act="scnEnd">${I("check")}Завершить</button>` : `<button class="btn" type="button" data-act="scnShow">Показать, где</button>`}
          ${step.manual ? `<button class="btn pri" type="button" data-act="scnNext">Дальше</button>` : ""}
          ${step.final ? "" : `<button class="btn ghost" type="button" data-act="scnEnd" title="Выйти из экскурсии">${I("exit")}Выйти из экскурсии</button>`}</div>`;
    }
    if (el.dataset.k === (s.on ? "s" + s.step : "off")) { el.innerHTML = h; return; }
    el.dataset.k = s.on ? "s" + s.step : "off";
    el.classList.add("out");
    setTimeout(() => { el.innerHTML = h; el.classList.remove("out"); el.classList.add("pre"); void el.offsetHeight; el.classList.remove("pre"); }, 130);
  }

  // ---------- подсветка и подсказка ----------
  const spot = document.createElement("div"); spot.className = "spot";
  const coach = document.createElement("div"); coach.className = "coach"; coach.setAttribute("role", "status");
  document.body.append(spot, coach);
  let cur = null, curKey = "", curHtml = "", coachMode = "", scrolledFor = "";

  // ближайший прокручиваемый контейнер элемента (телефон, окно, шторка) или вся страница
  function scrollBox(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 2) return p;
    }
    return null;
  }
  function reveal(el) {
    const box = scrollBox(el), r = el.getBoundingClientRect();
    if (box) {
      const c = box.getBoundingClientRect();
      if (r.top < c.top + 16 || r.bottom > c.bottom - 16) box.scrollTo({ top: box.scrollTop + (r.top - c.top) - c.height * 0.3, behavior: "smooth" });
    }
    const r2 = el.getBoundingClientRect();
    if (r2.top < 70 || r2.bottom > innerHeight - 100) window.scrollTo({ top: scrollY + r2.top - innerHeight * 0.35, behavior: "smooth" });
  }
  // прокручиваем чуть позже: перерисовка экрана сначала возвращает прежнюю прокрутку
  function scrollToTarget(el, key) { if (scrolledFor === key) return; scrolledFor = key; setTimeout(() => { if (el.isConnected) reveal(el); }, 40); }

  // видимая часть элемента: обрезаем по всем предкам с overflow и по окну браузера
  function visible(el) {
    const r = el.getBoundingClientRect();
    let t = r.top, b = r.bottom, l = r.left, rt = r.right, box = null;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowY !== "visible" || cs.overflowX !== "visible") {
        const c = p.getBoundingClientRect();
        if (!box) box = c;
        t = Math.max(t, c.top); b = Math.min(b, c.bottom); l = Math.max(l, c.left); rt = Math.min(rt, c.right);
      }
    }
    t = Math.max(t, 0); b = Math.min(b, innerHeight);
    // видна только узкая полоска или ничего: считаем, что элемент за краем
    if (b - t < Math.min(28, r.height * 0.5)) {
      const c = box || { top: 0, bottom: innerHeight, left: 0, right: innerWidth };
      const clip = { top: Math.max(c.top, 0), bottom: Math.min(c.bottom, innerHeight), left: c.left, right: c.right };
      const dir = r.top + r.height / 2 < (clip.top + clip.bottom) / 2 ? "up" : "down";
      return { off: true, dir, clip };
    }
    return { off: false, r: { left: l, top: t, right: rt, bottom: b, width: rt - l, height: b - t } };
  }
  function setCoach(mode, dir) {
    const key = mode + (dir || "");
    if (coachMode === key) return;
    coachMode = key;
    coach.innerHTML = mode === "on" ? curHtml
      : `<i class="arw"></i><small>Шаг ${sc().step + 1} из ${N}</small><p>${dir === "up" ? "Нужный элемент выше. Прокрутите вверх или нажмите «Показать»." : "Нужный элемент ниже. Прокрутите вниз или нажмите «Показать»."}</p><div class="ca"><button class="btn sm pri" type="button" data-act="scnFocus">${I(dir === "up" ? "back" : "chevron")}Показать</button></div>`;
    const a = coach.querySelector(".ca .ic"); if (a && mode !== "on") a.style.transform = "rotate(90deg)";
  }
  function hide() { spot.classList.remove("show"); coach.classList.remove("show"); cur = null; curKey = ""; coachMode = ""; }
  function decorate() {
    const s = sc();
    if (!s.on || $("ov").classList.contains("show") || App.loginShown()) { hide(); return; }
    const step = STEPS[s.step], h = step && step.hint && step.hint();
    const el = h && q(h.sel);
    if (!el) { hide(); return; }
    const key = s.step + "|" + h.sel + "|" + h.tip;
    cur = el;
    if (key !== curKey) {
      curKey = key; coachMode = "";
      curHtml = `<i class="arw"></i><small>Шаг ${s.step + 1} из ${N} · ${E(step.who[1])}</small><p>${E(h.tip)}</p>${h.act ? `<div class="ca"><button class="btn sm${h.pri ? " pri" : ""}" type="button" data-act="${h.act}">${E(h.actLabel)}</button></div>` : ""}`;
      scrollToTarget(el, s.step + "|" + h.sel);
    }
    place(true);
  }
  let last = "";
  function place(force) {
    if (!cur || !cur.isConnected) { if (cur) decorate(); return; }
    const v = visible(cur);
    const sig = v.off ? "off" + v.dir + Math.round(v.clip.top) + Math.round(v.clip.left) : [v.r.left, v.r.top, v.r.width, v.r.height].map(Math.round).join(",");
    if (!force && sig === last) return;
    last = sig;
    const W = innerWidth, H = innerHeight, cw = Math.min(300, W - 24), gap = 16;
    coach.style.width = cw + "px";
    let side, x, y, ax, ay;
    if (v.off) {
      // элемент прокручен за край: снимаем затемнение, подсказка у края контейнера
      spot.classList.remove("show");
      setCoach("off", v.dir);
      const ch = coach.offsetHeight || 110, c = v.clip;
      x = (c.left + c.right) / 2 - cw / 2;
      if (v.dir === "up") { side = "b"; y = c.top + 12; } else { side = "t"; y = c.bottom - ch - 12; }
      ax = (c.left + c.right) / 2; ay = null;
    } else {
      setCoach("on");
      const r = v.r, pad = 6;
      Object.assign(spot.style, { transform: `translate3d(${r.left - pad}px,${r.top - pad}px,0)`, width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
      spot.classList.add("show");
      const ch = coach.offsetHeight || 110;
      if (r.left - cw - gap > 8) { side = "l"; x = r.left - cw - gap; y = r.top + r.height / 2 - ch / 2; }
      else if (r.right + cw + gap < W - 8) { side = "r"; x = r.right + gap; y = r.top + r.height / 2 - ch / 2; }
      else if (r.bottom + ch + gap < H - 8) { side = "b"; x = r.left + r.width / 2 - cw / 2; y = r.bottom + gap; }
      else { side = "t"; x = r.left + r.width / 2 - cw / 2; y = r.top - ch - gap; }
      ax = r.left + r.width / 2; ay = r.top + r.height / 2;
    }
    const ch = coach.offsetHeight || 110;
    // подсказка не должна заходить на нижнюю панель: там её кнопки не нажать
    const floor = Math.min(H, Math.max(200, $("dock").getBoundingClientRect().top));
    x = Math.max(8, Math.min(W - cw - 8, x)); y = Math.max(8, Math.min(floor - ch - 8, y));
    coach.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; coach.dataset.side = side;
    const arw = coach.querySelector(".arw");
    if (arw) {
      if (side === "l" || side === "r") { arw.style.top = Math.max(14, Math.min(ch - 26, ay - y - 6)) + "px"; arw.style.left = ""; }
      else { arw.style.left = Math.max(14, Math.min(cw - 26, ax - x - 6)) + "px"; arw.style.top = ""; }
    }
    coach.classList.add("show");
  }
  function loop() { if (App.ui && sc().on) place(false); requestAnimationFrame(loop); }
  addEventListener("resize", () => place(true));

  // ---------- шаги ----------
  let advT = 0;
  function goStep(i, delay) {
    clearTimeout(advT);
    const run = () => { sc().step = Math.min(i, N); App.saveUI(); dock(); STEPS[sc().step].go(); setTimeout(decorate, 420); setTimeout(() => check("enter"), 480); };
    if (delay) { hide(); advT = setTimeout(run, delay); } else run();
  }
  // выполнен ли шаг прямо сейчас; null: шаг закрывается кнопкой «Дальше»
  function stepDone(k) {
    const r = myReq(), c = myCar();
    if (k === "search") return App.tmp.cat.c === "kr" && /glc/i.test(App.tmp.cat.qa);
    if (k === "lot") return App.tmp.pick[LOT] === "d1" && App.ui.phone === "lot";
    if (k === "request") return !!r;
    if (k === "offer") return !!r && (r.status === "offer" || r.status === "deal");
    if (k === "confirm") return !!r && r.status === "deal";
    if (k === "status") return !!c && c.status >= 2;
    if (k === "admin") return synced() && App.ui.deskRole === "admin" && App.ui.desk === "dealers";
    return null;
  }
  const WAIT = { enter: 500, nav: 1300, searched: 1300, dealerPicked: 1500, reqSent: 2000, offerSent: 1900, dealConfirmed: 1900, carMoved: 2200 };
  function check(ev) {
    const s = sc(); if (!s.on) return;
    if (WAIT[ev]) {
      const done = stepDone(STEPS[s.step].k);
      if (done === true) { goStep(s.step + 1, WAIT[ev]); return; }
      if (done === false) clearTimeout(advT);
    }
    setTimeout(decorate, 60);
  }
  st.on("*", (ev) => { if (ev !== "change" && ev !== "push" && ev !== "dpush") check(ev); });
  // после любого клика или ввода пересчитываем подсказку (новое поле, открытое окно)
  document.addEventListener("click", () => { if (!App.ui || !sc().on) return; setTimeout(decorate, 40); setTimeout(() => sc().on && decorate(), 380); }, true);
  document.addEventListener("input", () => { if (App.ui && sc().on) setTimeout(decorate, 30); }, true);

  function start(entry) {
    App.closeOverlay();
    const s = sc(); s.on = true; s.step = 0; s.entry = ENTRY[entry] ? entry : "buyer";
    // экскурсия всегда начинается с исходных данных
    App.closeDesk(); App.closeSheet(); st.reset(); App.resetTmp(); scrolledFor = "";
    App.saveUI(); goStep(0);
  }
  function stop(silent) {
    clearTimeout(advT); const s = sc(); s.on = false; App.saveUI(); dock(); hide();
    if (!silent) App.toast("Экскурсия закрыта. Запустить снова можно кнопкой «Экскурсия» вверху", "info");
  }
  // вход дилером: заявка покупателя уже пришла, начинаем с кабинета
  function fromIntro() {
    const e = sc().entry;
    if (e === "dealer" && !myReq()) { App.tmp.cat = { c: "kr", q: "GLC", qa: "GLC" }; App.tmp.pick[LOT] = "d1"; st.sendRequest(LOT, "d1", "Звонок", ""); App.go.phone("reqs"); }
    goStep(ENTRY[e] || 1);
  }

  Object.assign(App.acts, {
    scnStart: () => start(sc().entry || "buyer"),
    scnOpen: () => { if (sc().on) { scrolledFor = ""; STEPS[sc().step].go(); setTimeout(decorate, 420); } else start(sc().entry || "buyer"); },
    scnShow: () => { scrolledFor = ""; STEPS[sc().step].go(); setTimeout(decorate, 420); },
    scnFocus: () => { if (cur) reveal(cur); },
    scnNext: () => { if (sc().step === 0) fromIntro(); else goStep(sc().step + 1); },
    scnQ: () => { App.tmp.cat.q = "GLC"; App.refresh(true); setTimeout(decorate, 60); },
    scnEnd: () => { const fin = STEPS[sc().step].final; stop(fin); if (fin) App.toast("Спасибо! Дальше можно осматриваться самостоятельно", "check"); },
  });

  App.scenario = {
    init() { dock(); setTimeout(decorate, 300); requestAnimationFrame(loop); },
    render: dock, decorate, check, start, stop,
    onNav() { check("nav"); },
    isStep: (k) => sc().on && STEPS[sc().step] && STEPS[sc().step].k === k,
  };
})(window.App);
