/* Экраны телефона: покупатель. Каталог, карточка лота с расчётом под ключ, заявки, отслеживание, избранное. */
(function (App) {
  "use strict";
  const u = App.u, st = App.store, h = App.h, I = u.icon, E = u.esc;

  function tabs(role, cur) {
    const map = [["cat", "search", "Каталог"], ["fav", "heart", "Избранное"], ["reqs", "doc", "Заявки"], ["track", "ship", "Доставка"]];
    const badge = { reqs: st.unread().length };
    const on = cur === "lot" ? "cat" : cur;
    return map.map(([k, ic, t]) => `<button type="button" class="${on === k ? "on" : ""}" data-act="p" data-s="${k}" data-tab="${k}">${I(ic)}<span>${E(t)}</span><i class="${badge[k] ? "show" : ""}">${badge[k] || ""}</i></button>`).join("");
  }
  const head = (t, small, right) => `<div class="phead"><div>${small ? `<small>${small}</small>` : ""}<h2>${t}</h2></div>${right || ""}</div>`;
  const pick = (lotId) => App.tmp.pick[lotId] || st.quotes(lotId).slice().sort((a, b) => a.total - b.total)[0].d.id;
  const fromPrice = (lotId) => st.best(lotId);

  // ===== каталог =====
  function lotCard(l) {
    const fav = st.S.fav.includes(l.id);
    return `<div class="lc" data-hl="lot-${l.id}">
      <button type="button" class="lph" data-act="p" data-s="lot" data-p="${l.id}" aria-label="${E(st.title(l))}">${h.img(l.ph[0])}${h.auc(l.auc)}<span class="ctag">${E(st.country(l.c).name)}</span></button>
      <button type="button" class="favb${fav ? " on" : ""}" data-act="fav" data-id="${l.id}" aria-label="В избранное">${I(fav ? "heartF" : "heart")}</button>
      <div class="lb"><b class="lt1">${E(st.title(l))}</b><small>${l.year} · ${h.miles(l)} · ${E(l.eng)}</small>
        <div class="lrow"><span><small>Текущая ставка</small>${h.pr(l.bid)}</span><span class="r"><small>Под ключ от</small>${h.pr(fromPrice(l.id), "acc")}</span></div>
        <button type="button" class="btn block calcb" data-act="p" data-s="lot" data-p="${l.id}">${I("calc")}Рассчитать под ключ</button></div></div>`;
  }
  function cat() {
    const t = App.tmp.cat, C = st.country(t.c);
    const qa = t.qa.trim().toLowerCase();
    const list = st.LOTS.filter((l) => l.c === t.c && (!qa || (st.title(l) + " " + l.lot + " " + l.vin).toLowerCase().includes(qa)));
    const chips = st.COUNTRIES.map((c) => `<button type="button" class="${c.id === t.c ? "on" : ""}" data-act="cTab" data-k="${c.id}" data-hl="tab-${c.id}">${E(c.name)}</button>`).join("");
    return `<div class="pp cat">
      <div class="ptop"><div class="pbrand">${h.logo()}<b>Автомаркетплейс</b><span class="grow"></span><button type="button" class="ring" data-act="p" data-s="fav" aria-label="Избранное">${I("heart")}</button></div>
      <div class="srch">
        <label class="sf" data-hl="q">${I("search")}<span class="ci"><small>Марка, модель, VIN или номер лота</small><input class="inp" id="catQ" data-in="catQ" data-enter="#catGo" value="${E(t.q)}" placeholder="Например, GLC" autocomplete="off"></span></label>
        <div class="sf2"><span class="sfx"><small>Год от</small><b>2019</b></span><span class="sfx"><small>Год до</small><b>2024</b></span><button type="button" class="btn pri" id="catGo" data-act="catGo" data-hl="q-go">Найти</button></div>
      </div></div>
      <div class="ctabs">${chips}</div>
      <div class="rhead"><b>${qa ? "Найдено: " + list.length : "Лотов: " + u.groups(C.total)}</b><small>${qa ? "по запросу «" + E(t.qa) + "»" : "показаны новые"} · ${E(C.name)}</small></div>
      ${list.map(lotCard).join("") || `<div class="pempty">${I("search")}<b>Ничего не нашли</b><small>Попробуйте другую марку или страну</small></div>`}
    </div>`;
  }

  // ===== карточка лота =====
  function lot(id) {
    const l = st.lot(id) || st.LOTS[0], g = (App.tmp.gal[l.id] || 0) % l.ph.length, did = pick(l.id), q = st.quote(l.id, did), d = st.dealer(did), open = App.tmp.calcOpen;
    const qs = st.quotes(l.id), min = Math.min.apply(null, qs.map((x) => x.total));
    const ln = (t, n, opt) => `<div class="pline"><span>${E(t)}${opt || ""}</span><b>${u.usd(n)}</b></div>`;
    const rows = qs.map((x) => `<button type="button" class="dl${x.d.id === did ? " on" : ""}" data-act="pickDealer" data-lot="${l.id}" data-id="${x.d.id}" data-hl="dl-${x.d.id}">
        <span class="ci"><b>${E(x.d.name)}</b><small><span class="rate">${I("starF")}${u.dec(x.d.rating)}</span> · ${E(x.days)}${x.total === min ? " · дешевле всех" : ""}</small></span>${h.pr(x.total)}</button>`).join("");
    return `<div class="lothead"><button type="button" class="bk" data-act="p" data-s="cat" aria-label="Назад">${I("back")}</button><span>Лот № ${E(l.lot)}</span><button type="button" class="bk" data-act="toast" data-t="Ссылку на лот можно отправить в мессенджер" data-i="share" aria-label="Поделиться">${I("share")}</button></div>
      <div class="gal">${h.img(l.ph[g])}${h.auc(l.auc)}<span class="ctag">${E(st.country(l.c).name)}</span>
        ${l.ph.length > 1 ? `<button type="button" class="gb l" data-act="gal" data-id="${l.id}" data-d="-1" aria-label="Предыдущее фото">${I("back")}</button><button type="button" class="gb r" data-act="gal" data-id="${l.id}" data-d="1" aria-label="Следующее фото">${I("chevron")}</button>` : ""}<span class="gn">${g + 1} / ${l.ph.length}</span></div>
      <div class="pp">
        <div class="pc"><div class="ltl"><h2>${E(st.title(l))}</h2><span>${l.year}</span></div>
          <div class="specs"><span><b>${h.miles(l)}</b><small>${h.milesAlt(l)}</small></span><span><b>${E(l.eng.split(",")[0])}</b><small>двигатель</small></span><span><b>${E(l.box)}</b><small>коробка</small></span><span><b>${E(l.drive)}</b><small>привод</small></span></div>
          <div class="bidr"><span><small>Ставка · ${E(l.auc)}, ${E(l.city)}</small>${h.pr(l.bid)}</span><span class="ends">${I("clock")}${l.ends === "фикс. цена" ? "фиксированная цена" : "до конца торгов " + E(l.ends)}</span></div>
          <small class="vin">VIN ${E(l.vin)}</small></div>
        <div class="pc calc${open ? " open" : ""}">
          <button type="button" class="calch" data-act="calcT" data-hl="calc-open"><span class="ci"><small>Под ключ в Минске · «${E(d.name)}»</small>${h.pr(q.total, "big")}</span><span class="tg">${open ? "Свернуть" : "По статьям"}${I("chevron")}</span></button>
          ${open ? `<div class="calcb">${h.segbar([q.bid, q.fee, q.del, q.cus, q.svc])}${ln("Ставка на аукционе", q.bid)}${ln("Сбор площадки " + l.auc, q.fee)}${ln("Доставка: " + q.route, q.del)}${ln("Растаможка в РБ", q.cus)}${ln("Услуги дилера", q.svc)}
            <div class="pline tot"><span>Итого под ключ</span>${h.pr(q.total)}</div><div class="row mt">${h.optBtn("customs", "Точный расчёт растаможки")}</div></div>` : ""}
        </div>
        <div class="dlh"><b>Цены дилеров</b><small>${qs.length} предложения</small></div>
        <div class="dls" data-hl="dealers">${rows}</div>
        <div class="ctaw"><button type="button" class="btn pri lg block" data-act="reqOpen" data-lot="${l.id}" data-hl="req-btn">Оставить заявку · ${u.usd(q.total)}</button></div>
      </div>`;
  }

  function reqSheet() {
    const f = App.tmp.rqf, l = st.lot(f.lot), q = st.quote(f.lot, f.dealer), d = st.dealer(f.dealer);
    return `<div class="mh"><div class="mi">${I("send")}</div><div><h2>Заявка дилеру «${E(d.name)}»</h2><small class="muted">${E(st.title(l))} · ${u.usd(q.total)} под ключ</small></div></div>
      <label class="fld"><span>Имя</span><input class="inp" value="${E(st.BUYER.name)}" data-in="rqName"></label>
      <label class="fld mt"><span>Телефон</span><input class="inp" value="${E(st.BUYER.phone)}" inputmode="tel"></label>
      <div class="fld mt"><span>Как связаться</span><div class="chips">${["Звонок", "Telegram", "Viber"].map((c) => `<button type="button" class="chipb${f.contact === c ? " on" : ""}" data-act="rqContact" data-v="${c}">${c}</button>`).join("")}</div></div>
      <label class="fld mt"><span>Комментарий</span><textarea class="inp ta" rows="2" data-in="rqNote" placeholder="Например: интересует история по VIN">${E(f.note)}</textarea></label>
      <button type="button" class="btn pri lg block mt" data-act="rqSend" data-hl="rq-send">${I("send")}Отправить заявку</button>
      <p class="note mt">Заявка уйдёт только выбранному дилеру, он получит уведомление сразу.</p>`;
  }

  // ===== мои заявки =====
  function reqs() {
    const list = st.myReqs();
    if (!list.length) return `<div class="pp">${head("Мои заявки", "Алексей Новик")}<div class="pempty">${I("doc")}<b>Заявок пока нет</b><small>Найдите машину в каталоге, сравните цены дилеров и оставьте заявку</small><button type="button" class="btn sm" data-act="p" data-s="cat">Открыть каталог</button></div></div>`;
    const steps = ["Отправлена", "Предложение", "Сделка"];
    const cards = list.map((r) => {
      const l = st.lot(r.lot), d = st.dealer(r.dealer), lvl = r.status === "deal" ? 2 : r.status === "offer" ? 1 : 0;
      const mini = steps.map((s, i) => `<li class="${i < lvl ? "done" : i === lvl ? "cur" : ""}"><i>${i < lvl ? I("check") : i + 1}</i><span>${s}</span></li>`).join("");
      let body = "";
      if (r.status === "new") body = `<p class="ptxt">${I("clock")}Дилер получил заявку и скоро ответит</p>`;
      else if (r.status === "work") body = `<p class="ptxt">${I("clock")}Дилер изучает лот и считает предложение</p>`;
      else if (r.status === "offer") body = `<div class="offer"><small>Предложение «${E(d.name)}»</small>${h.pr(r.offer.price, "big")}<p>Под ключ в Минске · ${E(r.offer.days)}</p>${r.offer.note ? `<p class="onote">«${E(r.offer.note)}»</p>` : ""}
          <button type="button" class="btn pri block" data-act="dealOk" data-id="${r.id}" data-hl="offer-ok">${I("check")}Подтвердить</button><div class="row mt">${h.optBtn("chat", "Написать дилеру")}</div></div>`;
      else body = `<div class="offer done"><small>Сделка подтверждена</small>${h.pr(r.offer.price, "big")}<p>Дилер покупает машину и ведёт её до Минска</p><button type="button" class="btn block" data-act="p" data-s="track">${I("ship")}Отслеживать машину</button></div>`;
      return `<div class="pc rqm" data-r="${r.id}"><div class="rqmh">${h.img(l.ph[0], "th")}<span class="ci"><b>${E(st.title(l))}</b><small>«${E(d.name)}» · ${E(r.at)}</small></span></div><ol class="mini3">${mini}</ol>${body}</div>`;
    }).join("");
    return `<div class="pp">${head("Мои заявки", "Алексей Новик")}${cards}</div>`;
  }

  // ===== отслеживание =====
  function track() {
    const mine = st.S.cars.filter((c) => { const r = c.req && st.req(c.req); return r && r.mine; });
    if (!mine.length) return `<div class="pp">${head("Доставка", "отслеживание машины")}<div class="pempty">${I("ship")}<b>Здесь появится ваша машина</b><small>После сделки дилер отмечает этапы: куплена, в пути, растаможка, готова к выдаче</small></div><div class="row">${h.optBtn("container", "Контейнер по данным перевозчика")}</div></div>`;
    return `<div class="pp">${head("Доставка", "обновлено в " + u.hm(Date.now()))}${mine.map((c) => { const l = st.lot(c.lot), r = st.req(c.req);
      return `<div class="pc trk" data-hl="trk-${c.id}"><div class="rqmh">${h.img(l.ph[0], "th")}<span class="ci"><b>${E(st.title(l))}</b><small>«${E(st.dealer(r.dealer).name)}»${c.cont ? " · " + E(c.cont) : ""}</small></span>${h.carSt(c.status)}</div>${h.timeline(c)}</div>`; }).join("")}
      <div class="row">${h.optBtn("container", "Контейнер по данным перевозчика")}</div></div>`;
  }

  // ===== избранное =====
  function fav() {
    const list = st.S.fav.map(st.lot).filter(Boolean);
    return `<div class="pp">${head("Избранное", list.length + " " + u.plural(list.length, "лот", "лота", "лотов"))}${list.map((l) => `<button type="button" class="pc frow2" data-act="p" data-s="lot" data-p="${l.id}">${h.img(l.ph[0], "th")}<span class="ci"><b>${E(st.title(l))}</b><small>${l.year} · ${h.miles(l)} · ${E(l.auc)}</small><span class="frp">под ключ от <b>${u.usd(fromPrice(l.id))}</b></span></span>${I("chevron")}</button>`).join("") || `<div class="pempty">${I("heart")}<b>Пока пусто</b><small>Нажмите на сердечко у лота в каталоге</small></div>`}</div>`;
  }

  // ===== действия =====
  const chk = (ev, data) => { if (App.scenario) App.scenario.check(ev, data); };
  Object.assign(App.acts, {
    cTab: (d) => { App.tmp.cat.c = d.k; App.tmp.cat.qa = ""; App.refresh(true); chk("tab"); },
    catGo: () => { const el = document.getElementById("catQ"); if (el) App.tmp.cat.q = el.value; App.tmp.cat.qa = App.tmp.cat.q; App.refresh(true); chk("searched"); },
    fav: (d) => { const was = st.S.fav.includes(d.id); st.toggleFav(d.id); App.toast(was ? "Убрано из избранного" : "Добавлено в избранное", "heart"); },
    gal: (d) => { const l = st.lot(d.id); App.tmp.gal[d.id] = ((App.tmp.gal[d.id] || 0) + +d.d + l.ph.length) % l.ph.length; App.refresh(true); },
    calcT: () => { App.tmp.calcOpen = !App.tmp.calcOpen; App.refresh(true); chk("calc"); },
    pickDealer: (d) => { App.tmp.pick[d.lot] = d.id; App.refresh(true); chk("dealerPicked"); },
    reqOpen: (d) => { App.tmp.rqf = { lot: d.lot, dealer: pick(d.lot), contact: "Звонок", note: "" }; App.sheet(reqSheet); },
    rqContact: (d) => { App.tmp.rqf.contact = d.v; App.sheet(reqSheet, true); },
    rqSend: () => {
      const f = App.tmp.rqf; if (!f) return;
      App.closeSheet(); st.sendRequest(f.lot, f.dealer, f.contact, f.note.trim());
      App.toast("Заявка отправлена дилеру «" + st.dealer(f.dealer).name + "»", "send");
      setTimeout(() => App.go.phone("reqs"), 350);
    },
    dealOk: (d) => { st.confirmDeal(d.id); App.toast("Сделка подтверждена. Дилер покупает машину", "check"); },
  });
  App.ins = Object.assign(App.ins || {}, {
    catQ: (v) => { App.tmp.cat.q = v; chk("input"); },
    rqNote: (v) => { if (App.tmp.rqf) App.tmp.rqf.note = v; },
  });

  App.P = { tabs, screens: { cat, lot, reqs, track, fav }, homeOf: () => "cat", reqSheet };
})(window.App);
