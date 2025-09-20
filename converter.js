// converter.js
// Decimal -> Binary, Octal, Hex converter with history and CSV export

const DEC_KEY = 'baseconv_history';

// Helper selectors
const el = id => document.getElementById(id);
const msg = el('msg');
const resultCard = el('resultCard');
const resDecimal = el('resDecimal');
const resBinary = el('resBinary');
const resOctal = el('resOctal');
const resHex = el('resHex');

function showMessage(text, type = 'info') {
  const cls = type === 'error' ? 'alert-danger' : (type === 'success' ? 'alert-success' : 'alert-info');
  msg.innerHTML = `<div class="alert ${cls} p-2 m-0">${text}</div>`;
}

function clearMessage() { msg.innerHTML = ''; }

// Validate integer (allow leading + or -). Accept large integers using BigInt when necessary.
function parseIntegerInput(str) {
  if (str === null) return null;
  const s = String(str).trim();
  if (!s.length) return null;
  // Disallow decimal points
  if (s.includes('.') || s.toLowerCase().includes('e')) return NaN;
  // Allow optional + or - then digits (0-9)
  const re = /^[+-]?\d+$/;
  if (!re.test(s)) return NaN;
  // Use BigInt for large numbers
  try {
    return BigInt(s);
  } catch (e) {
    return NaN;
  }
}

function toBaseString(bigintVal, base) {
  // bigintVal is BigInt
  if (bigintVal === 0n) return '0';
  const negative = bigintVal < 0n;
  let v = negative ? -bigintVal : bigintVal;
  let digits = [];
  const chars = '0123456789ABCDEF';
  const b = BigInt(base);
  while (v > 0n) {
    const rem = v % b;
    digits.push(chars[Number(rem)]);
    v = v / b;
  }
  return (negative ? '-' : '') + digits.reverse().join('');
}

function renderResults(decimalBigInt) {
  resDecimal.textContent = decimalBigInt.toString();
  resBinary.textContent = toBaseString(decimalBigInt, 2);
  resOctal.textContent = toBaseString(decimalBigInt, 8);
  resHex.textContent = toBaseString(decimalBigInt, 16);
  resultCard.hidden = false;
}

function saveToHistory(item) {
  let h = [];
  try { h = JSON.parse(localStorage.getItem(DEC_KEY)) || []; } catch (e) { h = []; }
  h.unshift(item);
  if (h.length > 100) h.length = 100; // cap
  localStorage.setItem(DEC_KEY, JSON.stringify(h));
}

function downloadCsv() {
  let rows = [['timestamp','decimal','binary','octal','hex']];
  let h = [];
  try { h = JSON.parse(localStorage.getItem(DEC_KEY)) || []; } catch (e) { h = []; }
  h.forEach(it => rows.push([new Date(it.t).toISOString(), it.decimal, it.binary, it.octal, it.hex]));
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'baseconv-history.csv'; a.click();
  URL.revokeObjectURL(url);
}

// Wire UI
document.addEventListener('DOMContentLoaded', () => {
  const input = el('decimalInput');
  const convertBtn = el('convertBtn');
  const saveBtn = el('saveBtn');
  const downloadBtn = el('downloadBtn');
  const clearBtn = el('clearBtn');

  // Theme toggle (persist)
  const themeToggle = el('themeToggle');
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme','dark'); themeToggle.checked = true;
  }
  themeToggle && themeToggle.addEventListener('change', (e) => {
    if (e.target.checked) { document.documentElement.setAttribute('data-theme','dark'); localStorage.setItem('theme','dark'); }
    else { document.documentElement.removeAttribute('data-theme'); localStorage.setItem('theme','light'); }
  });

  convertBtn.addEventListener('click', () => {
    clearMessage();
    resultCard.hidden = true;
    const raw = input.value;
    const parsed = parseIntegerInput(raw);
    if (parsed === null) { showMessage('Please enter a decimal integer.', 'error'); return; }
    if (typeof parsed === 'number' && isNaN(parsed)) { showMessage('Invalid input. Enter integers only (no decimals or letters).', 'error'); return; }
    if (parsed === BigInt(0) || typeof parsed === 'bigint' || typeof parsed === 'object') {
      if (typeof parsed === 'number') { showMessage('Invalid input. Enter integers only.', 'error'); return; }
    }
    if (parsed === BigInt(0) || parsed !== parsed) {} // noop
    if (parsed === 0n || parsed) {
      const decimalBigInt = parsed;
      renderResults(decimalBigInt);
      showMessage('Conversion successful.', 'success');
    } else {
      showMessage('Invalid input. Enter integers only.', 'error');
    }
  });

  // Save to history
  saveBtn.addEventListener('click', () => {
    if (resultCard.hidden) { showMessage('No result to save. Convert a number first.', 'error'); return; }
    const decimal = resDecimal.textContent;
    const binary = resBinary.textContent;
    const octal = resOctal.textContent;
    const hex = resHex.textContent;
    const item = { t: Date.now(), decimal, binary, octal, hex };
    saveToHistory(item);
    showMessage('Saved to history.', 'success');
  });

  // Download CSV
  downloadBtn.addEventListener('click', () => downloadCsv());

  // Clear inputs & results
  clearBtn.addEventListener('click', () => {
    if (!confirm('Clear input and results?')) return;
    input.value = '';
    resultCard.hidden = true;
    clearMessage();
  });

  // allow Enter key
  input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); convertBtn.click(); } });
});
