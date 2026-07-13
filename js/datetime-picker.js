// Custom date-time picker สำหรับช่อง dose — ปฏิทิน + ปุ่มเวลาฟิค + เวลาอื่นพิมพ์เอง
// เก็บค่าไว้ที่ cell.dataset.date ('yyyy-m-d') / cell.dataset.time ('H.MM') เพื่อเปิดกลับมาแก้ได้
(function () {
  const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const WEEK = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const PRESETS = ['2.00', '6.00', '10.00', '12.00', '14.00', '18.00', '22.00'];

  let cell = null, viewY, viewM, selY, selM, selD, selTime;

  const pop = document.createElement('div');
  pop.className = 'dtp no-print';
  pop.hidden = true;
  pop.innerHTML =
    '<div class="dtp-head">' +
      '<button type="button" class="dtp-nav" data-nav="-1" aria-label="เดือนก่อน">‹</button>' +
      '<span class="dtp-title"></span>' +
      '<button type="button" class="dtp-nav" data-nav="1" aria-label="เดือนถัดไป">›</button>' +
    '</div>' +
    '<div class="dtp-week">' + WEEK.map(w => '<span>' + w + '</span>').join('') + '</div>' +
    '<div class="dtp-grid"></div>' +
    '<div class="dtp-time">' +
      '<div class="dtp-time-row"><span class="dtp-lbl">เวลา</span>' +
        '<div class="dtp-chips">' + PRESETS.map(t => '<button type="button" class="dtp-chip" data-t="' + t + '">' + t + '</button>').join('') + '</div></div>' +
      '<div class="dtp-time-row"><span class="dtp-lbl">อื่นๆ</span>' +
        '<input type="text" class="dtp-custom" placeholder="เช่น 13.30" inputmode="decimal"><span class="dtp-nunit">น.</span></div>' +
    '</div>' +
    '<div class="dtp-foot">' +
      '<button type="button" class="dtp-clear">ล้าง</button><span class="dtp-sp"></span>' +
      '<button type="button" class="dtp-cancel">ยกเลิก</button>' +
      '<button type="button" class="dtp-ok">ตกลง</button>' +
    '</div>';
  document.body.appendChild(pop);

  const grid = pop.querySelector('.dtp-grid');
  const title = pop.querySelector('.dtp-title');
  const custom = pop.querySelector('.dtp-custom');

  function renderCal() {
    title.textContent = MONTHS[viewM] + ' ' + (viewY + 543);
    const first = new Date(viewY, viewM, 1).getDay();
    const days = new Date(viewY, viewM + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < first; i++) html += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const sel = (selY === viewY && selM === viewM && selD === d) ? ' sel' : '';
      html += '<button type="button" class="dtp-day' + sel + '" data-d="' + d + '">' + d + '</button>';
    }
    grid.innerHTML = html;
  }

  function renderTime() {
    pop.querySelectorAll('.dtp-chip').forEach(c => c.classList.toggle('sel', c.dataset.t === selTime));
    custom.value = (PRESETS.indexOf(selTime) < 0) ? selTime : '';
  }

  function openFor(td) {
    cell = td;
    const ds = td.dataset.date, ts = td.dataset.time;
    if (ds) { const [y, m, d] = ds.split('-').map(Number); selY = y; selM = m - 1; selD = d; }
    else { selY = selM = selD = null; }
    selTime = ts || '';
    const base = ds ? new Date(selY, selM, 1) : new Date();
    viewY = base.getFullYear(); viewM = base.getMonth();
    renderCal(); renderTime();
    pop.hidden = false;
    position(td.querySelector('.dose-pick'));
  }

  function position(anchor) {
    const r = anchor.getBoundingClientRect();
    let left = r.right - pop.offsetWidth;
    if (left < 6) left = 6;
    left = Math.min(left, window.innerWidth - pop.offsetWidth - 6);
    let top = r.bottom + 6;
    if (top + pop.offsetHeight > window.innerHeight - 6) top = Math.max(6, r.top - pop.offsetHeight - 6);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  function close() { pop.hidden = true; cell = null; }

  function apply() {
    if (!cell) return;
    if (selD) {
      cell.dataset.date = selY + '-' + (selM + 1) + '-' + selD;
      cell.querySelector('.dose-date').textContent = selD + '/' + (selM + 1) + '/' + ((selY + 543) % 100);
    } else {
      delete cell.dataset.date;
      cell.querySelector('.dose-date').textContent = '';
    }
    cell.dataset.time = selTime || '';
    cell.querySelector('.dose-time').textContent = selTime || '';
    close();
  }

  function clearCell() {
    if (cell) {
      delete cell.dataset.date; delete cell.dataset.time;
      cell.querySelector('.dose-date').textContent = '';
      cell.querySelector('.dose-time').textContent = '';
    }
    close();
  }

  pop.addEventListener('click', e => {
    e.stopPropagation();
    const nav = e.target.closest('.dtp-nav');
    if (nav) {
      viewM += parseInt(nav.dataset.nav, 10);
      if (viewM < 0) { viewM = 11; viewY--; }
      if (viewM > 11) { viewM = 0; viewY++; }
      renderCal(); return;
    }
    const day = e.target.closest('.dtp-day');
    if (day) { selY = viewY; selM = viewM; selD = parseInt(day.dataset.d, 10); renderCal(); return; }
    const chip = e.target.closest('.dtp-chip');
    if (chip) { selTime = chip.dataset.t; renderTime(); return; }
    if (e.target.closest('.dtp-ok')) return apply();
    if (e.target.closest('.dtp-cancel')) return close();
    if (e.target.closest('.dtp-clear')) return clearCell();
  });

  custom.addEventListener('input', () => {
    selTime = custom.value.trim();
    pop.querySelectorAll('.dtp-chip').forEach(c => c.classList.remove('sel'));
  });

  document.addEventListener('click', e => {
    const btn = e.target.closest('.dose-pick');
    if (btn) { openFor(btn.closest('.dose-cell')); return; }
    if (!pop.hidden && !pop.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) close(); });
})();
