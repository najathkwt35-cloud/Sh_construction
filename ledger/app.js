const $ = id => document.getElementById(id);
const text = (id, s) => { $(id).textContent = s; };
const money = c => 'LKR ' + (c / 100).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const shortMoney = c => {
  const n = Math.abs(c) / 100;
  const sign = c < 0 ? '-' : '';
  if (n >= 1000000) return sign + (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return sign + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k';
  return sign + Math.round(n);
};
const localDay = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const child of children) el.append(child);
  return el;
}

const ICONS = {
  balance: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z' }),
    svgEl('path', { d: 'M16 12h5' }),
    svgEl('circle', { cx: '16.5', cy: '12', r: '1' })
  ]),
  income: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M12 19V5m-6 6 6-6 6 6' })
  ]),
  jcb: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M4 17h10l3-6h3v6h-2M6 17V9h5l2 4' }),
    svgEl('circle', { cx: '7', cy: '18', r: '2' }),
    svgEl('circle', { cx: '15', cy: '18', r: '2' })
  ]),
  salary: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('circle', { cx: '12', cy: '8', r: '4' }),
    svgEl('path', { d: 'M4 20a8 8 0 0 1 16 0' })
  ]),
  expense: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M12 5v14m6-6-6 6-6-6' })
  ]),
  pending: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('circle', { cx: '12', cy: '12', r: '9' }),
    svgEl('path', { d: 'M12 7v5l3 2' })
  ]),
  empty: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' }),
    svgEl('path', { d: 'M3 10h18M8 15h8' })
  ]),
  chart: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M4 19h16M7 16V9m5 7V5m5 11v-4' })
  ]),
  check: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'm5 12 5 5L20 7' })
  ]),
  edit: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z' })
  ]),
  trash: () => svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, [
    svgEl('path', { d: 'M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14' })
  ])
};

let state = fresh(), editing = null, unlockedPin, brokenRaw, undoTimer, removed = null;
function notice(message) { text('status', message); }
function guard() { check(unlockedPin === localStorage.getItem(pinKey), 'Please unlock the ledger.'); }

function refresh() {
  try { guard(); state = readLedger(); }
  catch (e) {
    if (unlockedPin !== localStorage.getItem(pinKey)) { lock(); return; }
    brokenRaw = localStorage.getItem(ledgerKey); state = fresh(); $('dashboard').hidden = true; $('recovery').hidden = false;
    try { localStorage.setItem(ledgerKey + '-damaged', brokenRaw); text('damage', 'The ledger could not be read. A copy was kept on this device.'); }
    catch { text('damage', 'The ledger could not be read. Download the damaged copy before starting fresh.'); }
    return;
  }
  brokenRaw = undefined; $('recovery').hidden = true; $('dashboard').hidden = false; render();
}

async function change(fn) {
  try { await exclusive(() => { guard(); const latest = readLedger(); fn(latest); localStorage.setItem(ledgerKey, JSON.stringify(validate(latest))); }); refresh(); return true; }
  catch (e) { refresh(); notice(e.message); return false; }
}

function download(blob, name) {
  if (window.LedgerAndroid) {
    const reader = new FileReader();
    reader.onload = () => window.LedgerAndroid.save(name, blob.type || 'text/plain', reader.result.split(',')[1]);
    reader.onerror = () => notice('Could not read the export.');
    reader.readAsDataURL(blob);
    return;
  }
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function clearUndo() { clearTimeout(undoTimer); removed = null; $('undoBar').hidden = true; }
function clearEdit() { editing = null; $('entry').reset(); $('entryDate').value = $('day').value; text('submitEntry', 'Add entry'); $('cancel').hidden = true; fields(); }

async function removeRow(row) {
  if (await change(d => d.entries.splice(sameRow(d, row), 1))) {
    clearUndo(); removed = row; $('undoBar').hidden = false; text('undoText', 'Removed ' + row.description + '.'); undoTimer = setTimeout(clearUndo, 8000);
    if (editing?.id === row.id) clearEdit();
  }
}

$('undo').onclick = async () => {
  const row = removed;
  if (row && await change(d => { check(!d.entries.some(r => r.id === row.id), 'Entry already exists.'); d.entries.push(row); })) clearUndo();
};

function editRow(r) {
  editing = r; $('type').value = r.hours != null ? 'JCB' : r.type; $('entryDate').value = r.date; $('description').value = r.description; $('amount').value = r.rate / 100;
  $('days').value = r.days; $('hours').value = r.hours ?? ''; fillExtras(r); fields(); text('submitEntry', 'Save changes'); $('cancel').hidden = false; $('amount').focus();
}
$('cancel').onclick = clearEdit;

$('backup').onclick = async () => {
  const stamp = new Date().toISOString();
  await change(d => { d.lastBackup = stamp; download(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }), 'SH-Backup-' + localDay() + '.json'); });
};

async function replaceLedger(next, expected) {
  await exclusive(() => {
    guard(); check(localStorage.getItem(ledgerKey) === expected, 'Ledger changed in another tab. Review it and try again.');
    if (brokenRaw !== undefined && localStorage.getItem(ledgerKey + '-damaged') !== brokenRaw) localStorage.setItem(ledgerKey + '-damaged', brokenRaw);
    localStorage.setItem(ledgerKey, JSON.stringify(validate(next)));
  });
  clearUndo(); clearEdit(); refresh();
}

$('restoreFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const next = unpack(await f.text()); guard(); const before = localStorage.getItem(ledgerKey);
    if (confirm('Replace the current ledger with ' + next.entries.length + ' entries from this backup?')) await replaceLedger(next, before);
  } catch (err) { notice(err.message); }
};
$('fresh').onclick = async () => { try { if (confirm('Start with an empty ledger? The damaged copy will be retained.')) await replaceLedger(fresh(), brokenRaw); } catch (e) { notice(e.message); } };
$('raw').onclick = () => download(new Blob([brokenRaw]), 'SH-damaged-ledger.txt');

function updatePinDots() {
  const len = $('pin').value.length;
  const dots = $('pinDots').children;
  for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('filled', i < len);
}

$('pin').addEventListener('input', updatePinDots);
$('keypad').addEventListener('click', e => {
  const btn = e.target.closest('button[data-key]');
  if (!btn) return;
  const key = btn.dataset.key;
  const target = (document.activeElement === $('repeat') && !$('repeatBox').hidden) ? $('repeat') : $('pin');
  if (key === 'clear') target.value = '';
  else if (key === 'back') target.value = target.value.slice(0, -1);
  else if (target.value.length < 6) target.value += key;
  updatePinDots();
});

function lock() {
  notice('');
  unlockedPin = undefined; clearUndo(); editing = null; $('entry').reset(); $('pinChange').reset(); $('pinForm').reset(); $('shell').hidden = true; $('gate').hidden = false;
  const setup = !localStorage.getItem(pinKey); text('gateTitle', setup ? 'Create your PIN' : 'Unlock your ledger');
  $('repeatBox').hidden = !setup; $('repeat').required = setup; text('pinError', ''); updatePinDots(); $('pin').focus();
}

$('pinForm').onsubmit = async e => {
  e.preventDefault(); const pin = $('pin').value, previous = localStorage.getItem(pinKey);
  try {
    check(/^\d{4,6}$/.test(pin), 'Enter 4–6 digits.');
    let next = previous;
    if (previous) { const p = JSON.parse(previous); check(await pinHash(pin, p.salt) === p.hash, 'Incorrect PIN.'); }
    else { check(pin === $('repeat').value, 'The PINs do not match.'); const salt = crypto.randomUUID(); next = JSON.stringify({ salt, hash: await pinHash(pin, salt) }); }
    await exclusive(() => { check(localStorage.getItem(pinKey) === previous, 'PIN changed. Try again.'); if (!previous) localStorage.setItem(pinKey, next); });
    unlockedPin = next; $('pinForm').reset(); updatePinDots(); $('gate').hidden = true; $('shell').hidden = false; clearEdit(); refresh();
  } catch (err) { text('pinError', err.message); }
};

$('lock').onclick = lock;
$('pinChange').onsubmit = async e => {
  e.preventDefault();
  try {
    guard(); const previous = unlockedPin, p = JSON.parse(previous), next = $('newPin').value;
    check(await pinHash($('oldPin').value, p.salt) === p.hash, 'Incorrect current PIN.');
    check(/^\d{4,6}$/.test(next) && next === $('againPin').value, 'New PINs must match and contain 4–6 digits.');
    const salt = crypto.randomUUID(), record = JSON.stringify({ salt, hash: await pinHash(next, salt) });
    await exclusive(() => { check(localStorage.getItem(pinKey) === previous, 'PIN changed.'); localStorage.setItem(pinKey, record); });
    $('pinChange').reset(); lock();
  } catch (err) { notice(err.message); }
};

addEventListener('storage', e => { if (e.key === null || e.key === pinKey) lock(); else if (e.key === ledgerKey && unlockedPin !== undefined) refresh(); });

const workerOf = r => r.worker || r.description;
function options(id, names, addLabel) {
  const el = $(id), old = el.value;
  el.replaceChildren(...names.map(n => new Option(n, n)), new Option(addLabel, ''));
  if (names.includes(old)) el.value = old;
}

function syncTypeTabs() {
  const current = $('type').value;
  for (const btn of $('typeTabs').querySelectorAll('button[data-type]')) {
    const active = btn.dataset.type === current;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

$('typeTabs').addEventListener('click', e => {
  const btn = e.target.closest('button[data-type]');
  if (!btn) return;
  $('type').value = btn.dataset.type;
  fields();
});

function fields() {
  const type = $('type').value, salary = type === 'Salary', hourly = type === 'JCB', expense = type === 'Expense';
  syncTypeTabs();
  for (const [id, show] of Object.entries({
    workerBox: salary,
    newWorkerBox: salary && !$('worker').value,
    categoryBox: expense,
    newCategoryBox: expense && !$('category').value,
    hoursBox: hourly,
    daysBox: salary,
    jcbBox: hourly
  })) {
    $(id).hidden = !show;
    for (const el of $(id).querySelectorAll('input,select')) el.disabled = !show;
  }
  for (const id of ['hours', 'days', 'newWorker', 'newCategory']) $(id).required = !$(id).disabled;
  text('rateLabel', hourly ? 'Hourly rate (LKR)' : salary ? 'Daily rate (LKR)' : 'Amount (LKR)');
  const amt = Number($('amount').value);
  const qty = hourly ? Number($('hours').value) : salary ? Number($('days').value) : 1;
  const total = (Number.isFinite(amt) && amt > 0 && Number.isFinite(qty) && qty > 0) ? Math.round(Math.round(amt * 100) * qty) : 0;
  text('preview', money(total));
  if (hourly && amt > 0 && qty > 0) text('previewMeta', qty + ' h × ' + money(Math.round(amt * 100)));
  else if (salary && amt > 0 && qty > 0) text('previewMeta', qty + ' day(s) × ' + money(Math.round(amt * 100)));
  else if (total > 0) text('previewMeta', type === 'Income' ? 'Received income' : 'Expense entry');
  else text('previewMeta', 'Enter amount to calculate');
}

function fillExtras(r) {
  $('customer').value = r.customer || ''; $('machine').value = r.machine || ''; $('site').value = r.site || ''; $('payment').value = r.status || 'Paid';
  $('worker').value = workerOf(r); $('category').value = r.category || 'Other'; $('newWorker').value = workerOf(r); $('newCategory').value = r.category || 'Other';
}

$('entry').oninput = fields;
$('entry').onsubmit = async e => {
  e.preventDefault(); const kind = $('type').value, salary = kind === 'Salary', jcb = kind === 'JCB';
  const original = editing;
  const rate = Math.round(Number($('amount').value) * 100), days = salary ? Number($('days').value) : 1, hours = jcb ? Number($('hours').value) : null;
  const row = { id: original?.id ?? crypto.randomUUID(), date: $('entryDate').value, type: jcb ? 'Income' : kind, description: $('description').value.trim(), rate, days, hours, cents: Math.round(rate * (hours ?? days)) };
  if (salary) row.worker = $('worker').value || $('newWorker').value.trim();
  if (kind === 'Expense') row.category = $('category').value || $('newCategory').value.trim();
  if (jcb) { for (const k of ['customer', 'machine', 'site']) row[k] = $(k).value.trim(); row.status = $('payment').value; }
  $('submitEntry').disabled = true;
  try {
    if (await change(d => {
      if (salary) { check(labelOK(row.worker), 'Enter a worker name.'); if (!d.workers.includes(row.worker)) d.workers.push(row.worker); }
      if (kind === 'Expense' && !d.categories.includes(row.category)) d.categories.push(row.category);
      if (original) d.entries[sameRow(d, original)] = row; else d.entries.push(row);
    })) { clearEdit(); notice('Entry saved.'); }
  } finally { $('submitEntry').disabled = false; }
};

function actionBtn(label, name, iconFn, cls, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  if (cls) b.className = cls;
  b.setAttribute('aria-label', label + ' ' + name);
  if (iconFn) b.append(iconFn());
  const span = document.createElement('span');
  span.textContent = label;
  b.append(span);
  b.onclick = fn;
  return b;
}

function emptyState(containerId, iconFn, msg) {
  const box = document.createElement('div');
  box.className = 'empty-state';
  box.append(iconFn());
  const p = document.createElement('span');
  p.textContent = msg;
  box.append(p);
  $(containerId).append(box);
}

function kpiCard(key, label, value, isNeg = false) {
  const card = document.createElement('div');
  card.className = 'kpi-card kpi-' + key + (isNeg ? ' negative' : '');
  const top = document.createElement('div');
  top.className = 'kpi-top';
  const lbl = document.createElement('span');
  lbl.className = 'kpi-label';
  lbl.textContent = label;
  const ico = document.createElement('span');
  ico.className = 'kpi-icon';
  ico.append(ICONS[key]());
  top.append(lbl, ico);
  const val = document.createElement('div');
  val.className = 'kpi-val';
  val.textContent = value;
  card.append(top, val);
  $('stats').append(card);
}

function entryCard(containerId, typeKey, title, meta, amount, badge, buttons) {
  const card = document.createElement('div');
  card.className = 'entry-card type-' + typeKey;
  const iconBox = document.createElement('div');
  iconBox.className = 'row-icon';
  iconBox.append(ICONS[typeKey]());
  const main = document.createElement('div');
  main.className = 'row-main';
  const titleLine = document.createElement('div');
  titleLine.className = 'row-title-line';
  const strong = document.createElement('strong');
  strong.textContent = title;
  titleLine.append(strong);
  if (badge) {
    const b = document.createElement('span');
    b.className = 'status-badge badge-' + badge.toLowerCase();
    b.textContent = badge;
    titleLine.append(b);
  }
  const detail = document.createElement('div');
  detail.className = 'row-meta';
  detail.textContent = meta;
  main.append(titleLine, detail);

  const right = document.createElement('div');
  right.className = 'row-right';
  const amt = document.createElement('div');
  amt.className = 'row-amount';
  amt.textContent = amount;
  right.append(amt);
  if (buttons.length) {
    const act = document.createElement('div');
    act.className = 'row-actions';
    act.append(...buttons);
    right.append(act);
  }
  card.append(iconBox, main, right);
  $(containerId).append(card);
}

function barRow(containerId, cls, label, cents, maxCents) {
  const item = document.createElement('div');
  item.className = 'bar-item ' + cls;
  const top = document.createElement('div');
  top.className = 'bar-label-row';
  const strong = document.createElement('strong');
  strong.textContent = label;
  const val = document.createElement('span');
  val.textContent = money(cents);
  top.append(strong, val);
  const track = document.createElement('div');
  track.className = 'bar-track';
  const fill = document.createElement('div');
  fill.className = 'bar-fill';
  fill.style.width = Math.max(4, Math.round((cents / (maxCents || 1)) * 100)) + '%';
  track.append(fill);
  item.append(top, track);
  $(containerId).append(item);
}

function renderFlowChart(rows) {
  const host = $('flowChart');
  host.replaceChildren();
  if (!rows.length) {
    emptyState('flowChart', ICONS.chart, 'Add entries in this period to see the cashflow chart.');
    return;
  }
  const byDay = groups(rows, r => r.date).slice(-12);
  const buckets = byDay.map(([date, list]) => {
    const t = totals(list);
    return { label: date.slice(5), full: date, income: t.Income, salary: t.Salary, expense: t.Expense };
  });
  const maxVal = Math.max(100, ...buckets.flatMap(b => [b.income, b.salary, b.expense]));
  const W = 560, H = 205, padL = 52, padR = 14, padT = 18, padB = 34;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cashflow bar chart' });

  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i / 4);
    const v = Math.round(maxVal * (1 - i / 4));
    svg.append(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: 'rgba(255,255,255,0.08)', 'stroke-width': '1' }));
    const lbl = svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: '#a9a291', 'font-size': '10' });
    lbl.textContent = shortMoney(v);
    svg.append(lbl);
  }

  const slot = plotW / buckets.length;
  const barW = Math.min(18, Math.max(5, (slot - 12) / 3));
  const groupW = barW * 3 + 4;
  const colors = { income: '#34d399', salary: '#60a5fa', expense: '#fb7185' };

  buckets.forEach((b, idx) => {
    const x0 = padL + idx * slot + (slot - groupW) / 2;
    ['income', 'salary', 'expense'].forEach((k, bi) => {
      const h = b[k] > 0 ? Math.max(3, (b[k] / maxVal) * plotH) : 0;
      const y = padT + plotH - h;
      const rect = svgEl('rect', {
        x: x0 + bi * (barW + 2), y, width: barW, height: h, rx: '3',
        fill: colors[k], opacity: '0.92'
      });
      const tip = svgEl('title');
      tip.textContent = `${b.full} · ${k}: ${money(b[k])}`;
      rect.append(tip);
      svg.append(rect);
    });
    const xLbl = svgEl('text', { x: padL + idx * slot + slot / 2, y: H - 12, 'text-anchor': 'middle', fill: '#b7b0a0', 'font-size': '10' });
    xLbl.textContent = b.label;
    svg.append(xLbl);
  });

  host.append(svg);
}

function renderMixChart(t) {
  const host = $('mixChart');
  host.replaceChildren();
  const segments = [
    { label: 'Income', value: t.Income, color: '#34d399' },
    { label: 'Salary', value: t.Salary, color: '#60a5fa' },
    { label: 'Expenses', value: t.Expense, color: '#fb7185' },
    { label: 'Pending', value: t.pending, color: '#ffa129' }
  ];
  const total = segments.reduce((a, s) => a + s.value, 0);
  const size = 156, cx = size / 2, cy = size / 2, r = 58, strokeW = 19;
  const circ = 2 * Math.PI * r;
  const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'Financial mix donut chart' });

  svg.append(svgEl('circle', { cx, cy, r, fill: 'none', stroke: 'rgba(255,255,255,0.08)', 'stroke-width': strokeW }));
  if (total > 0) {
    let offset = 0;
    for (const s of segments) {
      if (!s.value) continue;
      const frac = s.value / total;
      const dash = frac * circ;
      const seg = svgEl('circle', {
        cx, cy, r, fill: 'none', stroke: s.color, 'stroke-width': strokeW,
        'stroke-dasharray': `${Math.max(1, dash - 2)} ${circ}`,
        'stroke-dashoffset': -offset,
        transform: `rotate(-90 ${cx} ${cy})`
      });
      const tip = svgEl('title');
      tip.textContent = `${s.label}: ${money(s.value)} (${Math.round(frac * 100)}%)`;
      seg.append(tip);
      svg.append(seg);
      offset += dash;
    }
  }
  const cTop = svgEl('text', { x: cx, y: cy - 5, 'text-anchor': 'middle', fill: '#a9a291', 'font-size': '10', 'font-weight': '700' });
  cTop.textContent = total > 0 ? 'VOLUME' : 'EMPTY';
  const cVal = svgEl('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', fill: '#faf7ee', 'font-size': '15', 'font-weight': '800' });
  cVal.textContent = total > 0 ? shortMoney(total) : '0';
  svg.append(cTop, cVal);

  const legend = document.createElement('div');
  legend.className = 'mix-legend';
  for (const s of segments) {
    const item = document.createElement('div');
    item.className = 'mix-item';
    const name = document.createElement('span');
    name.className = 'mix-name';
    const dot = document.createElement('i');
    dot.className = 'mix-dot';
    dot.style.background = s.color;
    name.append(dot, s.label);
    const pct = document.createElement('span');
    pct.className = 'mix-pct';
    pct.textContent = total > 0 ? Math.round((s.value / total) * 100) + '%' : '0%';
    item.append(name, pct);
    legend.append(item);
  }
  host.append(svg, legend);
}

function selected() {
  const [start, end] = reportRange($('period').value, $('day').value, $('from').value, $('to').value);
  return state.entries.filter(r => r.date >= start && r.date <= end);
}

function render() {
  const lists = [['worker', state.workers, 'Add new worker'], ['category', state.categories, 'Add new category']];
  for (const [id, names, label] of lists) {
    const stamp = JSON.stringify(names);
    if ($(id).dataset.list !== stamp) { options(id, names, label); $(id).dataset.list = stamp; }
  }
  fields();
  const custom = $('period').value === 'Custom'; $('fromBox').hidden = $('toBox').hidden = !custom;
  for (const id of ['stats', 'list', 'pending', 'expenses', 'salaries']) $(id).replaceChildren();

  const last = state.lastBackup;
  const stale = !last || Date.now() - Date.parse(last) > 7 * 86400000;
  $('backupInfo').className = stale ? 'warn' : '';
  text('backupInfo', (last ? 'Last backup requested ' + new Date(last).toLocaleString() : 'No JSON backup yet.') + (stale ? ' · Back up your ledger.' : ''));

  let rows;
  try { rows = selected(); text('rangeLabel', reportRange($('period').value, $('day').value, $('from').value, $('to').value).join(' → ')); }
  catch (e) { text('rangeLabel', e.message); return; }

  const t = totals(rows);
  kpiCard('balance', 'Cash balance', money(t.balance), t.balance < 0);
  kpiCard('income', 'Received income', money(t.Income));
  kpiCard('salary', 'Salary', money(t.Salary));
  kpiCard('expense', 'Expenses', money(t.Expense));
  kpiCard('pending', 'Pending', money(t.pending));

  renderFlowChart(rows);
  renderMixChart(t);

  const matches = rows.filter(r => r.description.toLowerCase().includes($('search').value.trim().toLowerCase()));
  text('entryCount', String(matches.length));
  for (const r of matches.slice().sort((a, b) => b.date.localeCompare(a.date))) {
    const isJcb = r.hours != null;
    const typeKey = isJcb ? 'jcb' : r.type.toLowerCase();
    const detail = isJcb
      ? [r.date, r.hours + ' h × ' + money(r.rate), r.customer, r.machine, r.site].filter(Boolean).join(' · ')
      : r.type === 'Salary'
        ? [r.date, workerOf(r), r.days + ' day(s) × ' + money(r.rate)].join(' · ')
        : [r.date, r.category || r.type].join(' · ');
    entryCard('list', typeKey, r.description, detail, money(r.cents), isJcb ? (r.status || 'Paid') : null, [
      actionBtn('Edit', r.description, ICONS.edit, '', () => editRow(r)),
      actionBtn('Remove', r.description, ICONS.trash, 'btn-remove', () => removeRow(r))
    ]);
  }

  const pendRows = rows.filter(r => r.status === 'Pending');
  text('pendingCount', String(pendRows.length));
  for (const r of pendRows) {
    entryCard('pending', 'pending', r.customer || 'Customer unspecified', r.date + ' · ' + r.description, money(r.cents), 'Pending', [
      actionBtn('Mark paid', r.description, ICONS.check, 'btn-paid', () => change(d => { d.entries[sameRow(d, r)].status = 'Paid'; }))
    ]);
  }

  const salGroups = groups(rows.filter(r => r.type === 'Salary'), r => r.date.slice(0, 7) + ' · ' + workerOf(r)).map(([k, g]) => [k, totals(g).Salary]).sort((a, b) => b[1] - a[1]);
  const salMax = Math.max(1, ...salGroups.map(([, v]) => v));
  for (const [k, v] of salGroups) barRow('salaries', 'bar-salary', k, v, salMax);

  const expGroups = groups(rows.filter(r => r.type === 'Expense'), r => r.category || 'Other').map(([k, g]) => [k, totals(g).Expense]).sort((a, b) => b[1] - a[1]);
  const expMax = Math.max(1, ...expGroups.map(([, v]) => v));
  for (const [k, v] of expGroups) barRow('expenses', 'bar-expense', k, v, expMax);

  if (!$('list').childElementCount) emptyState('list', ICONS.empty, 'No matching entries for this period.');
  if (!$('pending').childElementCount) emptyState('pending', ICONS.check, 'No pending payments — all caught up.');
  if (!$('salaries').childElementCount) emptyState('salaries', ICONS.salary, 'No salary payments recorded.');
  if (!$('expenses').childElementCount) emptyState('expenses', ICONS.expense, 'No expenses recorded.');
}

$('export').onclick = () => {
  try { guard(); state = readLedger(); download(createWorkbook($('scope').selectedIndex === 1 ? state.entries : selected()), 'SH-Accounts-' + localDay() + '.xlsx'); notice('Excel download requested.'); }
  catch (e) { notice(e.message); }
};

for (const id of ['period', 'day', 'from', 'to', 'search']) {
  $(id).oninput = () => { if (id === 'day' && !editing) $('entryDate').value = $('day').value; render(); };
}
for (const id of ['day', 'from', 'to', 'entryDate']) $(id).value = localDay();
lock();

if (location.protocol === 'https:' && !window.LedgerAndroid || location.protocol === 'http:') {
  document.getElementById('company-site').hidden = false;
}
