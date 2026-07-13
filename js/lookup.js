// Dropdown จาก Google Sheet → datalist (เลือกได้/พิมพ์เองได้)
// แหล่งหลัก = Google Sheet (ชีต Hospitals / Pharmacists) แล้ว cache ลง localStorage
// ค่าใหม่ที่พิมพ์จะถูกเก็บเข้าคลังอัตโนมัติตอนสั่งพิมพ์ (โตเองทั้งในเครื่องและบนชีต)
(function () {
  const HOSP_KEY = CONFIG.STORAGE_KEY + ':hospitals';
  const PHARM_KEY = CONFIG.STORAGE_KEY + ':pharmacists';

  function url() { return (CONFIG.appsScriptUrl || '').trim(); }
  function cacheGet(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function cacheSet(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  }

  function renderList(datalistId, items) {
    const dl = document.getElementById(datalistId);
    if (!dl) return;
    dl.innerHTML = '';
    items.forEach(v => {
      const o = document.createElement('option');
      o.value = v;
      dl.appendChild(o);
    });
  }

  function load(action, key, seed, datalistId) {
    renderList(datalistId, cacheGet(key, seed));
    if (!url()) return;
    fetch(url() + '?action=' + action)
      .then(r => r.json())
      .then(r => {
        if (r && r.ok && Array.isArray(r.items)) {
          cacheSet(key, r.items);
          renderList(datalistId, r.items);
        }
      })
      .catch(() => {});
  }

  // เก็บค่าที่พิมพ์ใหม่เข้าคลัง: cache ในเครื่องทันที + ส่งขึ้นชีต (ถ้าตั้ง URL ไว้)
  function captureField(el, key, action, datalistId) {
    const v = (el && el.value || '').trim();
    if (!v) return;
    const list = cacheGet(key, []);
    if (!list.some(x => x.toLowerCase() === v.toLowerCase())) {
      list.push(v);
      list.sort();
      cacheSet(key, list);
      renderList(datalistId, list);
    }
    if (url()) {
      fetch(url(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: action, value: v })
      }).catch(() => {});
    }
  }

  function captureAll() {
    captureField(document.getElementById('fHospital'), HOSP_KEY, 'hospitals', 'hospitalList');
    captureField(document.getElementById('fPharmacist'), PHARM_KEY, 'pharmacists', 'pharmacistList');
  }

  window.addEventListener('beforeprint', captureAll);

  load('hospitals', HOSP_KEY, CONFIG.SEED_HOSPITALS, 'hospitalList');
  load('pharmacists', PHARM_KEY, CONFIG.SEED_PHARMACISTS, 'pharmacistList');
})();
