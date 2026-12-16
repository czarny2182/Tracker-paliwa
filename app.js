'use strict';

/* ============ Dane / localStorage ============ */
const KEY = 'trackerPaliwa.v1';
const DEFAULT_RATE = 6.5;      // jazda dziadkowa
const DEFAULT_RATE_HARD = 8.5; // dałem pizdzie miodu
const STYLES = { calm: 'Dziadkowa', hard: 'Dałem pizdzie miodu' };
const COLORS = ['#ff9f0a', '#ff453a', '#bf5af2', '#64d2ff', '#30d158', '#ffd60a', '#ff375f', '#5e5ce6', '#ac8e68'];
const DEFAULT_CATS = [
  { id: 'zakupy', name: 'Zakupy', icon: 'cart', color: '#ff9f0a' },
  { id: 'jula', name: 'Jula', icon: 'tool', color: '#ff453a' },
  { id: 'vibing', name: 'Vibing', icon: 'headphones', color: '#bf5af2' },
  { id: 'wyjazdy', name: 'Wyjazdy', icon: 'suitcase', color: '#64d2ff' },
  { id: 'inne', name: 'Inne', icon: 'pin', color: '#8e8e93' },
];

function normalize(d) {
  d = d || {};
  const out = {
    trips: Array.isArray(d.trips) ? d.trips : [],
    fuels: Array.isArray(d.fuels) ? d.fuels : [],
    categories: Array.isArray(d.categories) && d.categories.length ? d.categories : DEFAULT_CATS.map((c) => ({ ...c })),
    settings: Object.assign({ rate: DEFAULT_RATE, rateHard: DEFAULT_RATE_HARD }, d.settings),
  };
  if (!out.categories.some((c) => c.id === 'inne')) out.categories.push({ ...DEFAULT_CATS[4] });
  // migracja: emotki -> własne ikony
  out.categories.forEach((c) => {
    if (!ICONS[c.icon]) c.icon = (DEFAULT_CATS.find((d) => d.id === c.id) || DEFAULT_CATS[4]).icon;
    delete c.emoji;
  });
  // migracja ze starej wersji (służbowa/prywatna) -> kategoria "Inne"
  out.trips.forEach((t) => {
    if (!t.category || !out.categories.some((c) => c.id === t.category)) t.category = 'inne';
    delete t.type;
    if (!STYLES[t.style]) t.style = 'calm';
  });
  return out;
}

function load() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))); }
  catch (e) { return normalize(null); }
}

let db = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    alert('Brak miejsca w pamięci przeglądarki! Zrób kopię zapasową i usuń stare zdjęcia paragonów.');
    db = load();
    return false;
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ============ Pomocnicze ============ */
const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const fmt = (n, d = 1) => n.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };
const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (iso === today()) return 'Dzisiaj';
  const yest = new Date(); yest.setDate(yest.getDate() - 1);
  if (dt.toDateString() === yest.toDateString()) return 'Wczoraj';
  const s = dt.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  return s[0].toUpperCase() + s.slice(1);
};
/* liczba + mała szara jednostka (styl Apple) */
const u = (v, unit) => `${v}<small class="unit">${unit}</small>`;
/* odmiana: 1 trasa, 2 trasy, 5 tras */
const trasy = (n) => `${n} ${n === 1 ? 'trasa' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'trasy' : 'tras'}`;
const numStr = (v) => (v == null || v === '' ? '' : String(v).replace('.', ','));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tripKm = (t) => Math.max(0, t.end - t.start);
const rateFor = (style) => (style === 'hard' ? db.settings.rateHard : db.settings.rate);
const litersFor = (km, style = 'calm') => km * rateFor(style) / 100;
const tripLiters = (t) => litersFor(tripKm(t), t.style);
const sumLiters = (list) => list.reduce((s, t) => s + tripLiters(t), 0);
const cat = (id) => db.categories.find((c) => c.id === id) || db.categories.find((c) => c.id === 'inne');
const monthName = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
};
const shiftMonth = (ym, delta) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

const MONTH_NAMES = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
const MONTH_LOC = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];

const monthEl = $('#month');
monthEl.value = today().slice(0, 7);
const currentMonth = () => monthEl.value || today().slice(0, 7);
const setMonth = (ym) => { monthEl.value = ym; render(); };

const inMonth = (arr, ym) => arr
  .filter((x) => x.date.startsWith(ym))
  .sort((a, b) => b.date.localeCompare(a.date) || (b.start ?? 0) - (a.start ?? 0));

/* Średnia cena za litr: z tankowań w miesiącu, a jak brak – ze wszystkich */
function pricePerLiter(ym) {
  const avg = (list) => {
    const l = list.reduce((s, f) => s + f.liters, 0);
    return l > 0 ? list.reduce((s, f) => s + f.amount, 0) / l : null;
  };
  return avg(inMonth(db.fuels, ym)) ?? avg(db.fuels);
}

/* Cena dla trasy: dzienna (jeśli wpisana) albo średnia z tankowań */
const tripPrice = (t) => (t.price > 0 ? t.price : pricePerLiter(t.date.slice(0, 7)));
const tripCost = (t) => { const p = tripPrice(t); return p ? tripLiters(t) * p : null; };
/* Suma kosztów; null, gdy żadna trasa nie ma ceny */
const sumCost = (list) => {
  const c = list.map(tripCost).filter((x) => x != null);
  return c.length ? c.reduce((a, b) => a + b, 0) : null;
};

/* ============ Nawigacja ============ */
/* Kreska pod nagłówkiem, gdy lista jest przewinięta (jak w iOS) */
function updateHeads() {
  document.querySelectorAll('.view').forEach((v) => {
    const sc = v.querySelector('.scroll');
    v.querySelector('.view-head').classList.toggle('scrolled', sc.scrollTop > 2);
  });
}
document.querySelectorAll('.scroll').forEach((sc) => sc.addEventListener('scroll', updateHeads, { passive: true }));

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === tab.dataset.view));
    document.querySelectorAll('.scroll').forEach((el) => { el.scrollTop = 0; });
    updateHeads();
  });
});
monthEl.addEventListener('change', render);
$('#prev-month').addEventListener('click', () => setMonth(shiftMonth(currentMonth(), -1)));
$('#next-month').addEventListener('click', () => setMonth(shiftMonth(currentMonth(), 1)));

document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => b.closest('dialog').close()));
// zamknięcie arkusza tapnięciem w tło
document.querySelectorAll('dialog').forEach((d) =>
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

/* ============ TRASY ============ */
const tripDialog = $('#trip-dialog');
const tripForm = $('#trip-form');
let editingTripId = null;
let selectedCat = 'zakupy';
let selectedStyle = 'calm';

function renderStylePicker() {
  document.querySelectorAll('#style-picker [data-style]').forEach((b) =>
    b.classList.toggle('sel', b.dataset.style === selectedStyle));
}
$('#style-picker').addEventListener('click', (e) => {
  const b = e.target.closest('[data-style]');
  if (!b) return;
  selectedStyle = b.dataset.style;
  renderStylePicker();
  updateTripCalc();
});

function renderCatPicker() {
  $('#cat-picker').innerHTML = db.categories.map((c) => `
    <button type="button" class="cat-chip ${c.id === selectedCat ? 'sel' : ''}" style="--c:${c.color}" data-cat="${c.id}">
      <span class="badge" style="background:${c.color}">${ico(c.icon)}</span><span class="cat-name">${esc(c.name)}</span>
      <span class="cat-check">${ico('check')}</span>
    </button>`).join('');
}
$('#cat-picker').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  selectedCat = b.dataset.cat;
  renderCatPicker();
  updateTripCalc();
});

function updateTripCalc() {
  const box = $('#trip-calc');
  const s = num(tripForm.start.value), e = num(tripForm.end.value);
  box.classList.remove('bad');
  if (!tripForm.start.value || !tripForm.end.value) {
    box.innerHTML = `<span class="big">${u('—', 'km')}</span><span class="sub">Wpisz stany licznika</span>`;
    return;
  }
  const km = e - s;
  if (km < 0) {
    box.classList.add('bad');
    box.innerHTML = '<span class="big">Błąd</span><span class="sub">Koniec mniejszy niż start</span>';
    return;
  }
  const l = litersFor(km, selectedStyle);
  const p = num(tripForm.price.value) || pricePerLiter((tripForm.date.value || today()).slice(0, 7));
  box.innerHTML = `<span class="big">${u(fmt(km, 0), 'km')}</span>
    <span class="sub">około ${fmt(l, 2)} l${p ? ` · ${fmt(l * p, 2)} zł` : ''}</span>`;
}
['input', 'change'].forEach((ev) => tripForm.addEventListener(ev, updateTripCalc));

function updatePricePlaceholder() {
  const avg = pricePerLiter((tripForm.date.value || today()).slice(0, 7));
  tripForm.price.placeholder = avg ? `śr. ${fmt(avg, 2)}` : 'opcjonalnie';
}
tripForm.date.addEventListener('change', updatePricePlaceholder);

function openTrip(trip) {
  editingTripId = trip ? trip.id : null;
  $('#trip-title').textContent = trip ? 'Edytuj trasę' : 'Nowa trasa';
  $('#trip-error').textContent = '';
  $('#trip-delete-wrap').hidden = !trip;
  tripForm.reset();
  if (trip) {
    tripForm.date.value = trip.date;
    tripForm.start.value = trip.start;
    tripForm.end.value = trip.end;
    tripForm.desc.value = trip.desc;
    tripForm.price.value = numStr(trip.price);
    selectedCat = trip.category;
    selectedStyle = trip.style || 'calm';
  } else {
    tripForm.date.value = today();
    const lastEnd = db.trips.reduce((m, t) => Math.max(m, t.end), 0);
    if (lastEnd) tripForm.start.value = lastEnd;
    if (!db.categories.some((c) => c.id === selectedCat)) selectedCat = db.categories[0].id;
    selectedStyle = 'calm';
    // podpowiedź: cena wpisana dziś przy innej trasie
    const same = db.trips.find((t) => t.date === tripForm.date.value && t.price > 0);
    if (same) tripForm.price.value = numStr(same.price);
  }
  updatePricePlaceholder();
  renderCatPicker();
  renderStylePicker();
  updateTripCalc();
  tripDialog.showModal();
}

tripForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const start = num(tripForm.start.value), end = num(tripForm.end.value);
  const err = (m) => { $('#trip-error').textContent = m; };
  if (!tripForm.date.value) return err('Podaj datę.');
  if (!tripForm.start.value || !tripForm.end.value) return err('Podaj oba stany licznika.');
  if (end <= start) return err('Stan końcowy musi być większy niż startowy.');
  const clash = db.trips.find((t) => t.id !== editingTripId && start < t.end && end > t.start);
  if (clash && !confirm(`Zakres ${start}–${end} nachodzi na trasę z ${fmtDate(clash.date)} (${clash.start}–${clash.end}). Te same km policzysz dwa razy. Zapisać mimo to?`)) return;
  const data = { date: tripForm.date.value, start, end, category: selectedCat, style: selectedStyle, price: num(tripForm.price.value) || null, desc: tripForm.desc.value.trim() };
  if (editingTripId) Object.assign(db.trips.find((t) => t.id === editingTripId), data);
  else db.trips.push({ id: uid(), ...data });
  if (save()) {
    tripDialog.close();
    monthEl.value = data.date.slice(0, 7);
    render();
  }
});

$('#trip-delete').addEventListener('click', () => {
  if (!confirm('Usunąć tę trasę?')) return;
  db.trips = db.trips.filter((t) => t.id !== editingTripId);
  save(); tripDialog.close(); render();
});
$('#add-trip').addEventListener('click', () => openTrip(null));

const CHEV = '<svg class="chev"><use href="#i-right"/></svg>';

function groupByDay(list, rowFn) {
  let html = '', day = null;
  list.forEach((x, i) => {
    if (x.date !== day) {
      if (day !== null) html += '</div>';
      day = x.date;
      html += `<p class="section-date">${dayLabel(day)}</p><div class="group">`;
    }
    html += rowFn(x);
    if (i === list.length - 1) html += '</div>';
  });
  return html;
}

/* Pusty ekran w stylu iOS (ContentUnavailableView) */
function emptyState(icon, title, text) {
  return `<div class="empty"><div class="empty-ico">${ico(icon)}</div><strong>${title}</strong><p>${text}</p></div>`;
}

/* Pasek statystyk: kolumny rozdzielone cienką linią */
function statStrip(items) {
  return `<div class="stat-strip">${items.map(([l, v]) =>
    `<div class="stat"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>`;
}

function renderTrips() {
  const ym = currentMonth();
  const list = inMonth(db.trips, ym);
  const km = list.reduce((s, t) => s + tripKm(t), 0);
  const cost = sumCost(list);
  $('#trip-chips').innerHTML = list.length ? statStrip([
    ['Dystans', u(fmt(km, 0), 'km')],
    ['Paliwo', u(fmt(sumLiters(list), 1), 'l')],
    ['Koszt', cost != null ? u(fmt(cost, 0), 'zł') : '—'],
  ]) : '';
  if (!list.length) {
    $('#trip-list').innerHTML = emptyState('car', 'Brak tras', `Trasy dodane w miesiącu ${monthName(ym)} pojawią się tutaj. Dotknij +, żeby dodać pierwszą.`);
    return;
  }
  $('#trip-list').innerHTML = groupByDay(list, (t) => {
    const c = cat(t.category), k = tripKm(t), l = tripLiters(t), tc = tripCost(t);
    return `<div class="row has-icon tap" data-trip="${t.id}">
      <div class="badge" style="background:${c.color}">${ico(c.icon)}</div>
      <div class="row-main">
        <div class="row-title">${esc(t.desc || c.name)}</div>
        <div class="row-sub">${t.style === 'hard' ? `<span class="hard">${ico('flame', 'ic-inline')}</span>` : ''}${esc(c.name)} · ${t.start} → ${t.end}${t.price ? ` · ${fmt(t.price, 2)} zł/l` : ''}</div>
      </div>
      <div class="row-value"><div class="v">${u(fmt(k, 0), 'km')}</div><div class="s">${fmt(l, 1)} l${tc != null ? ` · ${fmt(tc, 0)} zł` : ''}</div></div>
      ${CHEV}
    </div>`;
  });
}
$('#trip-list').addEventListener('click', (e) => {
  const r = e.target.closest('[data-trip]');
  if (r) openTrip(db.trips.find((t) => t.id === r.dataset.trip));
});

/* ============ TANKOWANIA ============ */
const fuelDialog = $('#fuel-dialog');
const fuelForm = $('#fuel-form');
let editingFuelId = null;
let pendingPhoto = null;

function showPhotoPreview() {
  const box = $('#photo-preview');
  if (!pendingPhoto) { box.innerHTML = ''; return; }
  box.innerHTML = `<img src="${pendingPhoto}" alt="Miniatura" id="photo-thumb"><span class="row-main">Zdjęcie dodane</span>
    <button type="button" class="link" id="photo-remove">Usuń</button>`;
  $('#photo-remove').addEventListener('click', () => { pendingPhoto = null; showPhotoPreview(); });
  $('#photo-thumb').addEventListener('click', () => openPhoto(pendingPhoto));
}

function openPhoto(src) {
  $('#photo-full').src = src;
  $('#photo-dialog').showModal();
}

/* Zmniejsza zdjęcie do JPEG (dłuższy bok max 1000 px), żeby nie zapchać pamięci */
function makeThumbnail(file, maxSide = 1000, quality = 0.6) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Nie udało się wczytać zdjęcia')); };
    img.src = url;
  });
}

$('#photo-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try { pendingPhoto = await makeThumbnail(file); }
  catch (err) { alert(err.message); }
  showPhotoPreview();
});

function updateFuelCalc() {
  const l = num(fuelForm.liters.value), a = num(fuelForm.amount.value);
  $('#fuel-calc').innerHTML = l > 0 && a > 0
    ? `<span class="big">${u(fmt(a / l, 2), 'zł/l')}</span><span class="sub">Cena za litr</span>`
    : `<span class="big">${u('—', 'zł/l')}</span><span class="sub">Cena za litr</span>`;
}
fuelForm.addEventListener('input', updateFuelCalc);

function openFuel(fuel) {
  editingFuelId = fuel ? fuel.id : null;
  $('#fuel-title').textContent = fuel ? 'Edytuj tankowanie' : 'Nowe tankowanie';
  $('#fuel-error').textContent = '';
  $('#fuel-delete-wrap').hidden = !fuel;
  fuelForm.reset();
  if (fuel) {
    fuelForm.date.value = fuel.date;
    fuelForm.liters.value = numStr(fuel.liters);
    fuelForm.amount.value = numStr(fuel.amount);
    fuelForm.invoice.checked = fuel.invoice;
    pendingPhoto = fuel.photo || null;
  } else {
    fuelForm.date.value = today();
    pendingPhoto = null;
  }
  showPhotoPreview();
  updateFuelCalc();
  fuelDialog.showModal();
}

fuelForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const liters = num(fuelForm.liters.value), amount = num(fuelForm.amount.value);
  const err = (m) => { $('#fuel-error').textContent = m; };
  if (!fuelForm.date.value) return err('Podaj datę.');
  if (liters <= 0) return err('Podaj liczbę litrów większą od zera.');
  const data = { date: fuelForm.date.value, liters, amount, invoice: fuelForm.invoice.checked, photo: pendingPhoto };
  if (editingFuelId) Object.assign(db.fuels.find((f) => f.id === editingFuelId), data);
  else db.fuels.push({ id: uid(), ...data });
  if (save()) {
    fuelDialog.close();
    monthEl.value = data.date.slice(0, 7);
    render();
  }
});

$('#fuel-delete').addEventListener('click', () => {
  if (!confirm('Usunąć to tankowanie (razem ze zdjęciem)?')) return;
  db.fuels = db.fuels.filter((f) => f.id !== editingFuelId);
  save(); fuelDialog.close(); render();
});
$('#add-fuel').addEventListener('click', () => openFuel(null));

function renderFuels() {
  const ym = currentMonth();
  const list = inMonth(db.fuels, ym);
  const L = list.reduce((s, f) => s + f.liters, 0), A = list.reduce((s, f) => s + f.amount, 0);
  $('#fuel-chips').innerHTML = list.length ? statStrip([
    ['Zatankowano', u(fmt(L, 1), 'l')],
    ['Wydano', u(fmt(A, 0), 'zł')],
    ['Średnio', u(fmt(A / L, 2), 'zł/l')],
  ]) : '';
  if (!list.length) {
    $('#fuel-list').innerHTML = emptyState('fuel', 'Brak tankowań', `Tankowania z miesiąca ${monthName(ym)} pojawią się tutaj. Dotknij +, żeby dodać pierwsze.`);
    return;
  }
  $('#fuel-list').innerHTML = groupByDay(list, (f) => `
    <div class="row has-icon tap" data-fuel="${f.id}">
      ${f.photo ? `<img class="thumb" src="${f.photo}" alt="">` : `<div class="badge" style="background:#30d158">${ico('fuel')}</div>`}
      <div class="row-main">
        <div class="row-title">${fmt(f.liters, 2)} l</div>
        <div class="row-sub">${f.liters ? `${fmt(f.amount / f.liters, 2)} zł/l` : ''}${f.invoice ? ' · <span class="inv">Faktura</span>' : ''}</div>
      </div>
      <div class="row-value"><div class="v">${u(fmt(f.amount, 2), 'zł')}</div></div>
      ${CHEV}
    </div>`);
}
$('#fuel-list').addEventListener('click', (e) => {
  const r = e.target.closest('[data-fuel]');
  if (r) openFuel(db.fuels.find((f) => f.id === r.dataset.fuel));
});

/* ============ PODSUMOWANIE ============ */
function summary(ym) {
  const trips = inMonth(db.trips, ym);
  const fuels = inMonth(db.fuels, ym);
  const price = pricePerLiter(ym);
  const km = trips.reduce((s, t) => s + tripKm(t), 0);
  const byCat = db.categories.map((c) => {
    const ct = trips.filter((t) => t.category === c.id);
    const k = ct.reduce((s, t) => s + tripKm(t), 0), l = sumLiters(ct);
    return { c, km: k, liters: l, cost: sumCost(ct),
      count: trips.filter((t) => t.category === c.id).length };
  }).filter((x) => x.count).sort((a, b) => b.km - a.km);
  const fuelL = fuels.reduce((s, f) => s + f.liters, 0);
  const fuelA = fuels.reduce((s, f) => s + f.amount, 0);
  const inv = fuels.filter((f) => f.invoice);
  return {
    trips, fuels, price, km, byCat,
    liters: sumLiters(trips), cost: sumCost(trips),
    kmCalm: trips.filter((t) => t.style !== 'hard').reduce((s, t) => s + tripKm(t), 0),
    kmHard: trips.filter((t) => t.style === 'hard').reduce((s, t) => s + tripKm(t), 0),
    fuelL, fuelA,
    invL: inv.reduce((s, f) => s + f.liters, 0), invA: inv.reduce((s, f) => s + f.amount, 0),
  };
}

function renderSummary() {
  const ym = currentMonth();
  const s = summary(ym);
  const maxKm = Math.max(1, ...s.byCat.map((x) => x.km));
  const total = Math.max(1, s.km);
  const card = (color, icon, label, value, sub) => `
    <div class="card">
      <div class="card-h" style="color:${color}">${ico(icon)}${label}</div>
      <div class="card-v">${value}</div>
      ${sub ? `<div class="card-s">${sub}</div>` : ''}
    </div>`;
  $('#summary').innerHTML = `
    <div class="card big">
      <div class="card-h" style="color:var(--blue)">${ico('car')}Przebieg<span class="card-when">${MONTH_NAMES[Number(ym.slice(5, 7)) - 1]}</span></div>
      <div class="card-v">${u(fmt(s.km, 0), 'km')}</div>
      <div class="card-s">${s.trips.length ? `około ${fmt(s.liters, 1)} l paliwa${s.cost != null ? ` · ${fmt(s.cost, 2)} zł` : ''}` : 'Brak tras w tym miesiącu'}</div>
      ${s.byCat.length ? `
        <div class="stack">${s.byCat.map((x) => `<span style="flex:${x.km / total};background:${x.c.color}"></span>`).join('')}</div>
        <div class="legend">${s.byCat.map((x) => `<span><i style="background:${x.c.color}"></i>${esc(x.c.name)}</span>`).join('')}</div>` : ''}
    </div>
    ${donutCard(s)}
    <div class="cards">
      ${card('var(--green)', 'fuel', 'Tankowania', u(fmt(s.fuelL, 1), 'l'), `${fmt(s.fuelA, 2)} zł`)}
      ${card('var(--orange)', 'price', 'Średnia cena', s.price ? u(fmt(s.price, 2), 'zł/l') : '—', s.fuels.length ? 'z tankowań w miesiącu' : 'z wszystkich tankowań')}
      ${card('var(--teal)', 'receipt', 'Na fakturę', u(fmt(s.invL, 1), 'l'), `${fmt(s.invA, 2)} zł`)}
      ${card('var(--purple)', 'gear', 'Spalanie', s.km ? u(fmt(s.liters / s.km * 100, 1), 'l/100 km') : '—', `średnio z ${s.trips.length} ${s.trips.length === 1 ? 'trasy' : 'tras'}`)}
    </div>
    ${s.byCat.length ? `<p class="group-header">Kategorie</p><div class="group">${s.byCat.map((x) => `
      <div class="row has-icon">
        <div class="badge" style="background:${x.c.color}">${ico(x.c.icon)}</div>
        <div class="row-main">
          <div class="row-title">${esc(x.c.name)}</div>
          <div class="cat-bar"><span style="width:${x.km / maxKm * 100}%;background:${x.c.color}"></span></div>
          <div class="row-sub">${trasy(x.count)} · ${fmt(x.liters, 1)} l</div>
        </div>
        <div class="row-value"><div class="v">${u(fmt(x.km, 0), 'km')}</div><div class="s">${x.cost != null ? `${fmt(x.cost, 2)} zł` : '—'}</div></div>
      </div>`).join('')}</div>` : ''}
    ${s.trips.length && s.cost == null ? '<p class="footnote">Wpisz cenę paliwa przy trasie albo dodaj tankowanie, żeby policzyć koszt w złotówkach.</p>' : ''}`;
}

/* ============ Wykres kołowy kosztów wg kategorii ============ */
let donutSel = null;     // id kategorii zaznaczonej na wykresie
let donutMetric = 'cost'; // co pokazuje wykres: cost | km | liters
const METRICS = {
  cost: { label: 'Koszt', unit: 'zł', dec: 2, big: 0, sub: 'koszt paliwa' },
  km: { label: 'Km', unit: 'km', dec: 0, big: 0, sub: 'przejechane' },
  liters: { label: 'Litry', unit: 'l', dec: 1, big: 1, sub: 'spalone paliwo' },
};

function donutData(s, metric) {
  const val = (x) => (metric === 'cost' ? x.cost || 0 : metric === 'km' ? x.km : x.liters);
  const parts = s.byCat.map((x) => ({ id: x.c.id, name: x.c.name, color: x.c.color, value: val(x) }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);
  if (parts.length <= 6) return parts;
  // najwyżej 6 kawałków: reszta trafia do "Pozostałe"
  const rest = parts.slice(5);
  return [...parts.slice(0, 5), { id: '__rest', name: 'Pozostałe', color: '#636366',
    value: rest.reduce((a, x) => a + x.value, 0) }];
}

function donutCard(s) {
  if (!s.trips.length) return '';
  const hasCost = s.byCat.some((x) => x.cost > 0);
  const missing = s.trips.filter((t) => tripCost(t) == null).length;
  const metric = donutMetric === 'cost' && !hasCost ? 'km' : donutMetric;
  const M = METRICS[metric];
  const parts = donutData(s, metric);
  if (!parts.length) return '';
  const total = parts.reduce((a, x) => a + x.value, 0);
  if (!parts.some((x) => x.id === donutSel)) donutSel = null;
  const R = 70, C = 2 * Math.PI * R, GAP = parts.length > 1 ? 2.5 : 0;
  let acc = 0;
  const arcs = parts.map((x) => {
    const len = x.value / total * C;
    const seg = `<circle class="arc ${donutSel && donutSel !== x.id ? 'dim' : ''}" data-part="${x.id}" r="${R}" cx="90" cy="90"
      stroke="${x.color}" stroke-dasharray="${Math.max(len - GAP, 0.5)} ${C}" stroke-dashoffset="${-acc}"><title>${esc(x.name)}: ${fmt(x.value, M.dec)} ${M.unit}</title></circle>`;
    acc += len;
    return seg;
  }).join('');
  const sel = parts.find((x) => x.id === donutSel);
  const pct = (v) => `${fmt(v / total * 100, 0)}%`;
  const center = sel
    ? `<div class="dc-l">${esc(sel.name)}</div><div class="dc-v">${u(fmt(sel.value, M.big), M.unit)}</div><div class="dc-s">${pct(sel.value)}</div>`
    : `<div class="dc-l">Razem</div><div class="dc-v">${u(fmt(total, M.big), M.unit)}</div><div class="dc-s">${M.sub}</div>`;
  const seg = Object.entries(METRICS).map(([k, m]) =>
    `<button type="button" data-metric="${k}" class="${k === metric ? 'sel' : ''}" ${k === 'cost' && !hasCost ? 'disabled' : ''}>${m.label}</button>`).join('');
  return `
    <div class="card big donut-card">
      <div class="card-h" style="color:var(--orange)">${ico('price')}Wg kategorii</div>
      <div class="seg seg-sm">${seg}</div>
      ${hasCost ? '' : '<p class="donut-note">Brak cen paliwa w tym miesiącu, więc pokazuję kilometry. Dodaj tankowanie albo wpisz cenę przy trasie, żeby zobaczyć koszty.</p>'}
      ${metric === 'cost' && missing ? `<p class="donut-note warn">${trasy(missing)} bez ceny paliwa – nie ${missing === 1 ? 'jest wliczona' : 'są wliczone'} do kosztów. Wpisz cenę przy trasie albo dodaj tankowanie.</p>` : ''}
      <div class="donut-wrap">
        <div class="donut" role="img" aria-label="${M.label} wg kategorii: ${parts.map((x) => `${esc(x.name)} ${fmt(x.value, M.dec)} ${M.unit}`).join(', ')}">
          <svg viewBox="0 0 180 180">
            <circle r="${R}" cx="90" cy="90" class="track"/>
            <g transform="rotate(-90 90 90)">${arcs}</g>
          </svg>
          <div class="donut-center">${center}</div>
        </div>
        <div class="donut-legend">${parts.map((x) => `
          <button type="button" class="dl-row ${donutSel === x.id ? 'sel' : ''} ${donutSel && donutSel !== x.id ? 'dim' : ''}" data-part="${x.id}">
            <i style="background:${x.color}"></i>
            <span class="dl-name">${esc(x.name)}</span>
            <span class="dl-pct">${pct(x.value)}</span>
            <span class="dl-val">${fmt(x.value, M.dec)} ${M.unit}</span>
          </button>`).join('')}
        </div>
      </div>
    </div>`;
}

$('#summary').addEventListener('click', (e) => {
  const m = e.target.closest('[data-metric]');
  if (m && !m.disabled) { donutMetric = m.dataset.metric; renderSummary(); return; }
  const t = e.target.closest('[data-part]');
  if (!t) return;
  donutSel = donutSel === t.dataset.part ? null : t.dataset.part;
  renderSummary();
});

/* ============ CSV ============ */
function csvCell(v) {
  const s = String(v ?? '');
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csvNum = (n, d = 2) => (n == null ? '' : n.toFixed(d).replace('.', ','));

function buildCsv(ym) {
  const s = summary(ym);
  const rows = [];
  rows.push([`Paliwo – ${monthName(ym)}`]);
  rows.push([`Spalanie: dziadkowa ${csvNum(db.settings.rate, 1)}, dałem pizdzie miodu ${csvNum(db.settings.rateHard, 1)} l/100 km`, `Średnia cena: ${s.price ? csvNum(s.price) + ' zł/l' : 'brak'}`]);
  rows.push([]);
  rows.push(['TRASY']);
  rows.push(['Data', 'Kategoria', 'Styl jazdy', 'Opis', 'Licznik start', 'Licznik koniec', 'Km', 'Litry', 'Cena (zł/l)', 'Źródło ceny', 'Koszt (zł)']);
  [...s.trips].reverse().forEach((t) => {
    const k = tripKm(t), l = tripLiters(t);
    rows.push([fmtDate(t.date), cat(t.category).name, STYLES[t.style], t.desc, t.start, t.end, k, csvNum(l), csvNum(tripPrice(t)), t.price > 0 ? 'dzienna' : 'średnia z tankowań', csvNum(tripCost(t))]);
  });
  rows.push([]);
  rows.push(['TANKOWANIA']);
  rows.push(['Data', 'Litry', 'Kwota (zł)', 'Cena za litr', 'Na fakturę', 'Zdjęcie']);
  [...s.fuels].reverse().forEach((f) => {
    rows.push([fmtDate(f.date), csvNum(f.liters), csvNum(f.amount), csvNum(f.liters ? f.amount / f.liters : null),
      f.invoice ? 'TAK' : 'NIE', f.photo ? 'tak' : 'brak']);
  });
  rows.push([]);
  rows.push(['WEDŁUG KATEGORII']);
  rows.push(['Kategoria', 'Tras', 'Km', 'Litry', 'Koszt (zł)']);
  s.byCat.forEach((x) => rows.push([x.c.name, x.count, x.km, csvNum(x.liters), csvNum(x.cost)]));
  rows.push(['RAZEM', s.trips.length, s.km, csvNum(s.liters), csvNum(s.cost)]);
  rows.push([]);
  rows.push(['Zatankowano (l)', csvNum(s.fuelL)]);
  rows.push(['Wydano na paliwo (zł)', csvNum(s.fuelA)]);
  rows.push(['W tym na fakturę (l)', csvNum(s.invL)]);
  rows.push(['W tym na fakturę (zł)', csvNum(s.invA)]);
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}

/* ============ EXCEL (.xlsx) – z formułami, do edycji ============ */
function buildWorkbook(ym) {
  const X = XLSX_STYLES;
  const S = (v, s) => ({ v, t: 's', s }), N = (v, s) => ({ v, s }), F = (f, v, s) => ({ f, v, s });
  const s = summary(ym);
  const trips = [...s.trips].reverse(), fuels = [...s.fuels].reverse();

  const fN = fuels.length, fLast = Math.max(fN + 1, 2), fTot = fLast + 1;

  /* --- Arkusz: Trasy --- */
  const tN = trips.length, tLast = Math.max(tN + 1, 2), tTot = tLast + 1;
  const priceCell = (t, p) => {
    if (t.price > 0) return N(t.price, X.num2);
    if (fN && p) return F(`Tankowania!$D$${fTot}`, p, X.num2); // średnia z tankowań w miesiącu
    return p ? N(p, X.num2) : null;
  };
  const tripRows = [[
    'Data', 'Kategoria', 'Styl jazdy', 'Opis', 'Licznik start', 'Licznik koniec', 'Km',
    'Spalanie (l/100 km)', 'Litry', 'Cena (zł/l)', 'Źródło ceny', 'Koszt (zł)',
  ].map((h) => S(h, X.header))];
  trips.forEach((t, i) => {
    const r = i + 2, k = tripKm(t), rate = rateFor(t.style), l = k * rate / 100, p = tripPrice(t);
    tripRows.push([
      { v: t.date, t: 'd', s: X.date }, S(cat(t.category).name), S(STYLES[t.style] || STYLES.calm), S(t.desc || ''),
      N(t.start, X.int), N(t.end, X.int), F(`F${r}-E${r}`, k, X.int),
      N(rate, X.num2), F(`G${r}*H${r}/100`, l, X.num2),
      priceCell(t, p), S(t.price > 0 ? 'dzienna' : p ? 'średnia z tankowań' : 'brak'),
      F(`IF(J${r}="","",I${r}*J${r})`, p ? l * p : null, X.num2),
    ]);
  });
  if (!tN) tripRows.push([S('Brak tras w tym miesiącu', X.sub)]);
  tripRows.push([S('Razem', X.total), null, null, null, null, null,
    F(`SUM(G2:G${tLast})`, s.km, X.totalInt), null, F(`SUM(I2:I${tLast})`, s.liters, X.totalNum2),
    null, null, F(`SUM(L2:L${tLast})`, s.cost ?? 0, X.totalNum2)]);

  /* --- Arkusz: Tankowania --- */
  const fuelRows = [['Data', 'Litry', 'Kwota (zł)', 'Cena za litr (zł)', 'Na fakturę', 'Zdjęcie paragonu']
    .map((h) => S(h, X.header))];
  fuels.forEach((f, i) => {
    const r = i + 2;
    fuelRows.push([{ v: f.date, t: 'd', s: X.date }, N(f.liters, X.num2), N(f.amount, X.num2),
      F(`IF(B${r}=0,"",C${r}/B${r})`, f.liters ? f.amount / f.liters : null, X.num2),
      S(f.invoice ? 'TAK' : 'NIE'), S(f.photo ? 'tak' : 'brak')]);
  });
  if (!fN) fuelRows.push([S('Brak tankowań w tym miesiącu', X.sub)]);
  fuelRows.push([S('Razem', X.total), F(`SUM(B2:B${fLast})`, s.fuelL, X.totalNum2),
    F(`SUM(C2:C${fLast})`, s.fuelA, X.totalNum2),
    F(`IF(B${fTot}=0,"",C${fTot}/B${fTot})`, s.fuelL ? s.fuelA / s.fuelL : null, X.totalNum2)]);

  /* --- Arkusz: Podsumowanie (liczone formułami z dwóch pozostałych) --- */
  const mn = monthName(ym);
  const sumRows = [
    [S(`Paliwo – ${mn}`, X.title)],
    [S(`Spalanie: dziadkowa ${fmt(db.settings.rate, 1)}, dałem pizdzie miodu ${fmt(db.settings.rateHard, 1)} l/100 km`, X.sub)],
    [S('Zmień liczby w arkuszach Trasy i Tankowania – podsumowanie przeliczy się samo.', X.sub)],
    [S('Wskaźnik', X.header), S('Wartość', X.header), S('Jednostka', X.header)],
    [S('Przejechane'), F(`Trasy!G${tTot}`, s.km, X.int), S('km')],
    [S('Spalone paliwo (szacunek)'), F(`Trasy!I${tTot}`, s.liters, X.num2), S('l')],
    [S('Koszt paliwa na trasach'), F(`Trasy!L${tTot}`, s.cost ?? 0, X.num2), S('zł')],
    [S('Średnie spalanie'), F(`IF(B5=0,"",B6/B5*100)`, s.km ? s.liters / s.km * 100 : null, X.num2), S('l/100 km')],
    [S('Zatankowano'), F(`Tankowania!B${fTot}`, s.fuelL, X.num2), S('l')],
    [S('Wydano na paliwo'), F(`Tankowania!C${fTot}`, s.fuelA, X.num2), S('zł')],
    [S('Średnia cena za litr'), F(`IF(B9=0,"",B10/B9)`, s.fuelL ? s.fuelA / s.fuelL : null, X.num2), S('zł/l')],
    [S('Na fakturę (litry)'), F(`SUMIF(Tankowania!E2:E${fLast},"TAK",Tankowania!B2:B${fLast})`, s.invL, X.num2), S('l')],
    [S('Na fakturę (kwota)'), F(`SUMIF(Tankowania!E2:E${fLast},"TAK",Tankowania!C2:C${fLast})`, s.invA, X.num2), S('zł')],
    [],
    ['Kategoria', 'Tras', 'Km', 'Litry', 'Koszt (zł)', 'Udział w kosztach'].map((h) => S(h, X.header)),
  ];
  const catStart = sumRows.length + 1;
  const cats = db.categories.filter((c) => s.trips.some((t) => t.category === c.id));
  const catTot = catStart + cats.length;
  const rng = (col) => `Trasy!$${col}$2:$${col}$${tLast}`;
  cats.forEach((c, i) => {
    const r = catStart + i, x = s.byCat.find((y) => y.c.id === c.id);
    sumRows.push([S(c.name), F(`COUNTIF(${rng('B')},A${r})`, x.count, X.int),
      F(`SUMIF(${rng('B')},A${r},${rng('G')})`, x.km, X.int),
      F(`SUMIF(${rng('B')},A${r},${rng('I')})`, x.liters, X.num2),
      F(`SUMIF(${rng('B')},A${r},${rng('L')})`, x.cost ?? 0, X.num2),
      F(`IF($E$${catTot}=0,"",E${r}/$E$${catTot})`, s.cost ? (x.cost ?? 0) / s.cost : null, X.pct)]);
  });
  const last = Math.max(catTot - 1, catStart);
  sumRows.push([S('Razem', X.total), F(`SUM(B${catStart}:B${last})`, s.trips.length, X.totalInt),
    F(`SUM(C${catStart}:C${last})`, s.km, X.totalInt), F(`SUM(D${catStart}:D${last})`, s.liters, X.totalNum2),
    F(`SUM(E${catStart}:E${last})`, s.cost ?? 0, X.totalNum2)]);

  return buildXlsx([
    { name: 'Podsumowanie', rows: sumRows, cols: [30, 14, 12, 12, 14, 18] },
    { name: 'Trasy', rows: tripRows, cols: [12, 14, 20, 28, 13, 14, 8, 12, 10, 11, 18, 12], freeze: 1,
      filter: tN ? `A1:L${tN + 1}` : null, heights: { 0: 32 } },
    { name: 'Tankowania', rows: fuelRows, cols: [12, 10, 12, 14, 12, 16], freeze: 1, heights: { 0: 32 } },
  ]);
}

async function shareOrDownload(content, filename, mime) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const file = new File([blob], filename, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

$('#export-xlsx').addEventListener('click', () => {
  const ym = currentMonth();
  shareOrDownload(buildWorkbook(ym), `paliwo-${ym}.xlsx`,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
});

$('#export-csv').addEventListener('click', () => {
  const ym = currentMonth();
  shareOrDownload(buildCsv(ym), `paliwo-${ym}.csv`, 'text/csv;charset=utf-8');
});

/* ============ USTAWIENIA ============ */
[['#rate', 'rate'], ['#rate-hard', 'rateHard']].forEach(([sel, key]) => $(sel).addEventListener('change', () => {
  const r = num($(sel).value);
  if (r <= 0) { alert('Podaj spalanie większe od zera.'); $(sel).value = numStr(db.settings[key]); return; }
  db.settings[key] = r;
  if (save()) render();
}));

function renderCategories() {
  $('#cat-list').innerHTML = db.categories.map((c) => {
    const n = db.trips.filter((t) => t.category === c.id).length;
    return `<div class="row has-icon tap" data-cat-edit="${c.id}">
      <div class="badge" style="background:${c.color}">${ico(c.icon)}</div>
      <div class="row-main"><div class="row-title">${esc(c.name)}</div><div class="row-sub">${trasy(n)}</div></div>
      ${c.id === 'inne' ? '' : `<button class="del-x" data-cat-del="${c.id}">Usuń</button>`}
    </div>`;
  }).join('');
}

$('#cat-list').addEventListener('click', (e) => {
  const del = e.target.closest('[data-cat-del]');
  if (del) {
    e.stopPropagation();
    const c = cat(del.dataset.catDel);
    const n = db.trips.filter((t) => t.category === c.id).length;
    if (!confirm(`Usunąć kategorię „${c.name}”?${n ? ` ${n} tras trafi do „Inne”.` : ''}`)) return;
    db.trips.forEach((t) => { if (t.category === c.id) t.category = 'inne'; });
    db.categories = db.categories.filter((x) => x.id !== c.id);
    save(); render();
    return;
  }
  const ed = e.target.closest('[data-cat-edit]');
  if (ed) {
    const c = cat(ed.dataset.catEdit);
    const name = prompt('Nowa nazwa kategorii:', c.name);
    if (name && name.trim()) { c.name = name.trim().slice(0, 24); save(); render(); }
  }
});

$('#add-cat').addEventListener('click', () => {
  const name = $('#new-cat-name').value.trim();
  if (!name) return $('#new-cat-name').focus();

  const used = db.categories.map((c) => c.color);
  const color = COLORS.find((c) => !used.includes(c)) || COLORS[db.categories.length % COLORS.length];
  db.categories.splice(db.categories.length - 1, 0, { id: uid(), name: name.slice(0, 24), icon: newCatIcon, color });
  $('#new-cat-name').value = '';
  save(); render();
});

$('#backup-export').addEventListener('click', () => {
  shareOrDownload(JSON.stringify(db), `paliwo-kopia-${today()}.json`, 'application/json');
});

$('#backup-import').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!Array.isArray(d.trips) || !Array.isArray(d.fuels)) throw new Error();
    if (!confirm(`Wczytać kopię? (${d.trips.length} tras, ${d.fuels.length} tankowań). Obecne dane zostaną ZASTĄPIONE.`)) return;
    const backup = db;
    db = normalize(d);
    if (!save()) db = backup;
    render();
  } catch {
    alert('To nie jest poprawny plik kopii.');
  }
});

let newCatIcon = 'star';
function renderIconPicker() {
  $('#icon-picker').innerHTML = CATEGORY_ICONS.map((k) =>
    `<button type="button" class="icon-opt ${k === newCatIcon ? 'sel' : ''}" data-icon="${k}" aria-label="${k}">${ico(k)}</button>`).join('');
}
$('#icon-picker').addEventListener('click', (e) => {
  const b = e.target.closest('[data-icon]');
  if (b) { newCatIcon = b.dataset.icon; renderIconPicker(); }
});

function renderSettings() {
  renderIconPicker();
  if (document.activeElement !== $('#rate')) $('#rate').value = numStr(db.settings.rate);
  if (document.activeElement !== $('#rate-hard')) $('#rate-hard').value = numStr(db.settings.rateHard);
  renderCategories();
  const kb = Math.round((localStorage.getItem(KEY) || '').length * 2 / 1024);
  $('#storage-info').textContent = `Zajęte: ok. ${kb} KB z ok. 5 MB. Najwięcej zajmują zdjęcia paragonów. Dane są tylko na tym urządzeniu – rób kopię.`;
}

/* ============ Render ============ */
function render() {
  const mn = monthName(currentMonth());
  $('#month-text').textContent = mn[0].toUpperCase() + mn.slice(1);
  renderTrips();
  renderFuels();
  renderSummary();
  renderSettings();
}

render();

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
