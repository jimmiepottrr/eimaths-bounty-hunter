/**
 * ข้อมูลติดต่อบริษัท — แหล่งข้อมูลเดียว (ใช้ทั้ง footer และหน้าติดต่อ)
 * ข้อความที่อยู่/เวลาทำการ (3 ภาษา) อยู่ที่ src/i18n/dictionaries/*.ts → contact.addressValue / contact.hoursValue
 */

/**
 * หมุดจริงของบริษัทบน Google Maps: 3 ซอยอ่อนนุช 65 แยก 15-4 แขวงประเวศ เขตประเวศ กรุงเทพมหานคร 10250
 * แผนที่อ้าง "รหัสสถานที่" ของหมุด ไม่ใช้คำค้น — คำค้นชื่อบริษัทเคยพาไปเจอร้านอื่น (#49)
 * ถ้าย้ายที่ตั้ง: เปลี่ยน MAP_LINK + พิกัด/รหัสสถานที่/ชื่อหมุดใน MAP_EMBED ให้เป็นของหมุดใหม่
 */

/** ลิงก์เปิด Google Maps — ลิงก์แชร์ของหมุดจริง (กดได้ทั้งมือถือ/PC) */
export const MAP_LINK = 'https://maps.app.goo.gl/KdLVvDupNC3RDJZc6';

/** แผนที่ฝัง (iframe) — รูปแบบ "แชร์ › ฝังแผนที่" ของ Google · ไม่ล็อกภาษา จึงแสดงตามภาษาเบราว์เซอร์ */
export const MAP_EMBED =
  'https://www.google.com/maps/embed?pb=' +
  '!1m18!1m12!1m3!1d3875.795526225162!2d100.6751849!3d13.730819' + // มุมมอง: ลองจิจูด · ละติจูด ของหมุด
  '!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1' +
  '!3m3!1m2!1s0x311d6100315b52ad%3A0xd7db264c036188de' + // รหัสสถานที่ของหมุด
  `!2s${encodeURIComponent('เพิ่มสยาม เทรดดิ้ง อ่อนนุช65')}!5e0`; // ชื่อหมุดบน Google Maps

/** เบอร์โทร (label = ที่แสดง, tel = สำหรับลิงก์ tel:) */
export const PHONES = [
  { label: '081-722-8000', tel: '0817228000' },
  { label: '089-898-8000', tel: '0898988000' },
];

/** LINE Official Account */
export const LINE_ID = '@copper8000';
/** ลิงก์เพิ่มเพื่อน LINE (กดแล้วเปิดแอป LINE) */
export const LINE_URL = 'https://line.me/R/ti/p/@copper8000';

export const EMAIL = 'contact@copper8000.com';
