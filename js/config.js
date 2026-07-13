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
  SEED_PHARMACISTS: []
};
