// ตั้งค่ากลาง + แหล่งข้อมูล dropdown
// วาง URL ของ Google Apps Script Web App (ลงท้าย /exec) เพื่อดึงลิสต์จาก Google Sheet
// เว้นว่างไว้ = ใช้รายการตั้งต้น + ที่เคยพิมพ์ (เก็บในเครื่อง) อย่างเดียว — ฟอร์มยังใช้งานได้ปกติ
const CONFIG = {
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbxXvIKbQS5h1rdIed31ge6d2VHUGiWa3EsKAiJd3EBKW_X8XCm33sNdh56hJAvCYaHnQQ/exec',
  STORAGE_KEY: 'drugReferForm',

  // รายการตั้งต้น (fallback ตอนออฟไลน์/ยังไม่ตั้ง URL) — ลิสต์จริงมาจาก Google Sheet
  SEED_HOSPITALS: [
    'โรงพยาบาลบุณฑริก'
  ],
  SEED_PHARMACISTS: [],

  // matrix ยาสำรอง × รพ.ลูกข่ายโซน 4 (ปรับปรุงล่าสุด 21/5/2560) — fallback; ลิสต์จริงมาจากชีต StockMatrix
  // cells: 1 = รพ.มี (ไม่ต้องจ่าย), 0 = ไม่มี (ต้องจ่ายให้ผู้ป่วย)
  SEED_STOCK: {
    updated: '21/5/2560',
    hospitals: ['บุณฑริก', 'นาจะหลวย', 'น้ำยืน', 'น้ำขุ่น', 'ทุ่งศรี'],
    rows: [
      { drug: 'Ampicillin 250/500 mg', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Cloxacillin 1 g', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Ceftriaxone 1 g', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Ceftazidime 1 g', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Cefazolin 1 g', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Clindamycin 300/600 mg inj.', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Gentamicin 80 mg', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Metronidazole 500 mg', group: '1', cells: [1, 1, 1, 1, 1] },
      { drug: 'Penicillin G Sodium 5 MU', group: '1', cells: [1, 0, 1, 0, 0] },
      { drug: 'Acyclovir 200/500 mg inj.', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Amoxicillin/Clavulanic acid 1.2 g', group: '2', cells: [0, 1, 1, 1, 0] },
      { drug: 'Amphotericin B 50 mg', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Amikacin 200 mg inj.', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Benzathine Penicillin G 1.2 MU', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Ciprofloxacin 200 mg', group: '2', cells: [0, 1, 1, 1, 0] },
      { drug: 'Cefoperazone/Sulbactam 1/1.5 g', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Imipenem/Cilastatin 500 mg', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Meropenem 1 g', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Ertapenem 500 mg', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Piperacillin/Tazobactam', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Tigecycline 50 mg', group: '2', cells: [0, 0, 0, 0, 0] },
      { drug: 'Vancomycin 500 mg inj.', group: '2', cells: [0, 0, 0, 0, 0] }
    ]
  }
};
