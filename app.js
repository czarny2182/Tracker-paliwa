'use strict';

/* ============ Dane / localStorage ============ */
const KEY = 'trackerPaliwa.v1';
const DEFAULT_RATE = 6.5;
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
    settings: Object.assign({ rate: DEFAULT_RATE }, d.settings),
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
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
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
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tripKm = (t) => Math.max(0, t.end - t.start);
const litersFor = (km) => km * db.settings.rate / 100;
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

/* ============ Nawigacja ============ */
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === tab.dataset.view));
    window.scrollTo(0, 0);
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

function renderCatPicker() {
  $('#cat-picker').innerHTML = db.categories.map((c) => `
    <button type="button" class="cat-chip ${c.id === selectedCat ? 'sel' : ''}" style="--c:${c.color}" data-cat="${c.id}">
      <span class="badge" style="background:${c.color}">${ico(c.icon)}</span><span>${esc(c.name)}</span>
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
    box.innerHTML = '<span class="big">— km</span><span class="sub">wpisz stany licznika</span>';
    return;
  }
  const km = e - s;
  if (km < 0) {
    box.classList.add('bad');
    box.innerHTML = '<span class="big">Błąd</span><span class="sub">koniec mniejszy niż start</span>';
    return;
  }
  const l = litersFor(km), p = pricePerLiter(tripForm.date.value.slice(0, 7) || currentMonth());
  box.innerHTML = `<span class="big">${fmt(km, 0)} km</span>
    <span class="sub">≈ ${fmt(l, 2)} l${p ? ` · ≈ ${fmt(l * p, 2)} zł` : ''}</span>`;
}
['input', 'change'].forEach((ev) => tripForm.addEventListener(ev, updateTripCalc));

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
    selectedCat = trip.category;
  } else {
    tripForm.date.value = today();
    const lastEnd = db.trips.reduce((m, t) => Math.max(m, t.end), 0);
    if (lastEnd) tripForm.start.value = lastEnd;
    if (!db.categories.some((c) => c.id === selectedCat)) selectedCat = db.categories[0].id;
  }
  renderCatPicker();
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
  const data = { date: tripForm.date.value, start, end, category: selectedCat, desc: tripForm.desc.value.trim() };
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

function emptyState(illu, title, text) {
  return `<div class="empty">${ILLUSTRATIONS[illu]}<strong>${title}</strong>${text}</div>`;
}

function renderTrips() {
  const ym = currentMonth();
  const list = inMonth(db.trips, ym);
  const km = list.reduce((s, t) => s + tripKm(t), 0);
  const p = pricePerLiter(ym);
  $('#trip-chips').innerHTML = list.length ? `
    <div class="mini"><div class="l">Kilometry</div><div class="v">${fmt(km, 0)} km</div></div>
    <div class="mini"><div class="l">Spalone</div><div class="v">${fmt(litersFor(km), 1)} l</div></div>
    ${p ? `<div class="mini"><div class="l">Koszt</div><div class="v">${fmt(litersFor(km) * p, 0)} zł</div></div>` : ''}
    <div class="mini"><div class="l">Tras</div><div class="v">${list.length}</div></div>` : '';
  if (!list.length) {
    $('#trip-list').innerHTML = emptyState('road', 'Brak tras', `w miesiącu: ${monthName(ym)}.<br>Dotknij <b>+</b>, żeby dodać.`);
    return;
  }
  $('#trip-list').innerHTML = groupByDay(list, (t) => {
    const c = cat(t.category), k = tripKm(t), l = litersFor(k);
    return `<div class="row has-icon tap" data-trip="${t.id}">
      <div class="badge" style="background:${c.color}">${ico(c.icon)}</div>
      <div class="row-main">
        <div class="row-title">${esc(t.desc || c.name)}</div>
        <div class="row-sub">${esc(c.name)} · ${t.start} → ${t.end}</div>
      </div>
      <div class="row-value"><div class="v">${fmt(k, 0)} km</div><div class="s">${fmt(l, 1)} l${p ? ` · ${fmt(l * p, 0)} zł` : ''}</div></div>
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
    ? `<span class="big">${fmt(a / l, 2)} zł/l</span><span class="sub">cena za litr</span>`
    : '<span class="big">— zł/l</span><span class="sub">cena za litr</span>';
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
    fuelForm.liters.value = fuel.liters;
    fuelForm.amount.value = fuel.amount;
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
  $('#fuel-chips').innerHTML = list.length ? `
    <div class="mini"><div class="l">Zatankowano</div><div class="v">${fmt(L, 1)} l</div></div>
    <div class="mini"><div class="l">Wydano</div><div class="v">${fmt(A, 0)} zł</div></div>
    <div class="mini"><div class="l">Śr. cena</div><div class="v">${fmt(A / L, 2)} zł/l</div></div>` : '';
  if (!list.length) {
    $('#fuel-list').innerHTML = emptyState('pump', 'Brak tankowań', `w miesiącu: ${monthName(ym)}.<br>Dotknij <b>+</b>, żeby dodać.`);
    return;
  }
  $('#fuel-list').innerHTML = groupByDay(list, (f) => `
    <div class="row has-icon tap" data-fuel="${f.id}">
      ${f.photo ? `<img class="thumb" src="${f.photo}" alt="">` : '<div class="badge" style="background:#30d158"><svg><use href="#i-fuel"/></svg></div>'}
      <div class="row-main">
        <div class="row-title">${fmt(f.liters, 2)} l${f.invoice ? '<span class="tag">FAKTURA</span>' : ''}</div>
        <div class="row-sub">${f.liters ? `${fmt(f.amount / f.liters, 2)} zł/l` : ''}</div>
      </div>
      <div class="row-value"><div class="v">${fmt(f.amount, 2)} zł</div></div>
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
    const k = trips.filter((t) => t.category === c.id).reduce((s, t) => s + tripKm(t), 0);
    return { c, km: k, liters: litersFor(k), cost: price ? litersFor(k) * price : null,
      count: trips.filter((t) => t.category === c.id).length };
  }).filter((x) => x.count).sort((a, b) => b.km - a.km);
  const fuelL = fuels.reduce((s, f) => s + f.liters, 0);
  const fuelA = fuels.reduce((s, f) => s + f.amount, 0);
  const inv = fuels.filter((f) => f.invoice);
  return {
    trips, fuels, price, km, byCat,
    liters: litersFor(km), cost: price ? litersFor(km) * price : null,
    fuelL, fuelA,
    invL: inv.reduce((s, f) => s + f.liters, 0), invA: inv.reduce((s, f) => s + f.amount, 0),
  };
}

function renderSummary() {
  const ym = currentMonth();
  const s = summary(ym);
  const maxKm = Math.max(1, ...s.byCat.map((x) => x.km));
  $('#summary').innerHTML = `
    <div class="hero">
      <div class="l">Przejechane w ${MONTH_LOC[Number(ym.slice(5, 7)) - 1]}</div>
      <div class="v">${fmt(s.km, 0)} km</div>
      <div class="s">≈ ${fmt(s.liters, 1)} l paliwa${s.cost != null ? ` · ≈ ${fmt(s.cost, 2)} zł` : ''}</div>
    </div>
    <div class="tiles">
      <div class="tile"><div class="l">${ico('fuel')}Zatankowano</div><div class="v">${fmt(s.fuelL, 1)} l</div><div class="s">${fmt(s.fuelA, 2)} zł</div></div>
      <div class="tile"><div class="l">${ico('price')}Śr. cena</div><div class="v">${s.price ? fmt(s.price, 2) : '—'}</div><div class="s">zł za litr</div></div>
      <div class="tile"><div class="l">${ico('receipt')}Na fakturę</div><div class="v">${fmt(s.invL, 1)} l</div><div class="s">${fmt(s.invA, 2)} zł</div></div>
      <div class="tile"><div class="l">${ico('car')}Tras</div><div class="v">${s.trips.length}</div><div class="s">spalanie ${fmt(db.settings.rate, 1)} l/100</div></div>
    </div>
    <p class="group-header">Według kategorii</p>
    ${s.byCat.length ? `<div class="group">${s.byCat.map((x) => `
      <div class="row has-icon">
        <div class="badge" style="background:${x.c.color}">${ico(x.c.icon)}</div>
        <div class="row-main">
          <div class="row-title">${esc(x.c.name)}</div>
          <div class="row-sub">${x.count} ${x.count === 1 ? 'trasa' : x.count < 5 ? 'trasy' : 'tras'} · ${fmt(x.liters, 1)} l</div>
          <div class="cat-bar"><span style="width:${x.km / maxKm * 100}%;background:${x.c.color}"></span></div>
        </div>
        <div class="row-value"><div class="v">${fmt(x.km, 0)} km</div><div class="s">${x.cost != null ? `${fmt(x.cost, 2)} zł` : '—'}</div></div>
      </div>`).join('')}</div>` : '<div class="group"><div class="row" style="color:var(--label-2)">Brak tras w tym miesiącu</div></div>'}
    ${s.price ? '' : '<p class="footnote">Dodaj tankowanie, żeby policzyć koszt w złotówkach.</p>'}`;
}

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
  rows.push([`Spalanie: ${csvNum(db.settings.rate, 1)} l/100 km`, `Średnia cena: ${s.price ? csvNum(s.price) + ' zł/l' : 'brak'}`]);
  rows.push([]);
  rows.push(['TRASY']);
  rows.push(['Data', 'Kategoria', 'Opis', 'Licznik start', 'Licznik koniec', 'Km', 'Litry', 'Koszt (zł)']);
  [...s.trips].reverse().forEach((t) => {
    const k = tripKm(t), l = litersFor(k);
    rows.push([fmtDate(t.date), cat(t.category).name, t.desc, t.start, t.end, k, csvNum(l), csvNum(s.price ? l * s.price : null)]);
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

async function shareOrDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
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

$('#export-csv').addEventListener('click', () => {
  const ym = currentMonth();
  shareOrDownload(buildCsv(ym), `paliwo-${ym}.csv`, 'text/csv;charset=utf-8');
});

/* ============ USTAWIENIA ============ */
$('#rate').addEventListener('change', () => {
  const r = num($('#rate').value);
  if (r <= 0) { alert('Podaj spalanie większe od zera.'); $('#rate').value = db.settings.rate; return; }
  db.settings.rate = r;
  if (save()) render();
});

function renderCategories() {
  $('#cat-list').innerHTML = db.categories.map((c) => {
    const n = db.trips.filter((t) => t.category === c.id).length;
    return `<div class="row has-icon tap" data-cat-edit="${c.id}">
      <div class="badge" style="background:${c.color}">${ico(c.icon)}</div>
      <div class="row-main"><div class="row-title">${esc(c.name)}</div><div class="row-sub">${n} ${n === 1 ? 'trasa' : 'tras'}</div></div>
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
  if (document.activeElement !== $('#rate')) $('#rate').value = db.settings.rate;
  renderCategories();
  const kb = Math.round((localStorage.getItem(KEY) || '').length * 2 / 1024);
  $('#storage-info').textContent = `Zajęte: ok. ${kb} KB z ok. 5 MB. Najwięcej zajmują zdjęcia paragonów. Dane są tylko na tym urządzeniu – rób kopię.`;
}

/* ============ Render ============ */
function render() {
  $('#month-text').textContent = monthName(currentMonth());
  renderTrips();
  renderFuels();
  renderSummary();
  renderSettings();
}

render();

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
