/**
 * ข้อมูลติดต่อบริษัท — แหล่งข้อมูลเดียว (ใช้ทั้ง footer และหน้าติดต่อ)
 * ข้อความที่อยู่/เวลาทำการ (3 ภาษา) อยู่ที่ src/i18n/dictionaries/*.ts → contact.addressValue / contact.hoursValue
 */

/**
 * ที่ตั้งจริง: 3 ซอยอ่อนนุช 65 แยก 15-4 แขวงประเวศ เขตประเวศ กรุงเทพมหานคร 10250 (ไม่ใช่บางนา)
 * ใช้พิกัด ไม่ใช้คำค้นชื่อ (คำค้นเคยเจอร้านอื่น #49) และไม่อ้างหมุดของบริษัทแม่ "เพิ่มสยาม เทรดดิ้ง"
 * เพื่อให้บนเว็บขึ้นชื่อ Copper 8000 — หมุดบริษัทแม่บน Google Maps ยังอยู่ตามเดิม
 * เมื่อมีหมุด Copper 8000 ของตัวเองแล้ว: เปลี่ยน MAP_LINK/MAP_EMBED เป็นลิงก์ของหมุดนั้น
 */
export const MAP_COORDS = '13.730819,100.6751849';

/** ลิงก์เปิด Google Maps (กดได้ทั้งมือถือ/PC) */
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_COORDS)}`;

/** แผนที่ฝัง (iframe) — แผนที่สดของ Google อัปเดตตามเอง */
export const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_COORDS)}&z=17&output=embed`;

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
