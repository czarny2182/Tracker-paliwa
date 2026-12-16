'use strict';

/* ============ Dane / localStorage ============ */
const KEY = 'trackerPaliwa.v1';
const DEFAULT_RATE = 6.5;

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.trips) && Array.isArray(d.fuels)) {
      d.settings = Object.assign({ rate: DEFAULT_RATE }, d.settings);
      return d;
    }
  } catch (e) { /* uszkodzone dane – start od zera */ }
  return { trips: [], fuels: [], settings: { rate: DEFAULT_RATE } };
}

let db = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    alert('Brak miejsca w pamięci przeglądarki! Zrób kopię zapasową i usuń stare zdjęcia paragonów.');
    db = load(); // cofnij zmianę, której nie dało się zapisać
    return false;
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ============ Pomocnicze ============ */
const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const thisMonth = () => today().slice(0, 7);
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
const fmt = (n, d = 1) => n.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tripKm = (t) => Math.max(0, t.end - t.start);
const litersFor = (km) => km * db.settings.rate / 100;
const monthName = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
};

const monthEl = $('#month');
monthEl.value = thisMonth();
const currentMonth = () => monthEl.value || thisMonth();

const inMonth = (arr, ym) => arr
  .filter((x) => x.date.startsWith(ym))
  .sort((a, b) => b.date.localeCompare(a.date) || (b.start ?? 0) - (a.start ?? 0));

/* ============ Zakładki ============ */
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === tab.dataset.view));
    window.scrollTo(0, 0);
  });
});
monthEl.addEventListener('change', render);

/* Zamknięcie dialogów przyciskiem "Anuluj"/"Zamknij" */
document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => b.closest('dialog').close()));

/* ============ TRASY ============ */
const tripDialog = $('#trip-dialog');
const tripForm = $('#trip-form');
let editingTripId = null;

function updateTripCalc() {
  const s = num(tripForm.start.value), e = num(tripForm.end.value);
  const km = e - s;
  const type = tripForm.type.value;
  let txt = '— km';
  if (tripForm.start.value && tripForm.end.value) {
    txt = km >= 0 ? `${fmt(km, 0)} km` : 'Koniec mniejszy niż start!';
    if (km > 0 && type === 'sluzbowa') txt += ` · ${fmt(litersFor(km), 2)} l`;
  }
  $('#trip-calc').textContent = txt;
}
['input', 'change'].forEach((ev) => tripForm.addEventListener(ev, updateTripCalc));

function openTrip(trip) {
  editingTripId = trip ? trip.id : null;
  $('#trip-title').textContent = trip ? 'Edytuj trasę' : 'Nowa trasa';
  $('#trip-error').textContent = '';
  tripForm.reset();
  if (trip) {
    tripForm.date.value = trip.date;
    tripForm.start.value = trip.start;
    tripForm.end.value = trip.end;
    tripForm.type.value = trip.type;
    tripForm.desc.value = trip.desc;
  } else {
    tripForm.date.value = today();
    // podpowiedź: start = najwyższy stan licznika z dotychczasowych tras
    const lastEnd = db.trips.reduce((m, t) => Math.max(m, t.end), 0);
    if (lastEnd) tripForm.start.value = lastEnd;
  }
  updateTripCalc();
  tripDialog.showModal();
}

tripForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const start = num(tripForm.start.value), end = num(tripForm.end.value);
  if (!tripForm.date.value) return ($('#trip-error').textContent = 'Podaj datę.');
  if (end <= start) return ($('#trip-error').textContent = 'Stan końcowy musi być większy niż startowy.');
  const clash = db.trips.find((t) => t.id !== editingTripId && start < t.end && end > t.start);
  if (clash && !confirm(`Uwaga: zakres licznika ${start}–${end} nachodzi na trasę z ${fmtDate(clash.date)} (${clash.start}–${clash.end}). Te same kilometry policzysz dwa razy. Zapisać mimo to?`)) return;
  const data = {
    date: tripForm.date.value,
    start, end,
    type: tripForm.type.value,
    desc: tripForm.desc.value.trim(),
  };
  if (editingTripId) Object.assign(db.trips.find((t) => t.id === editingTripId), data);
  else db.trips.push({ id: uid(), ...data });
  if (save()) {
    tripDialog.close();
    monthEl.value = data.date.slice(0, 7);
    render();
  }
});

$('#add-trip').addEventListener('click', () => openTrip(null));

function renderTrips() {
  const list = inMonth(db.trips, currentMonth());
  const el = $('#trip-list');
  if (!list.length) { el.innerHTML = `<div class="empty">Brak tras w miesiącu: ${monthName(currentMonth())}</div>`; return; }
  el.innerHTML = list.map((t) => {
    const km = tripKm(t);
    const biz = t.type === 'sluzbowa';
    return `<div class="item">
      <div class="main">
        <div class="title">${fmt(km, 0)} km
          <span class="tag ${biz ? 'biz' : 'priv'}">${biz ? 'SŁUŻBOWA' : 'PRYWATNA'}</span></div>
        <div class="meta">${fmtDate(t.date)} · licznik ${t.start} → ${t.end}${biz ? ` · ${fmt(litersFor(km), 2)} l` : ''}</div>
        ${t.desc ? `<div class="meta">${esc(t.desc)}</div>` : ''}
      </div>
      <div class="buttons">
        <button class="btn small" data-edit-trip="${t.id}">✏️ Edytuj</button>
        <button class="btn small danger" data-del-trip="${t.id}">🗑 Usuń</button>
      </div>
    </div>`;
  }).join('');
}

$('#trip-list').addEventListener('click', (e) => {
  const ed = e.target.closest('[data-edit-trip]');
  const del = e.target.closest('[data-del-trip]');
  if (ed) openTrip(db.trips.find((t) => t.id === ed.dataset.editTrip));
  if (del && confirm('Na pewno usunąć tę trasę?')) {
    db.trips = db.trips.filter((t) => t.id !== del.dataset.delTrip);
    save(); render();
  }
});

/* ============ TANKOWANIA ============ */
const fuelDialog = $('#fuel-dialog');
const fuelForm = $('#fuel-form');
let editingFuelId = null;
let pendingPhoto = null; // dataURL miniatury albo null

function showPhotoPreview() {
  const box = $('#photo-preview');
  if (!pendingPhoto) { box.innerHTML = '<span class="hint">Brak zdjęcia</span>'; return; }
  box.innerHTML = `<img src="${pendingPhoto}" alt="Miniatura"><button type="button" class="btn small danger" id="photo-remove">Usuń zdjęcie</button>`;
  $('#photo-remove').addEventListener('click', () => { pendingPhoto = null; showPhotoPreview(); });
}

/* Zmniejsza zdjęcie do miniatury JPEG (dłuższy bok max 1000 px), żeby nie zapchać localStorage */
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
  try {
    $('#photo-preview').innerHTML = '<span class="hint">Przetwarzam…</span>';
    pendingPhoto = await makeThumbnail(file);
  } catch (err) {
    alert(err.message);
  }
  showPhotoPreview();
});

function openFuel(fuel) {
  editingFuelId = fuel ? fuel.id : null;
  $('#fuel-title').textContent = fuel ? 'Edytuj tankowanie' : 'Nowe tankowanie';
  $('#fuel-error').textContent = '';
  fuelForm.reset();
  if (fuel) {
    fuelForm.date.value = fuel.date;
    fuelForm.liters.value = fuel.liters;
    fuelForm.amount.value = fuel.amount;
    fuelForm.invoice.checked = fuel.invoice;
    pendingPhoto = fuel.photo || null;
  } else {
    fuelForm.date.value = today();
    fuelForm.invoice.checked = true;
    pendingPhoto = null;
  }
  showPhotoPreview();
  fuelDialog.showModal();
}

fuelForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const liters = num(fuelForm.liters.value), amount = num(fuelForm.amount.value);
  if (!fuelForm.date.value) return ($('#fuel-error').textContent = 'Podaj datę.');
  if (liters <= 0) return ($('#fuel-error').textContent = 'Podaj liczbę litrów większą od zera.');
  const data = {
    date: fuelForm.date.value,
    liters, amount,
    invoice: fuelForm.invoice.checked,
    photo: pendingPhoto,
  };
  if (editingFuelId) Object.assign(db.fuels.find((f) => f.id === editingFuelId), data);
  else db.fuels.push({ id: uid(), ...data });
  if (save()) {
    fuelDialog.close();
    monthEl.value = data.date.slice(0, 7);
    render();
  }
});

$('#add-fuel').addEventListener('click', () => openFuel(null));

function renderFuels() {
  const list = inMonth(db.fuels, currentMonth());
  const el = $('#fuel-list');
  if (!list.length) { el.innerHTML = `<div class="empty">Brak tankowań w miesiącu: ${monthName(currentMonth())}</div>`; return; }
  el.innerHTML = list.map((f) => `<div class="item">
      <div class="main">
        <div class="title">${fmt(f.liters, 2)} l · ${fmt(f.amount, 2)} zł
          ${f.invoice ? '<span class="tag inv">FAKTURA</span>' : ''}</div>
        <div class="meta">${fmtDate(f.date)}${f.liters ? ` · ${fmt(f.amount / f.liters, 2)} zł/l` : ''}</div>
      </div>
      ${f.photo ? `<img class="thumb" src="${f.photo}" alt="Paragon" data-photo="${f.id}">` : '<span></span>'}
      <div class="buttons">
        <button class="btn small" data-edit-fuel="${f.id}">✏️ Edytuj</button>
        <button class="btn small danger" data-del-fuel="${f.id}">🗑 Usuń</button>
      </div>
    </div>`).join('');
}

$('#fuel-list').addEventListener('click', (e) => {
  const ed = e.target.closest('[data-edit-fuel]');
  const del = e.target.closest('[data-del-fuel]');
  const ph = e.target.closest('[data-photo]');
  if (ed) openFuel(db.fuels.find((f) => f.id === ed.dataset.editFuel));
  if (del && confirm('Na pewno usunąć to tankowanie (razem ze zdjęciem)?')) {
    db.fuels = db.fuels.filter((f) => f.id !== del.dataset.delFuel);
    save(); render();
  }
  if (ph) {
    $('#photo-full').src = db.fuels.find((f) => f.id === ph.dataset.photo).photo;
    $('#photo-dialog').showModal();
  }
});

/* ============ PODSUMOWANIE ============ */
function summary(ym) {
  const trips = inMonth(db.trips, ym);
  const fuels = inMonth(db.fuels, ym);
  const kmBiz = trips.filter((t) => t.type === 'sluzbowa').reduce((s, t) => s + tripKm(t), 0);
  const kmPriv = trips.filter((t) => t.type === 'prywatna').reduce((s, t) => s + tripKm(t), 0);
  const due = litersFor(kmBiz);
  const inv = fuels.filter((f) => f.invoice);
  const invLiters = inv.reduce((s, f) => s + f.liters, 0);
  const invAmount = inv.reduce((s, f) => s + f.amount, 0);
  const allLiters = fuels.reduce((s, f) => s + f.liters, 0);
  const allAmount = fuels.reduce((s, f) => s + f.amount, 0);
  return { trips, fuels, kmBiz, kmPriv, due, invLiters, invAmount, allLiters, allAmount, diff: due - invLiters };
}

function renderSummary() {
  const ym = currentMonth();
  const s = summary(ym);
  const diffCls = s.diff >= 0 ? 'plus' : 'minus';
  const diffTxt = s.diff >= 0
    ? 'Na plusie – zatankowałeś na firmę mniej, niż Ci się należy.'
    : 'Na minusie – zatankowałeś na firmę więcej, niż wynika ze służbowych km.';
  $('#summary').innerHTML = `
    <div class="card wide"><div class="label">Miesiąc</div><div class="value" style="font-size:22px">${monthName(ym)}</div>
      <div class="sub">Norma: ${fmt(db.settings.rate, 1)} l/100 km</div></div>
    <div class="card"><div class="label">Km służbowe</div><div class="value">${fmt(s.kmBiz, 0)}</div></div>
    <div class="card"><div class="label">Km prywatne</div><div class="value">${fmt(s.kmPriv, 0)}</div></div>
    <div class="card"><div class="label">Należy się na firmę</div><div class="value">${fmt(s.due, 2)} l</div></div>
    <div class="card"><div class="label">Zatankowano na fakturę</div><div class="value">${fmt(s.invLiters, 2)} l</div>
      <div class="sub">${fmt(s.invAmount, 2)} zł</div></div>
    <div class="card wide"><div class="label">Różnica (należne − na fakturę)</div>
      <div class="value ${diffCls}">${s.diff >= 0 ? '+' : ''}${fmt(s.diff, 2)} l</div>
      <div class="sub">${diffTxt}</div></div>
    <div class="card wide"><div class="label">Wszystkie tankowania (z prywatnymi)</div>
      <div class="value" style="font-size:22px">${fmt(s.allLiters, 2)} l · ${fmt(s.allAmount, 2)} zł</div></div>`;
}

/* ============ CSV ============ */
function csvCell(v) {
  const s = String(v ?? '');
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csvNum = (n, d = 2) => n.toFixed(d).replace('.', ','); // polski Excel: przecinek dziesiętny

function buildCsv(ym) {
  const s = summary(ym);
  const rows = [];
  rows.push([`Rozliczenie paliwa – ${monthName(ym)}`]);
  rows.push([`Norma spalania: ${csvNum(db.settings.rate, 1)} l/100 km`]);
  rows.push([]);
  rows.push(['TRASY']);
  rows.push(['Data', 'Licznik start', 'Licznik koniec', 'Km', 'Typ', 'Opis', 'Litry (służbowe)']);
  [...s.trips].reverse().forEach((t) => {
    const km = tripKm(t);
    rows.push([fmtDate(t.date), t.start, t.end, km, t.type === 'sluzbowa' ? 'Służbowa' : 'Prywatna', t.desc,
      t.type === 'sluzbowa' ? csvNum(litersFor(km)) : '']);
  });
  rows.push([]);
  rows.push(['TANKOWANIA']);
  rows.push(['Data', 'Litry', 'Kwota (zł)', 'Na fakturę firmową', 'Zdjęcie']);
  [...s.fuels].reverse().forEach((f) => {
    rows.push([fmtDate(f.date), csvNum(f.liters), csvNum(f.amount), f.invoice ? 'TAK' : 'NIE', f.photo ? 'tak' : 'brak']);
  });
  rows.push([]);
  rows.push(['PODSUMOWANIE']);
  rows.push(['Km służbowe', s.kmBiz]);
  rows.push(['Km prywatne', s.kmPriv]);
  rows.push(['Litry należne na firmę', csvNum(s.due)]);
  rows.push(['Litry zatankowane na fakturę', csvNum(s.invLiters)]);
  rows.push(['Kwota na fakturę (zł)', csvNum(s.invAmount)]);
  rows.push(['Różnica (należne − na fakturę) [l]', csvNum(s.diff)]);
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}

async function shareOrDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const file = new File([blob], filename, { type: mime });
  // iPhone/iPad: arkusz "Udostępnij" (Mail, WhatsApp, Pliki…)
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

/* ============ USTAWIENIA / KOPIA ============ */
$('#save-rate').addEventListener('click', () => {
  const r = num($('#rate').value);
  if (r <= 0) return alert('Podaj normę większą od zera.');
  db.settings.rate = r;
  if (save()) { render(); alert('Zapisano normę: ' + fmt(r, 1) + ' l/100 km'); }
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
    db = { trips: d.trips, fuels: d.fuels, settings: Object.assign({ rate: DEFAULT_RATE }, d.settings) };
    if (!save()) db = backup;
    render();
  } catch {
    alert('To nie jest poprawny plik kopii.');
  }
});

function renderSettings() {
  $('#rate').value = db.settings.rate;
  const kb = Math.round((localStorage.getItem(KEY) || '').length * 2 / 1024);
  $('#storage-info').textContent = `Zajęte miejsce: ok. ${kb} KB (limit przeglądarki to zwykle ok. 5 MB). Zdjęcia zajmują najwięcej.`;
}

/* ============ Render ============ */
function render() {
  renderTrips();
  renderFuels();
  renderSummary();
  renderSettings();
}

render();

// Poproś przeglądarkę, żeby nie kasowała danych (działa m.in. w Safari po dodaniu do ekranu głównego)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
