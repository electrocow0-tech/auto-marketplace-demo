/* Данные прототипа и действия: всё хранится в браузере, сервер не нужен.
   Данные вымышленные, курс условный: 1 USD = 3,25 BYN. */
(function (App) {
  "use strict";
  const u = App.u;
  const KEY = "am-demo-v1";
  const TODAY = "2026-12-15"; // «сегодня» в демо зафиксировано, чтобы прототип не устаревал
  const phone = (n) => "+375 29 000-00-" + u.pad(n);
  const hmNow = () => u.hm(Date.now());

  // ===== справочники =====
  const COUNTRIES = [
    { id: "us", name: "США", route: "США → Клайпеда → Минск", del: 3100, fee: 0.035, days: [45, 55], total: 1012 },
    { id: "kr", name: "Корея", route: "Инчхон → Клайпеда → Минск", del: 2900, fee: 0.025, days: [45, 55], total: 214 },
    { id: "cn", name: "Китай", route: "Китай → Минск, железная дорога", del: 2300, fee: 0.02, days: [30, 40], total: 96 },
    { id: "eu", name: "Европа", route: "Германия → Минск, автовоз", del: 1100, fee: 0.03, days: [10, 16], total: 63 },
    { id: "ae", name: "ОАЭ", route: "Дубай → Клайпеда → Минск", del: 2600, fee: 0.03, days: [35, 45], total: 35 },
  ];
  const country = (id) => COUNTRIES.find((c) => c.id === id);

  // три дилера, которые дают цены на лоты; кабинет в прототипе у «Магистрали»
  const DEALERS = [
    { id: "d1", name: "Магистраль", city: "Минск", rating: 4.9, reviews: 212, svc: 1200, dDel: 0, dDays: 0, phone: phone(11) },
    { id: "d2", name: "Неман Импорт", city: "Гродно", rating: 4.8, reviews: 148, svc: 1450, dDel: -200, dDays: 5, phone: phone(12) },
    { id: "d3", name: "Янтарный Путь", city: "Брест", rating: 4.7, reviews: 97, svc: 950, dDel: 400, dDays: -5, phone: phone(13) },
  ];
  const ME = "d1";
  const dealer = (id) => DEALERS.find((d) => d.id === id);
  const BUYER = { name: "Алексей Новик", phone: phone(21) };

  // лоты каталога: так их отдаёт партнёрский API (ставка, пробег, площадка)
  const LOTS = [
    { id: "us1", lot: "48 291 04", make: "BMW", model: "X7 xDrive40i", year: 2022, c: "us", auc: "Copart", city: "Нью-Джерси", mi: 32600, eng: "3.0 бензин", box: "АКПП", drive: "Полный", bid: 34200, ends: "1 д 4 ч", vin: "5UXCW2C09N9L48210", ph: ["bmw-x7-black", "bmw-x7-rear", "bmw-x7-detail"] },
    { id: "us2", lot: "51 007 33", make: "BMW", model: "M440i Gran Coupe", year: 2022, c: "us", auc: "IAAI", city: "Техас", mi: 18900, eng: "3.0 бензин", box: "АКПП", drive: "Полный", bid: 27800, ends: "6 ч 20 мин", vin: "WBA13AW05NFL51007", ph: ["bmw-gran-coupe-black"] },
    { id: "us3", lot: "47 552 18", make: "Tesla", model: "Model 3 Long Range", year: 2021, c: "us", auc: "Copart", city: "Калифорния", mi: 35200, eng: "Электро, 82 кВт·ч", box: "Редуктор", drive: "Полный", bid: 15400, ends: "2 д 1 ч", vin: "5YJ3E1EB4MF847552", ph: ["tesla-model3-blue"] },
    { id: "us4", lot: "50 918 62", make: "Porsche", model: "Cayenne", year: 2020, c: "us", auc: "IAAI", city: "Флорида", mi: 48900, eng: "3.0 бензин", box: "АКПП", drive: "Полный", bid: 23500, ends: "19 ч", vin: "WP1AA2AY4LDA50918", ph: ["porsche-cayenne-white", "porsche-cayenne-white-close"] },
    { id: "us5", lot: "49 330 75", make: "Ford", model: "Maverick XLT", year: 2022, c: "us", auc: "Copart", city: "Огайо", mi: 21400, eng: "2.0 бензин", box: "АКПП", drive: "Полный", bid: 19600, ends: "3 д", vin: "3FTTW8F97NRA49330", ph: ["pickup-blue"] },
    { id: "kr1", lot: "68 492 01", make: "Mercedes-Benz", model: "GLC 300 4MATIC", year: 2021, c: "kr", auc: "Encar", city: "Сеул", km: 38400, eng: "2.0 бензин", box: "АКПП", drive: "Полный", bid: 27600, ends: "1 д 9 ч", vin: "W1N0G8EB7MF918204", ph: ["mercedes-glc-black", "mercedes-glc-black-close", "mercedes-glc-black-2"] },
    { id: "kr2", lot: "68 117 40", make: "Mercedes-Benz", model: "E 300", year: 2020, c: "kr", auc: "Glovis", city: "Пусан", km: 41500, eng: "2.0 бензин", box: "АКПП", drive: "Задний", bid: 21900, ends: "11 ч", vin: "WDD2130481A811740", ph: ["mercedes-e-navy", "mercedes-e-navy-close", "mercedes-e-navy-detail"] },
    { id: "kr3", lot: "68 730 12", make: "BMW", model: "X7 xDrive40i", year: 2021, c: "kr", auc: "Encar", city: "Инчхон", km: 29800, eng: "3.0 бензин", box: "АКПП", drive: "Полный", bid: 49500, ends: "2 д 3 ч", vin: "WBACW210X0LN73012", ph: ["bmw-x7-navy"] },
    { id: "cn1", lot: "CN-20 418", make: "Lynk & Co", model: "09", year: 2023, c: "cn", auc: "Che168", city: "Гуанчжоу", km: 12000, eng: "2.0 гибрид", box: "АКПП", drive: "Полный", bid: 24300, ends: "фикс. цена", vin: "L6T7852Z9PN020418", ph: ["suv-graphite"] },
    { id: "cn2", lot: "CN-20 977", make: "Zeekr", model: "7X", year: 2024, c: "cn", auc: "Che168", city: "Ханчжоу", km: 6500, eng: "Электро, 100 кВт·ч", box: "Редуктор", drive: "Полный", bid: 31500, ends: "фикс. цена", vin: "L6T79C2E1RN020977", ph: ["crossover-red"] },
    { id: "eu1", lot: "DE-77 301", make: "BMW", model: "740Li", year: 2019, c: "eu", auc: "BCA", city: "Германия", km: 45700, eng: "3.0 бензин", box: "АКПП", drive: "Задний", bid: 28500, ends: "4 д", vin: "WBA7H01090B77301", ph: ["bmw-7-white"] },
    { id: "eu2", lot: "BE-31 552", make: "Mercedes-Benz", model: "GLE 350", year: 2021, c: "eu", auc: "BCA", city: "Бельгия", km: 52000, eng: "2.0 бензин", box: "АКПП", drive: "Полный", bid: 36900, ends: "1 д 18 ч", vin: "W1N1671471A31552", ph: ["mercedes-gle-silver"] },
    { id: "ae1", lot: "AE-90 115", make: "Tesla", model: "Model 3 Performance", year: 2022, c: "ae", auc: "Emirates Auction", city: "Дубай", km: 22000, eng: "Электро, 82 кВт·ч", box: "Редуктор", drive: "Полный", bid: 21700, ends: "8 ч", vin: "5YJ3E7EC1NF090115", ph: ["tesla-model3-red-front"] },
    { id: "ae2", lot: "AE-90 342", make: "Porsche", model: "Cayenne", year: 2021, c: "ae", auc: "Emirates Auction", city: "Шарджа", km: 31000, eng: "3.0 бензин", box: "АКПП", drive: "Полный", bid: 33800, ends: "1 д 2 ч", vin: "WP1AA2AY1MDA90342", ph: ["porsche-cayenne-white-close", "porsche-cayenne-white"] },
  ];
  const lot = (id) => LOTS.find((x) => x.id === id);
  const title = (l) => l.make + " " + l.model;
  const r10 = (n) => Math.round(n / 10) * 10, r50 = (n) => Math.round(n / 50) * 50;

  // этапы машины у дилера и у покупателя
  const STAGES = [
    { k: "auction", s: "На аукционе", t: "Покупка на аукционе", d: "Дилер делает ставку", ic: "gavel" },
    { k: "bought", s: "Куплена", t: "Куплена и оплачена", d: "Инвойс оплачен, машину забирают с площадки", ic: "check" },
    { k: "transit", s: "В пути", t: "В пути", d: "Контейнер в море, затем автовоз до Минска", ic: "ship" },
    { k: "customs", s: "Растаможка", t: "Растаможка в Минске", d: "СВХ, подача декларации", ic: "doc" },
    { k: "stock", s: "В наличии", t: "Готова к выдаче", d: "Площадка дилера, Минск", ic: "key" },
  ];
  const REQ_ST = { new: "Новая", work: "В работе", offer: "Предложение отправлено", deal: "Сделка" };

  function seed() {
    const car = (id, l, client, cphone, status, own, extra) => {
      const L = lot(l) || extra.lot, c = calc(L, ME, {});
      return Object.assign({ id, lot: l, client, cphone, status, cont: "", own, price: c.total, at: [], req: null }, extra || {});
    };
    return {
      v: 1,
      svc: {}, // свои услуги дилера по лотам: { lotId: сумма }
      fav: ["us1", "eu2"],
      reqs: [
        { id: "r1", buyer: "Марина Лис", phone: phone(31), lot: "us4", dealer: ME, status: "new", at: "09:05", contact: "Звонок", note: "Интересует полная история и фото повреждений" },
        { id: "r2", buyer: "Игорь Тарасевич", phone: phone(32), lot: "us1", dealer: ME, status: "work", at: "08:40", contact: "Telegram", note: "" },
        { id: "r3", buyer: "Ольга Савич", phone: phone(33), lot: "us3", dealer: ME, status: "offer", at: "вчера", contact: "Viber", note: "", offer: { price: 23340, days: "45–55 дней", note: "Можно забрать в Минске или Бресте" } },
        { id: "r4", buyer: "Павел Жук", phone: phone(34), lot: "us5", dealer: ME, status: "deal", at: "12 дек", contact: "Звонок", note: "" },
      ],
      cars: [
        Object.assign(car("c1", "us2", "Сергей Мороз", phone(35), 0, 240), {}),
        Object.assign(car("c2", "us5", "Павел Жук", phone(34), 1, 260), { at: ["10.12"] }),
        Object.assign(car("c3", "kr2", "Ирина Шульга", phone(36), 2, 250), { cont: "MSKU 482910", at: ["21.11", "26.11"] }),
        Object.assign(car("c4", "eu1", "Олег Дубровский", phone(37), 3, 220), { at: ["28.11", "30.11", "09.12"] }),
        Object.assign(car("c5", "ae2", "Наталья Ремез", phone(38), 4, 280), { cont: "CMAU 771204", at: ["14.10", "20.10", "18.11", "29.11"] }),
      ],
      notes: [],
      sync: { last: "09:40", lots: 1420, added: 86, removed: 41, runs: [
        { at: "09:40", added: 14, removed: 6, sec: 38 }, { at: "09:25", added: 9, removed: 3, sec: 35 }, { at: "09:10", added: 11, removed: 7, sec: 41 }, { at: "08:55", added: 6, removed: 2, sec: 33 },
      ] },
      mod: [
        { id: "m1", k: "dealer", t: "Новый дилер «Дорожный Мост», Витебск", s: "Регистрация, документы загружены: свидетельство и договор", st: "wait" },
        { id: "m2", k: "price", t: "Цена под ключ ниже расходов: BMW 740Li", s: "«Янтарный Путь»: $30 900 при расчётных расходах $31 400", st: "wait" },
        { id: "m3", k: "review", t: "Отзыв о дилере «Неман Импорт»", s: "«Машину привезли на неделю позже обещанного, но всё честно»", st: "wait" },
      ],
      seq: { r: 5, c: 6, n: 1 },
    };
  }

  // ===== расчёт под ключ по статьям =====
  function calc(l, did, svcMap) {
    const d = dealer(did), C = country(l.c);
    const svc = did === ME && svcMap && svcMap[l.id] != null ? svcMap[l.id] : d.svc;
    const fee = r10(l.bid * C.fee), del = C.del + d.dDel, cus = r50(l.bid * 0.2 + (l.year < 2021 ? 400 : 0));
    const days = [C.days[0] + d.dDays, C.days[1] + d.dDays];
    return { bid: l.bid, fee, del, cus, svc, total: l.bid + fee + del + cus + svc, days: days[0] + "–" + days[1] + " дней", route: C.route };
  }

  let S = null;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); if (v && v.v === 1 && v.reqs) { S = v; return; } } } catch (e) { /* хранилище недоступно */ }
    S = seed();
  }
  let saveT = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* без сохранения */ } }, 120); }
  function reset() { clearTimeout(saveT); try { localStorage.removeItem(KEY); } catch (e) { /* ок */ } S = seed(); emit("change"); }

  // шина событий
  const subs = {};
  const on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); };
  const emit = (ev, data) => { (subs[ev] || []).forEach((fn) => fn(data)); (subs["*"] || []).forEach((fn) => fn(ev, data)); };

  // ===== выборки =====
  const quote = (lotId, did) => calc(lot(lotId), did, S.svc);
  const quotes = (lotId) => DEALERS.map((d) => Object.assign({ d }, quote(lotId, d.id)));
  const best = (lotId) => Math.min.apply(null, quotes(lotId).map((q) => q.total));
  const req = (id) => S.reqs.find((x) => x.id === id);
  const myReqs = () => S.reqs.filter((x) => x.mine);
  const car = (id) => S.cars.find((x) => x.id === id);
  const carOfReq = (rid) => S.cars.find((x) => x.req === rid);
  const carFin = (c) => { const l = lot(c.lot), q = calc(l, ME, S.svc); const cost = q.bid + q.fee + q.del + q.cus + c.own; return { bid: q.bid, fee: q.fee, del: q.del, cus: q.cus, own: c.own, cost, price: c.price, margin: c.price - cost, route: q.route }; };
  const unread = () => S.notes.filter((n) => !n.read);
  const newReqs = () => S.reqs.filter((x) => x.dealer === ME && x.status === "new").length;

  // ===== действия =====
  function note(text, kind, reqId) { const n = { id: "n" + S.seq.n++, text, k: kind, req: reqId || null, at: hmNow(), read: false }; S.notes.unshift(n); emit("push", n); return n; }

  function sendRequest(lotId, did, contact, comment) {
    const q = quote(lotId, did);
    const r = { id: "r" + S.seq.r++, buyer: BUYER.name, phone: BUYER.phone, lot: lotId, dealer: did, status: "new", at: hmNow(), contact: contact || "Звонок", note: comment || "", price: q.total, mine: true, fresh: true };
    S.reqs.unshift(r); save();
    if (did === ME) emit("dpush", r);
    emit("reqSent", r); emit("change");
    return r;
  }
  function takeReq(id) { const r = req(id); if (!r || r.status !== "new") return; r.status = "work"; save(); emit("reqTaken", r); emit("change"); }
  function sendOffer(id, o) {
    const r = req(id); if (!r) return;
    r.status = "offer"; r.offer = o; save();
    if (r.mine) note("«" + dealer(r.dealer).name + "» прислал предложение: " + title(lot(r.lot)) + " под ключ " + u.usd(o.price), "offer", r.id);
    emit("offerSent", r); emit("change");
  }
  function confirmDeal(id) {
    const r = req(id); if (!r || r.status !== "offer") return;
    r.status = "deal"; r.dealAt = hmNow();
    const c = { id: "c" + S.seq.c++, lot: r.lot, client: r.buyer, cphone: r.phone, status: 0, cont: "", own: 260, price: r.offer.price, at: [], req: r.id, fresh: true };
    S.cars.unshift(c); save();
    emit("dealConfirmed", r); emit("change");
  }
  function carNext(id) {
    const c = car(id); if (!c || c.status >= STAGES.length - 1) return;
    c.status++; c.at[c.status - 1] = u.dShort(TODAY);
    if (c.status === 2 && !c.cont) c.cont = "MSKU 590" + String(100 + S.seq.c).slice(-3);
    save();
    const r = c.req && req(c.req);
    if (r && r.mine) note(title(lot(c.lot)) + ": " + STAGES[c.status].t.toLowerCase() + (c.status === 2 ? ", контейнер " + c.cont : ""), "track", r.id);
    emit("carMoved", c); emit("change");
  }
  function setSvc(lotId, v) { S.svc[lotId] = Math.max(300, Math.min(3000, v)); save(); emit("change"); }
  function toggleFav(lotId) { const i = S.fav.indexOf(lotId); if (i >= 0) S.fav.splice(i, 1); else S.fav.unshift(lotId); save(); emit("change"); }
  function syncRun() {
    const s = S.sync, add = 12, rem = 5;
    s.last = hmNow(); s.lots += add - rem; s.added += add; s.removed += rem;
    s.runs.unshift({ at: s.last, added: add, removed: rem, sec: 36, fresh: true }); s.runs = s.runs.slice(0, 5);
    save(); emit("synced", s); emit("change");
  }
  function modDecide(id, ok) { const m = S.mod.find((x) => x.id === id); if (!m) return; m.st = ok ? "ok" : "no"; save(); emit("change"); }
  function readNotes() { let ch = false; S.notes.forEach((n) => { if (!n.read) { n.read = true; ch = true; } }); if (ch) { save(); emit("change"); } }

  load();
  App.store = {
    get S() { return S; },
    on, emit, save, reset,
    TODAY, ME, BUYER, COUNTRIES, DEALERS, LOTS, STAGES, REQ_ST,
    country, dealer, lot, title, quote, quotes, best, req, myReqs, car, carOfReq, carFin, unread, newReqs,
    sendRequest, takeReq, sendOffer, confirmDeal, carNext, setSvc, toggleFav, syncRun, modDecide, readNotes,
  };
})(window.App);
