// แผงอ้างอิงยาสำรอง รพ.ปลายทาง — matrix ยา × รพ.ลูกข่าย (ไฮไลต์คอลัมน์ รพ.ที่เลือกใน "เรียน")
// แหล่งหลัก = Google Sheet (ชีต StockMatrix) → cache localStorage → seed fallback (ทำงานออฟไลน์)
(function () {
  const KEY = CONFIG.STORAGE_KEY + ':stock';
  const panel = document.getElementById('stockPanel');
  const modal = document.getElementById('stockModal');
  const btn = document.getElementById('btnStock');
  const hospEl = document.getElementById('fHospital');
  if (!panel || !modal || !btn) return;

  function url() { return (CONFIG.appsScriptUrl || '').trim(); }
  function cacheGet(f) { try { return JSON.parse(localStorage.getItem(KEY)) || f; } catch (e) { return f; } }
  function cacheSet(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  let data = cacheGet(CONFIG.SEED_STOCK);

  // รพ.ปลายทางที่เลือก (เช่น "โรงพยาบาลบุณฑริก") ตรงกับชื่อย่อในคอลัมน์ไหน
  function selectedIndex() {
    const v = (hospEl && hospEl.value || '').trim();
    if (!v) return -1;
    return data.hospitals.findIndex(h => v.indexOf(h) >= 0);
  }

  function render() {
    const hi = selectedIndex();
    const cols = data.hospitals.length + 1;
    let html = '';
    if (data.updated) html += '<div class="stock-updated">ข้อมูล ณ ' + data.updated + ' (โดย งานบริหารเวชภัณฑ์)</div>';
    html += '<div class="stock-legend">✓ = รพ.ปลายทางมี (ไม่ต้องจ่าย) · – = ไม่มี (ต้องจ่ายให้ผู้ป่วยไปฉีดต่อ)</div>';
    html += '<table class="stock-table"><thead><tr><th class="stock-drug">รายการยา</th>';
    data.hospitals.forEach((h, i) => { html += '<th class="' + (i === hi ? 'hl' : '') + '">' + h + '</th>'; });
    html += '</tr></thead><tbody>';
    let lastGroup = '';
    data.rows.forEach(r => {
      if (r.group && r.group !== lastGroup) {
        lastGroup = r.group;
        html += '<tr class="stock-group"><td colspan="' + cols + '">ยากลุ่มที่ ' + r.group + '</td></tr>';
      }
      html += '<tr><td class="stock-drug">' + r.drug + '</td>';
      r.cells.forEach((c, i) => {
        const cls = i === hi ? ' class="hl"' : '';
        html += '<td' + cls + '>' + (c ? '<span class="yes">✓</span>' : '<span class="no">–</span>') + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    panel.innerHTML = html;
  }

  function openModal() { modal.hidden = false; render(); }
  function closeModal() { modal.hidden = true; }

  btn.addEventListener('click', openModal);
  document.getElementById('stockClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  if (hospEl) hospEl.addEventListener('input', () => { if (!modal.hidden) render(); });

  if (url()) {
    fetch(url() + '?action=stock')
      .then(r => r.json())
      .then(r => {
        if (r && r.ok && r.matrix && Array.isArray(r.matrix.rows) && r.matrix.rows.length) {
          data = r.matrix;
          cacheSet(data);
          if (!modal.hidden) render();
        }
      })
      .catch(() => {});
  }
})();
