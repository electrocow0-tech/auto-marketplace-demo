/* Экраны компьютера: кабинет дилера и панель администратора площадки. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, I = u.icon, E = u.esc;

  // ===== общие кусочки разметки (ими пользуется и телефон) =====
  const h = (App.h = {
    // логотип: у варианта A две полосы, у варианта Б чёрный квадрат с молнией; виден нужный по теме
    // логотип: у A гранатовый квадрат с аркой, у Б красный ромб; виден нужный по теме
    logo: () => `<span class="lg" aria-hidden="true"><svg class="lgA" viewBox="0 0 34 34"><rect x="1" y="1" width="32" height="32" rx="10" fill="#C9353D"/><path d="M8 22.5c2.4-6.8 5.6-10.5 9-10.5s6.6 3.7 9 10.5" fill="none" stroke="#EEEBE4" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="22.5" r="2.4" fill="#EEEBE4"/></svg><svg class="lgB" viewBox="0 0 36 36"><path class="lgf" d="M4 9a5 5 0 0 1 5-5h12.2a5 5 0 0 1 3.6 1.5l7.2 7.4a5 5 0 0 1 0 7L21 31a5 5 0 0 1-7.1 0L5.5 22.6A5 5 0 0 1 4 19z" fill="#E8202F"/><circle cx="11.5" cy="11.5" r="3" fill="#FFD12E"/><path class="lgs" d="M11 22.5l3.2-7.5h1.6l3.2 7.5M12.3 19.7h5.4" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`,
    // доля статьи в полосе расходов: без разноцветных полос, только тёмный, серые и акцент
    segbar: (parts) => { const t = parts.reduce((a, x) => a + x, 0); return `<span class="segbar" aria-hidden="true">${parts.map((x, i) => `<i class="s${i + 1}" style="width:${((x / t) * 100).toFixed(1)}%"></i>`).join("")}</span>`; },
    // этапы горизонтально: для кабинета
    hsteps: (c) => `<ol class="hst">${st.STAGES.map((s, i) => { const k = i < c.status ? "done" : i === c.status ? "cur" : "next"; const at = i === 0 ? "" : c.at[i - 1] || u.dShort(st.TODAY);
      return `<li class="${k}"><i>${I(k === "done" ? "check" : s.ic)}</i><b>${E(s.s)}</b><small>${k === "next" ? "план " + u.dShort(u.addDays(st.TODAY, [0, 3, 8, 44, 48][i])) : at || "сейчас"}</small></li>`; }).join("")}</ol>`,
    img: (p, cls) => `<img class="${cls || "phx"}" src="img/${E(p)}.jpg" alt="" width="640" height="480" decoding="async">`,
    auc: (name) => `<span class="auc">${E(name)}</span>`,
    pr: (n, cls) => `<span class="pr${cls ? " " + cls : ""}"><b>${u.usd(n)}</b><small>${u.byn(n)}</small></span>`,
    carSt: (i) => { const s = st.STAGES[i]; return `<span class="st" data-s="${s.k}">${I(s.ic)}<span>${E(s.s)}</span></span>`; },
    reqSt: (k) => `<span class="st" data-s="r-${k}">${I({ new: "bell", work: "clock", offer: "send", deal: "check" }[k])}<span>${E(st.REQ_ST[k])}</span></span>`,
    miles: (l) => (l.mi ? u.groups(l.mi) + " mi" : u.groups(l.km) + " км"),
    milesAlt: (l) => (l.mi ? "≈ " + u.groups(Math.round(l.mi * 1.609 / 100) * 100) + " км" : "≈ " + u.groups(Math.round(l.km / 1.609 / 100) * 100) + " mi"),
    optBtn: (k, label) => `<button class="opt" type="button" data-act="opt" data-k="${k}">${I((App.OPT[k] || {}).icon || "spark")}<span class="ol">${E(label)}</span><i>опция</i></button>`,
    // этапы доставки: пройденный серый с галочкой, текущий красный, будущий контуром
    timeline: (c, hl) => `<ol class="tl"${hl ? ` data-hl="${hl}"` : ""}>${st.STAGES.map((s, i) => {
      const k = i < c.status ? "done" : i === c.status ? "cur" : "next";
      const at = i === 0 ? "" : c.at[i - 1] || u.dShort(st.TODAY);
      const when = i === c.status ? (at ? "с " + at : "сейчас") : i < c.status ? at : "план " + u.dShort(u.addDays(st.TODAY, [0, 3, 8, 44, 48][i]));
      const d = i === 2 && c.cont ? "Контейнер " + c.cont + ", " + st.carFin(c).route : s.d;
      return `<li class="${k}"><span class="tn">${I(k === "done" ? "check" : s.ic)}</span><div><b>${E(s.t)}</b><small>${E(d)}</small></div><em>${E(when || "")}</em></li>`;
    }).join("")}</ol>`,
  });
  const optBtn = h.optBtn;

  const TITLES = { req: "заявки", cars: "мои машины", prices: "цены на лоты", clients: "клиенты", fin: "финансы", track: "доставка", included: "что входит",
    sync: "каталог и API", dealers: "дилеры и тарифы", moder: "модерация", stats: "статистика" };
  const NAV = {
    dealer: [["req", "bell", "Заявки"], ["cars", "car", "Машины"], ["prices", "coin", "Цены"], ["clients", "users", "Клиенты"], ["fin", "chart", "Финансы"], ["track", "ship", "Доставка"]],
    admin: [["sync", "sync", "Каталог и API"], ["dealers", "store", "Дилеры"], ["moder", "shield", "Модерация"], ["stats", "chart", "Статистика"]],
  };
  const SIDE_OPT = { dealer: [["chat", "chat", "Чат с покупателем"]], admin: [["reviews", "star", "Отзывы дилеров"]] };

  function side(role, cur, R) {
    const c = role === "dealer" ? { req: st.newReqs() || null } : { moder: st.S.mod.filter((m) => m.st === "wait").length || null };
    const items = NAV[role].map(([k, ic, t]) => `<a data-act="d" data-s="${k}" class="${cur === k ? "on" : ""}" data-nav="${k}">${I(ic)}<span class="nl">${E(t)}</span>${c[k] != null ? `<b>${c[k]}</b>` : ""}</a>`).join("");
    return `<div class="sbrand">${h.logo()}<span class="sbt"><b>Автомаркетплейс</b></span></div>
      <div class="swho"><b>${role === "dealer" ? "Магистраль" : "Админ-панель"}</b><small>${role === "dealer" ? "Минск, тариф «Подписка»" : "площадка, все дилеры"}</small></div>
      <nav class="nav">${items}<a data-act="d" data-s="included" class="inc-a${cur === "included" ? " on" : ""}" data-nav="included">${I("grid")}<span class="nl">Что входит</span></a></nav>
      <div class="sep"></div>
      <nav class="nav nav2">${SIDE_OPT[role].map(([k, ic, t]) => `<a class="optn" data-act="opt" data-k="${k}">${I(ic)}<span class="nl">${E(t)}</span><i>опция</i></a>`).join("")}</nav>
      <div class="me">${u.ava(R.name)}<span><b>${E(R.name)}</b><small>${E(R.role)}</small></span></div>`;
  }
  const head = (t, sub, right) => `<div class="ph"><div><h1>${t}</h1>${sub ? `<div class="sub">${sub}</div>` : ""}</div><span class="grow"></span>${right || ""}</div>`;
  const tabs = (list, cur, act) => `<div class="tabs" role="tablist">${list.map(([k, t]) => `<button type="button" class="${cur === k ? "on" : ""}" data-act="${act}" data-k="${k}">${E(t)}</button>`).join("")}</div>`;
  const carCell = (l, sub) => `<span class="cc">${h.img(l.ph[0], "th")}<span class="ci"><b>${E(st.title(l))}</b><small>${E(sub || l.year + " · " + h.miles(l))}</small></span></span>`;

  // ================= ДИЛЕР =================
  function reqCard(r) {
    const l = st.lot(r.lot), price = r.offer ? r.offer.price : r.price || st.quote(r.lot, st.ME).total;
    let act = "";
    if (r.status === "new") act = `<button class="btn pri sm" type="button" data-act="rqTake" data-id="${r.id}" data-hl="rq-take-${r.id}">${I("check")}Взять в работу</button>`;
    else if (r.status === "work") act = `<button class="btn pri sm" type="button" data-act="rqOffer" data-id="${r.id}" data-hl="rq-offer-${r.id}">${I("send")}Отправить предложение</button><button class="btn sm" type="button" data-act="toast" data-t="В рабочей версии номер набирается с компьютера или телефона" data-i="phone">${I("phone")}Позвонить</button>`;
    else if (r.status === "offer") act = `<span class="wait">${I("clock")}Ждём ответа покупателя</span>`;
    else { const c = st.carOfReq(r.id); act = `<button class="btn sm" type="button" data-act="d" data-s="${c ? "fin" : "cars"}" data-p="${c ? c.id : ""}">${I("car")}Открыть машину</button>`; }
    return `<div class="rq${r.fresh && r.status !== "deal" ? " fresh" : ""}" data-r="${r.id}">
      <div class="rqt">${u.ava(r.buyer)}<span class="ci"><b>${E(r.buyer)}</b><small>${E(r.phone)} · ${E(r.contact)}</small></span><span class="grow"></span><small class="ago">${E(r.at)}</small>${h.reqSt(r.status)}</div>
      <div class="rqc">${h.img(l.ph[0], "th lg")}<span class="ci"><b>${E(st.title(l))} · ${l.year}</b><small>${E(l.auc)} · ${E(st.country(l.c).name)} · лот ${E(l.lot)}</small></span><span class="grow"></span>${h.pr(price)}</div>
      ${r.note ? `<p class="rqn">«${E(r.note)}»</p>` : ""}
      ${r.offer && r.status !== "work" ? `<p class="rqo">${I("send")}<span>Предложение: ${u.usd(r.offer.price)} под ключ, ${E(r.offer.days)}${r.offer.note ? ". " + E(r.offer.note) : ""}</span></p>` : ""}
      <div class="rqa">${act}</div></div>`;
  }
  function req() {
    const all = st.S.reqs.filter((x) => x.dealer === st.ME), f = App.tmp.reqF || "all";
    const n = (k) => all.filter((x) => x.status === k).length;
    const list = all.filter((x) => f === "all" || x.status === f);
    return `<div class="pane">${head("Заявки покупателей", "Заявка приходит с уведомлением. Ответ: предложение с ценой под ключ по статьям.", `<div class="kmini"><span>Новых</span><b>${n("new")}</b></div><div class="kmini"><span>В работе</span><b>${n("work") + n("offer")}</b></div>`)}
      ${tabs([["all", "Все (" + all.length + ")"], ["new", "Новые (" + n("new") + ")"], ["work", "В работе"], ["offer", "Предложение"], ["deal", "Сделка"]], f, "reqF")}
      <div class="rqgrid mt">${list.map(reqCard).join("") || `<div class="empty">В этом статусе заявок нет</div>`}</div></div>`;
  }

  function cars() {
    const f = App.tmp.carsF == null ? "all" : App.tmp.carsF;
    const list = st.S.cars.filter((c) => f === "all" || c.status === +f);
    const pipe = st.STAGES.map((s, i) => { const n = st.S.cars.filter((c) => c.status === i).length; return `<button type="button" class="pq${String(f) === String(i) ? " on" : ""}" data-act="carsF" data-k="${i}">${I(s.ic)}<span>${E(s.s)}</span><b>${n}</b></button>`; }).join(`<i class="pa">${I("chevron")}</i>`);
    const rows = list.map((c) => {
      const l = st.lot(c.lot), nx = st.STAGES[c.status + 1];
      return `<tr class="${c.fresh ? "fresh" : ""}"><td>${carCell(l, l.year + " · " + l.auc + " · " + st.country(l.c).name)}</td><td><span class="ci"><b>${E(c.client)}</b><small>${E(c.cphone)}</small></span></td><td>${h.carSt(c.status)}</td><td class="r">${h.pr(c.price)}</td>
        <td class="r"><span class="acts">${nx ? `<button class="btn sm" type="button" data-act="carNext" data-id="${c.id}" data-hl="car-next-${c.id}">${I("arrow")}${E(nx.s)}</button>` : `<span class="muted sm">выдана</span>`}<button class="btn sm ic-only" type="button" data-act="d" data-s="fin" data-p="${c.id}" title="Финансы по машине" aria-label="Финансы по машине">${I("chart")}</button></span></td></tr>`;
    }).join("");
    return `<div class="pane">${head("Мои машины", "Статусы видит покупатель в отслеживании. Кнопка в строке переводит машину на следующий этап.", `<button class="btn${f === "all" ? " dark" : ""}" type="button" data-act="carsF" data-k="all">Все машины · ${st.S.cars.length}</button>`)}
      <div class="pipe">${pipe}</div>
      <div class="tblw mt"><table class="tbl"><thead><tr><th>Автомобиль</th><th>Клиент</th><th>Статус</th><th class="r">Под ключ</th><th class="r">Следующий этап</th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="muted center">В этом статусе машин нет</td></tr>`}</tbody></table></div></div>`;
  }

  function prices() {
    const f = App.tmp.prF || "all";
    const list = st.LOTS.filter((l) => f === "all" || l.c === f);
    const rows = list.map((l) => {
      const qs = st.quotes(l.id), mine = qs.find((q) => q.d.id === st.ME), rank = qs.slice().sort((a, b) => a.total - b.total).findIndex((q) => q.d.id === st.ME) + 1;
      const other = Math.min.apply(null, qs.filter((q) => q.d.id !== st.ME).map((q) => q.total));
      return `<tr><td>${carCell(l, l.auc + " · " + st.country(l.c).name + " · " + l.year)}</td><td class="r">${u.usd(l.bid)}</td>
        <td class="c"><span class="stp" data-hl="svc-${l.id}"><button type="button" data-act="svc" data-id="${l.id}" data-d="-50" aria-label="Меньше">${I("minus")}</button><b>${u.usd(mine.svc)}</b><button type="button" data-act="svc" data-id="${l.id}" data-d="50" aria-label="Больше">${I("plus")}</button></span></td>
        <td class="r">${h.pr(mine.total)}</td><td><span class="rank${rank === 1 ? " top" : ""}">${rank === 1 ? I("check") : ""}${rank} из 3${rank === 1 ? " · дешевле всех" : ""}</span></td><td class="r muted">${u.usd(other)}</td></tr>`;
    }).join("");
    return `<div class="pane">${head("Мои цены на лоты", "Лоты приходят из каталога площадки. Вы задаёте свои услуги, покупатель видит вашу цену под ключ рядом с ценами других дилеров.")}
      ${tabs([["all", "Все страны"]].concat(st.COUNTRIES.map((c) => [c.id, c.name])), f, "prF")}
      <div class="tblw mt"><table class="tbl"><thead><tr><th>Лот</th><th class="r">Ставка</th><th class="c">Мои услуги</th><th class="r">Под ключ</th><th>Место</th><th class="r">Лучшая у других</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note mt">Расчёт: ставка + сбор площадки + доставка до Минска + растаможка + услуги дилера. Растаможка в прототипе приблизительная, точный калькулятор по правилам РБ идёт опцией.</p></div>`;
  }

  function clients() {
    const map = new Map();
    st.S.reqs.filter((r) => r.dealer === st.ME).forEach((r) => { const x = map.get(r.buyer) || { name: r.buyer, phone: r.phone, contact: r.contact, reqs: 0, cars: 0, last: r.at, stt: st.REQ_ST[r.status] }; x.reqs++; map.set(r.buyer, x); });
    st.S.cars.forEach((c) => { const x = map.get(c.client) || { name: c.client, phone: c.cphone, contact: "Звонок", reqs: 0, cars: 0, last: "ноябрь", stt: "" }; x.cars++; x.stt = "Машина: " + st.STAGES[c.status].s.toLowerCase(); map.set(c.client, x); });
    const rows = Array.from(map.values()).map((x) => `<tr><td><span class="stu">${u.ava(x.name)}<span class="ci"><b>${E(x.name)}</b><small>${E(x.phone)}</small></span></span></td><td>${E(x.contact)}</td><td class="c">${x.reqs}</td><td class="c">${x.cars}</td><td>${E(x.stt)}</td><td class="r muted">${E(x.last)}</td></tr>`).join("");
    return `<div class="pane">${head("Клиенты", "Все, кто оставлял заявки или уже покупает машину через вас. Телефоны в прототипе вымышленные.", optBtn("chat", "Чат с покупателем"))}
      <div class="tblw"><table class="tbl"><thead><tr><th>Клиент</th><th>Связь</th><th class="c">Заявки</th><th class="c">Машины</th><th>Сейчас</th><th class="r">Последний контакт</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }

  function fin(p) {
    const c = st.car(p) || st.S.cars.find((x) => x.fresh) || st.S.cars[0], l = st.lot(c.lot), f = st.carFin(c);
    const pick = st.S.cars.map((x) => { const xl = st.lot(x.lot); return `<button type="button" class="cpick${x.id === c.id ? " on" : ""}" data-act="d" data-s="fin" data-p="${x.id}">${h.img(xl.ph[0], "th")}<span>${E(xl.make === "Mercedes-Benz" ? "Mercedes " + xl.model : st.title(xl))}</span></button>`; }).join("");
    const line = (t, n, ic) => `<div class="fl"><span class="fn">${I(ic)}${E(t)}</span><i class="fb"><b style="--w:${Math.max(2, Math.round((n / f.cost) * 100))}%"></b></i>${h.pr(n)}</div>`;
    const tot = st.S.cars.reduce((a, x) => a + st.carFin(x).margin, 0);
    return `<div class="pane">${head("Финансы по машине", "Расходы по статьям, цена для клиента и маржа. <span class=\"stage2\">следующий этап</span>", `<div class="kmini"><span>Маржа по всем машинам</span><b class="plus">+${u.usd(tot)}</b></div>`)}
      <div class="cpicks">${pick}</div>
      <div class="fhead">${h.img(l.ph[0], "th lg")}<span class="ci"><b>${E(st.title(l))} (${l.year})</b><small>VIN ${E(l.vin)} · ${E(l.auc)} · ${E(st.country(l.c).name)} · клиент ${E(c.client)}</small></span><span class="grow"></span>${h.carSt(c.status)}${h.pr(c.price, "big")}</div>
      <div class="fgrid">
        <div class="box"><h3>${I("coin")}Расходы и маржа<span class="grow"></span><small class="muted">в USD и BYN</small></h3>
          ${h.segbar([f.bid, f.fee, f.del, f.cus, f.own])}
          ${line("Ставка на аукционе", f.bid, "gavel")}${line("Сбор площадки (" + l.auc + ")", f.fee, "doc")}${line("Доставка до Минска", f.del, "ship")}${line("Растаможка в РБ", f.cus, "shield")}${line("Свои расходы", f.own, "box")}
          <div class="fl sum"><span class="fn">Себестоимость</span><i></i>${h.pr(f.cost)}</div>
          <div class="fl margin" data-hl="fin-margin"><span class="fn">${I("chart")}Маржа дилера</span><i></i><span class="pr plus"><b>+${u.usd(f.margin)}</b><small>+${u.byn(f.margin)}</small></span></div>
          <div class="ftotal"><span>Итого для клиента «под ключ»</span>${h.pr(f.price)}</div></div>
        <div class="box"><h3>${I("ship")}Доставка<span class="grow"></span><small class="muted">этап ${c.status + 1} из 5</small></h3>${h.hsteps(c)}
          <div class="hinfo"><span><small>Сейчас</small><b>${E(st.STAGES[c.status].t)}</b></span><span><small>Контейнер</small><b>${c.cont ? E(c.cont) : "пока нет"}</b></span><span><small>Выдача в Минске</small><b>${c.status === 4 ? "готова" : "план " + u.dShort(u.addDays(st.TODAY, 48))}</b></span></div>
          <p class="note mt">${E(st.STAGES[c.status].d)}. Покупатель видит этот же этап у себя в телефоне.</p>
          <div class="row mt">${optBtn("container", "Контейнер по данным перевозчика")}</div></div>
      </div></div>`;
  }

  function track() {
    const rows = st.S.cars.map((c) => {
      const l = st.lot(c.lot);
      const dots = st.STAGES.map((s, i) => `<i class="${i < c.status ? "done" : i === c.status ? "cur" : ""}" title="${E(s.s)}"></i>`).join("");
      return `<tr class="${c.fresh ? "fresh" : ""}"><td>${carCell(l)}</td><td>${E(c.client)}</td><td><span class="dots5">${dots}</span></td><td>${h.carSt(c.status)}</td><td>${c.cont ? E(c.cont) : `<span class="muted">пока нет</span>`}</td><td class="r"><button class="btn sm" type="button" data-act="d" data-s="fin" data-p="${c.id}">Подробнее</button></td></tr>`;
    }).join("");
    return `<div class="pane">${head("Доставка", "Где сейчас каждая машина. Покупатель видит то же самое у себя в телефоне.", optBtn("container", "Контейнер по данным перевозчика"))}
      <div class="tblw"><table class="tbl"><thead><tr><th>Автомобиль</th><th>Клиент</th><th>Этапы</th><th>Сейчас</th><th>Контейнер</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }

  function included() {
    const li = (t, s) => `<li><span class="ck">${I("check")}</span><span><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span></li>`;
    const optCard = (k) => { const o = App.OPT[k]; return `<button type="button" class="opt-card" data-act="opt" data-k="${k}"><span class="oi">${I(o.icon)}</span><span><b>${E(o.t)}<i>опция</i></b><small>${E(o.s)}</small></span></button>`; };
    return `<div class="pane">${head("Что входит", "Первая версия, следующий этап и опции на выбор. Цены и сроки в коммерческом предложении.")}
      <div class="inc">
        <div class="col">
          <div class="box"><h3>${I("check")}Первая версия</h3><ul class="inc-list">
            ${li("Дизайн", "десктоп и мобильная версия, этот прототип как основа")}
            ${li("Каталог лотов из партнёрского API", "фильтры, поиск по марке, модели, году, VIN и номеру лота, карточка лота, «Авто в пути»")}
            ${li("Страницы для поисковиков", "у каждого лота свой адрес, заголовок и описание")}
            ${li("Кабинет дилера", "машины, свои цены, заявки, клиенты, статусы")}
            ${li("Заявки покупателей", "с уведомлением дилеру")}
            ${li("Админ-панель", "синхронизация каталога, дилеры и тарифы, модерация, статистика")}
            ${li("Запуск", "с переносом адресов со старого сайта, чтобы не потерять поисковый трафик")}
          </ul></div>
          <div class="box"><h3>${I("layers")}Следующий этап</h3><ul class="inc-list">
            ${li("Финансы дилера", "расходы и маржа по каждой машине")}
            ${li("Онлайн-оплата", "через платёжную систему РБ")}
            ${li("Сравнение цен и аналитика", "для дилеров и администратора")}
          </ul></div>
        </div>
        <div class="box"><h3>${I("spark")}Опции</h3>${["customs", "container", "reviews", "chat", "app", "credit"].map(optCard).join("")}</div>
      </div></div>`;
  }

  // ================= АДМИНИСТРАТОР =================
  function sync() {
    const s = st.S.sync, busy = !!App.tmp.syncing;
    const byC = [["США", 1012], ["Корея", 214], ["Китай", 96], ["Европа", 63], ["ОАЭ", 35]];
    const max = byC[0][1];
    return `<div class="pane">${head("Каталог и партнёрский API", "Лоты аукционов приходят от партнёра автоматически, по расписанию каждые 15 минут.")}
      <div class="syncc${busy ? " busy" : ""}">
        <span class="sic">${I("sync")}</span>
        <span class="ci"><b>${busy ? "Идёт синхронизация…" : "Подключено, данные актуальны"}</b><small>Последнее обновление в ${E(s.last)} · следующее через 15 минут</small></span>
        <span class="sbar2"><b></b></span>
        <button class="btn pri" type="button" data-act="syncNow" data-hl="sync-btn"${busy ? " disabled" : ""}>${I("sync")}Синхронизировать сейчас</button>
      </div>
      <div class="kpis mt">
        <div class="kpi"><span>Лотов в каталоге</span><strong>${u.groups(s.lots)}</strong><small>все страны</small></div>
        <div class="kpi"><span>Добавлено за сутки</span><strong>+${s.added}</strong><small>новые лоты</small></div>
        <div class="kpi"><span>Снято за сутки</span><strong>${s.removed}</strong><small>проданы или сняты с торгов</small></div>
        <div class="kpi"><span>Ошибок обмена</span><strong>0</strong><small>за 7 дней</small></div>
      </div>
      <div class="agrid">
        <div class="box"><h3>${I("clock")}Журнал обновлений</h3><div class="tblw"><table class="tbl"><thead><tr><th>Время</th><th class="r">Добавлено</th><th class="r">Снято</th><th class="r">Длительность</th></tr></thead><tbody>
          ${s.runs.map((r) => `<tr class="${r.fresh ? "fresh" : ""}"><td>${E(r.at)}${r.fresh ? ` <span class="new">новое</span>` : ""}</td><td class="r">+${r.added}</td><td class="r">−${r.removed}</td><td class="r muted">${r.sec} с</td></tr>`).join("")}</tbody></table></div></div>
        <div class="box"><h3>${I("globe")}Лоты по странам</h3>${byC.map(([n, v], i) => `<div class="hbar${i === 0 ? " top" : ""}"><span>${n}</span><i><b style="width:${Math.round((v / max) * 100)}%"></b></i><b>${u.groups(v)}</b></div>`).join("")}
          <p class="note mt">Снятые лоты автоматически скрываются из каталога, их страницы отвечают «лот продан» и предлагают похожие.</p></div>
      </div></div>`;
  }

  const ADM_DEALERS = [
    { n: "Магистраль", c: "Минск", r: 4.9, t: "Подписка", pay: "оплачено до 31.12", lots: 14, req: 38, s: "Активен" },
    { n: "Неман Импорт", c: "Гродно", r: 4.8, t: "Оплата за заявку", pay: "14 заявок в декабре", lots: 14, req: 22, s: "Активен" },
    { n: "Янтарный Путь", c: "Брест", r: 4.7, t: "Подписка", pay: "оплачено до 15.01", lots: 12, req: 19, s: "Активен" },
    { n: "Северный Ветер", c: "Могилёв", r: 4.6, t: "Подписка", pay: "продление через 3 дня", lots: 9, req: 11, s: "Активен" },
    { n: "Дорожный Мост", c: "Витебск", r: null, t: "Подписка", pay: "ждёт проверки", lots: 0, req: 0, s: "На проверке" },
  ];
  function dealers() {
    const rows = ADM_DEALERS.map((d) => `<tr><td><span class="stu">${u.ava(d.n)}<span class="ci"><b>${E(d.n)}</b><small>${E(d.c)}</small></span></span></td><td>${d.r ? `<span class="rate">${I("starF")}${u.dec(d.r)}</span>` : `<span class="muted">новый</span>`}</td><td>${E(d.t)}</td><td class="muted">${E(d.pay)}</td><td class="c">${d.lots}</td><td class="c">${d.req}</td><td>${d.s === "Активен" ? `<span class="st" data-s="r-deal">${I("check")}<span>Активен</span></span>` : `<span class="st" data-s="r-offer">${I("clock")}<span>На проверке</span></span>`}</td></tr>`).join("");
    return `<div class="pane">${head("Дилеры и тарифы", "Кто продаёт через площадку, на каком тарифе и сколько заявок получает.")}
      <div class="tcards">
        <div class="tcard"><b>Подписка</b><strong>390 <small>BYN в месяц</small></strong><small class="muted">безлимит заявок, свои цены на все лоты</small></div>
        <div class="tcard"><b>Оплата за заявку</b><strong>15 <small>BYN за заявку</small></strong><small class="muted">для небольших дилеров</small></div>
        <div class="tcard"><b>Оплата онлайн</b><strong class="sm">картой</strong><small class="muted">через платёжную систему РБ · следующий этап</small></div>
      </div>
      <div class="tblw mt"><table class="tbl"><thead><tr><th>Дилер</th><th>Рейтинг</th><th>Тариф</th><th>Оплата</th><th class="c">Лотов с ценой</th><th class="c">Заявок за месяц</th><th>Статус</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row mt">${optBtn("reviews", "Рейтинг и отзывы дилеров")}</div></div>`;
  }

  function moder() {
    const ICO = { dealer: "store", price: "coin", review: "star" };
    const items = st.S.mod.map((m) => `<div class="mod${m.st !== "wait" ? " done" : ""}"><span class="mic2">${I(ICO[m.k])}</span><span class="ci"><b>${E(m.t)}</b><small>${E(m.s)}</small></span><span class="grow"></span>
      ${m.st === "wait" ? `<button class="btn sm" type="button" data-act="modNo" data-id="${m.id}">Отклонить</button><button class="btn sm dark" type="button" data-act="modOk" data-id="${m.id}">${I("check")}Одобрить</button>` : `<span class="st" data-s="${m.st === "ok" ? "r-deal" : "r-offer"}">${I(m.st === "ok" ? "check" : "x")}<span>${m.st === "ok" ? "Одобрено" : "Отклонено"}</span></span>`}</div>`).join("");
    return `<div class="pane">${head("Модерация", "Новые дилеры, подозрительные цены и отзывы проверяет администратор до публикации.")}<div class="mods">${items}</div></div>`;
  }

  function stats() {
    const wk = [[48, "16–22 нояб"], [55, "23–29 нояб"], [61, "30 нояб – 6 дек"], [58, "7–13 дек"], [36, "эта неделя"]];
    const max = 70;
    return `<div class="pane">${head("Статистика заявок", "Сколько заявок приходит, сколько доходит до сделки и через каких дилеров.")}
      <div class="kpis">
        <div class="kpi hero"><span>Заявок за месяц</span><strong>214</strong><small>+18% к ноябрю</small></div>
        <div class="kpi"><span>Дошли до сделки</span><strong>39</strong><small>18% заявок</small></div>
        <div class="kpi"><span>Средний чек под ключ</span><strong>$31 400</strong><small>102 050 BYN</small></div>
        <div class="kpi"><span>Время ответа дилера</span><strong>42 мин</strong><small>в среднем</small></div>
      </div>
      <div class="agrid">
        <div class="box"><h3>${I("chart")}Заявки по неделям</h3><div class="bars">${wk.map(([v, t], i) => `<div class="bcol"><div class="b${i === wk.length - 1 ? " cur" : ""}" style="height:${Math.round((v / max) * 100)}%"><span>${v}</span></div><small>${t}</small></div>`).join("")}</div></div>
        <div class="box"><h3>${I("store")}Сделки по дилерам</h3>${[["Магистраль", 14], ["Неман Импорт", 11], ["Янтарный Путь", 9], ["Северный Ветер", 5]].map(([n, v], i) => `<div class="hbar${i === 0 ? " top" : ""}"><span>${n}</span><i><b style="width:${Math.round((v / 14) * 100)}%"></b></i><b>${v}</b></div>`).join("")}</div>
      </div></div>`;
  }

  // ================= окно предложения =================
  function offerModal() {
    const o = App.tmp.of; if (!o) return "";
    const r = st.req(o.id), l = st.lot(r.lot), q = st.quote(r.lot, st.ME), price = q.total - q.svc + o.svc;
    const ln = (t, n) => `<div class="pline"><span>${E(t)}</span><b>${u.usd(n)}</b></div>`;
    return `<div class="mh"><div class="mi">${I("send")}</div><div><h2>Предложение покупателю</h2><small class="muted">${E(r.buyer)} · ${E(r.phone)}</small></div><button class="x" type="button" data-act="closeDesk" aria-label="Закрыть">${I("x")}</button></div>
      <div class="rqc">${h.img(l.ph[0], "th lg")}<span class="ci"><b>${E(st.title(l))} · ${l.year}</b><small>${E(l.auc)} · ${E(st.country(l.c).name)} · лот ${E(l.lot)}</small></span></div>
      <div class="plines">${ln("Ставка на аукционе", q.bid)}${ln("Сбор площадки", q.fee)}${ln("Доставка до Минска", q.del)}${ln("Растаможка в РБ", q.cus)}
        <div class="pline"><span>Мои услуги</span><span class="stp"><button type="button" data-act="ofSvc" data-d="-50" aria-label="Меньше">${I("minus")}</button><b>${u.usd(o.svc)}</b><button type="button" data-act="ofSvc" data-d="50" aria-label="Больше">${I("plus")}</button></span></div>
        <div class="pline tot"><span>Под ключ для покупателя</span>${h.pr(price)}</div></div>
      <div class="fld mt"><span>Срок доставки</span><div class="chips">${["40–50 дней", "45–55 дней", "50–60 дней"].map((d) => `<button type="button" class="chipb${o.days === d ? " on" : ""}" data-act="ofDays" data-v="${d}">${d}</button>`).join("")}</div></div>
      <label class="fld mt" data-hl="of-note"><span>Комментарий для покупателя</span><textarea class="inp ta" id="ofNote" data-in="ofNote" rows="2" placeholder="Например: что входит, где забрать машину">${E(o.note)}</textarea></label>
      <div class="mf"><button class="btn pri lg" type="button" data-act="ofSend" data-hl="of-send">${I("send")}Отправить предложение · ${u.usd(price)}</button><button class="btn lg" type="button" data-act="closeDesk">Отмена</button></div>`;
  }

  // ================= действия =================
  const chk = (ev, data) => { if (App.scenario) App.scenario.check(ev, data); };
  App.acts = Object.assign(App.acts || {}, {
    reqF: (d) => { App.tmp.reqF = d.k; App.refresh(true); },
    carsF: (d) => { App.tmp.carsF = d.k === "all" ? "all" : +d.k; App.refresh(true); },
    prF: (d) => { App.tmp.prF = d.k; App.refresh(true); },
    rqTake: (d) => { st.takeReq(d.id); App.toast("Заявка в работе. Покупатель видит, что дилер её изучает"); },
    rqOffer: (d) => { const q = st.quote(st.req(d.id).lot, st.ME); App.tmp.of = { id: d.id, svc: q.svc, days: q.days.replace(" дней", "") + " дней", note: "" }; App.modal(offerModal); },
    ofSvc: (d) => { const o = App.tmp.of; o.svc = Math.max(300, o.svc + +d.d); App.modal(offerModal, true); },
    ofDays: (d) => { App.tmp.of.days = d.v; App.modal(offerModal, true); },
    ofFill: () => { const o = App.tmp.of; if (!o) return; o.note = "Проверили историю по VIN, повреждений нет. Забрать можно в Минске, на площадке дилера."; App.modal(offerModal, true); },
    ofSend: () => {
      const o = App.tmp.of; if (!o) return; const r = st.req(o.id), q = st.quote(r.lot, st.ME);
      App.closeDesk(); st.sendOffer(o.id, { price: q.total - q.svc + o.svc, days: o.days, note: o.note.trim() }); App.tmp.of = null;
      App.toast("Предложение отправлено, покупателю пришло уведомление", "send");
    },
    carNext: (d) => { st.carNext(d.id); const c = st.car(d.id); App.toast(st.title(st.lot(c.lot)) + ": " + st.STAGES[c.status].s.toLowerCase(), st.STAGES[c.status].ic); },
    svc: (d) => { const q = st.quote(d.id, st.ME); st.setSvc(d.id, q.svc + +d.d); },
    syncNow: () => {
      if (App.tmp.syncing) return; App.tmp.syncing = true; App.refresh(true);
      setTimeout(() => { App.tmp.syncing = false; st.syncRun(); App.toast("Каталог обновлён: добавлено 12 лотов, снято 5"); }, 1700);
    },
    modOk: (d) => { st.modDecide(d.id, true); App.toast("Одобрено"); },
    modNo: (d) => { st.modDecide(d.id, false); App.toast("Отклонено, автору ушло уведомление", "info"); },
  });
  App.ins = Object.assign(App.ins || {}, { ofNote: (v) => { if (App.tmp.of) App.tmp.of.note = v; chk("input"); } });

  App.D = {
    side, title: (k) => TITLES[k] || "",
    screens: { req, cars, prices, clients, fin, track, included, sync, dealers, moder, stats },
    homeOf: (role) => (role === "admin" ? "sync" : "req"),
    offerModal,
  };
})(window.App);
