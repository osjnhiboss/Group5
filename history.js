// history.js
const KEY = 'baseconv_history';

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
}

function render() {
  const out = document.getElementById('list');
  out.innerHTML = '';
  const list = loadHistory();
  if (!list.length) {
    out.innerHTML = '<div class="text-muted">No saved conversions yet.</div>';
    return;
  }
  list.forEach(item => {
    const d = document.createElement('div');
    d.className = 'mb-3 p-3 border rounded bg-white shadow-sm';
    const time = new Date(item.t).toLocaleString();
    d.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start">
        <div>
          <div class="text-muted small">${time}</div>
          <div class="fw-bold">Decimal: ${item.decimal}</div>
          <div class="small text-muted">Binary: ${item.binary} • Octal: ${item.octal} • Hex: ${item.hex}</div>
        </div>
        <div style="text-align:right">
          <button class="btn btn-sm btn-outline-danger" data-ts="${item.t}">Delete</button>
        </div>
      </div>
    `;
    out.appendChild(d);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  render();

  document.getElementById('download').addEventListener('click', () => {
    const rows = [['timestamp','decimal','binary','octal','hex']];
    loadHistory().forEach(it => rows.push([new Date(it.t).toISOString(), it.decimal, it.binary, it.octal, it.hex]));
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'baseconv-history.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('list').addEventListener('click', (e) => {
    if (!e.target.matches('button')) return;
    const ts = e.target.getAttribute('data-ts');
    if (!ts) return;
    if (!confirm('Delete this conversion?')) return;
    const arr = loadHistory().filter(i => String(i.t) !== String(ts));
    localStorage.setItem(KEY, JSON.stringify(arr));
    render();
  });

  document.getElementById('clearAll').addEventListener('click', () => {
    if (!confirm('Clear all saved conversions?')) return;
    localStorage.removeItem(KEY);
    render();
  });
});
