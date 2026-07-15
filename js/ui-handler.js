// เพิ่ม/ลบ/เรียงเลขแถวยา + ล้างฟอร์ม
const DEFAULT_ROWS = 5;

function makeDrugRow() {
  const tr = document.createElement('tr');
  tr.innerHTML =
    '<td class="drug-cell">' +
      '<span class="no">1</span>.&nbsp;' +
      '<span class="drug-input" contenteditable="true"></span>' +
      '<span class="row-del no-print" title="ลบแถว" onclick="delDrugRow(this)">×</span>' +
    '</td>' +
    doseCell() +
    doseCell() +
    '<td class="qty-cell" contenteditable="true"></td>' +
    '<td class="qty-cell" contenteditable="true"></td>';
  return tr;
}

const CAL_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#c2c9d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>';

function doseCell() {
  return '<td class="dose-cell">' +
    '<div class="dose-line"><span class="dose-date"></span></div>' +
    '<div class="dose-line"><span class="dose-time"></span><span class="dose-unit">น.</span></div>' +
    '<button type="button" class="dose-pick no-print" aria-label="เลือกวัน-เวลา">' + CAL_ICON + '</button>' +
    '</td>';
}

function renumber() {
  document.querySelectorAll('#drugBody tr .no').forEach((el, i) => {
    el.textContent = i + 1;
  });
}

function addDrugRow() {
  document.getElementById('drugBody').appendChild(makeDrugRow());
  renumber();
}

function delDrugRow(btn) {
  const body = document.getElementById('drugBody');
  if (body.rows.length <= 1) return; // เก็บอย่างน้อย 1 แถว
  btn.closest('tr').remove();
  renumber();
}

// คำนวณ CrCl (Cockcroft-Gault) — ไม่ใช้ส่วนสูง; อายุดึงจากช่องอายุด้านบน
function computeCrcl() {
  const out = document.getElementById('crclOut');
  if (!out) return;
  const age = parseFloat((document.getElementById('fAge').textContent || '').replace(/[^\d.]/g, ''));
  const wt = parseFloat(document.getElementById('crclWt').value);
  const scr = parseFloat(document.getElementById('crclScr').value);
  const female = document.getElementById('crclSex').value.trim() === 'หญิง';
  if (!age || !wt || !scr) { out.textContent = '—'; return; }
  const crcl = ((140 - age) * wt * (female ? 0.85 : 1)) / (72 * scr);
  out.textContent = crcl > 0 ? crcl.toFixed(1) : '—';
}

// วันที่ CrCl: ว่าง = ไม่โชว์; เลือกแล้วโชว์ (13/7/69) = วัน/เดือน/พ.ศ.2หลัก
function updateCrclDate() {
  const inp = document.getElementById('crclDate');
  const out = document.getElementById('crclDateText');
  if (!inp || !out) return;
  if (!inp.value) { out.textContent = ''; return; }
  const [y, m, d] = inp.value.split('-').map(Number);
  out.textContent = '(' + d + '/' + m + '/' + ((y + 543) % 100) + ')';
}

function openCrcl() {
  document.getElementById('crclBox').hidden = false;
  document.getElementById('btnAddOpt').style.display = 'none';
  computeCrcl();
  document.getElementById('crclWt').focus();
}

function closeCrcl() {
  document.getElementById('crclBox').hidden = true;
  document.getElementById('crclWt').value = '';
  document.getElementById('crclScr').value = '';
  document.getElementById('crclOut').textContent = '—';
  document.getElementById('crclSex').value = 'ชาย';
  document.getElementById('crclDate').value = '';
  document.getElementById('crclDateText').textContent = '';
  document.getElementById('btnAddOpt').style.display = '';
}

function setupCrcl() {
  ['crclWt', 'crclScr'].forEach(id => document.getElementById(id).addEventListener('input', computeCrcl));
  document.getElementById('crclSex').addEventListener('change', computeCrcl);
  document.getElementById('crclDate').addEventListener('change', updateCrclDate);
  const age = document.getElementById('fAge');
  if (age) age.addEventListener('input', computeCrcl);
}

function clearForm() {
  if (!confirm('ล้างข้อมูลทั้งหมดในฟอร์ม?')) return;
  document.querySelectorAll('.fill').forEach(el => (el.textContent = ''));
  document.querySelectorAll('.fill-input').forEach(el => (el.value = ''));
  document.querySelectorAll('input[data-grp]').forEach(cb => (cb.checked = false));
  syncAllergyText();
  closeCrcl();
  const body = document.getElementById('drugBody');
  body.innerHTML = '';
  for (let i = 0; i < DEFAULT_ROWS; i++) body.appendChild(makeDrugRow());
  renumber();
  const dateEl = document.getElementById('fDate');
  if (dateEl) dateEl.textContent = thaiToday();
}

const TH_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

function thaiToday() {
  const d = new Date();
  return d.getDate() + ' ' + TH_MONTHS[d.getMonth()] + ' ' + (d.getFullYear() + 543);
}

// ประวัติแพ้ยา / G-6-PD: checkbox ติ๊กได้อันเดียวต่อกลุ่ม; ติ๊ก "แพ้ยา-มี" แล้วค่อยโชว์ช่องระบุ
function syncAllergyText() {
  const has = document.getElementById('allergyHas');
  const txt = document.getElementById('allergyText');
  if (!has || !txt) return;
  txt.hidden = !has.checked;
  if (!has.checked) txt.textContent = '';
}

function setupHistoryToggles() {
  document.querySelectorAll('input[data-grp]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) {
        document.querySelectorAll('input[data-grp="' + cb.dataset.grp + '"]')
          .forEach(o => { if (o !== cb) o.checked = false; });
      }
      syncAllergyText();
    });
  });
  syncAllergyText();
}

document.addEventListener('DOMContentLoaded', () => {
  const body = document.getElementById('drugBody');
  for (let i = 0; i < DEFAULT_ROWS; i++) body.appendChild(makeDrugRow());
  renumber();

  const dateEl = document.getElementById('fDate');
  if (dateEl && !dateEl.textContent.trim()) dateEl.textContent = thaiToday();

  setupHistoryToggles();
  setupCrcl();
});
