/**
 * Config กลาง — ที่เดียวที่อ้าง API credentials (ห้าม hardcode ที่ไฟล์อื่น)
 * ตอน deploy จริง: ตั้ง GitHub Actions secrets COPPER_VITE_API_BASE / COPPER_VITE_API_KEY
 * (ส่งเข้ามาเป็น VITE_API_BASE / VITE_API_KEY ตอน build)
 * ถ้ายังไม่ตั้ง → แอปสลับเป็นโหมดสาธิต (mock adapter, ข้อมูลใน localStorage) อัตโนมัติ
 */

export const API_BASE: string =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? 'REPLACE_WITH_API_BASE';

export const API_KEY: string =
  (import.meta.env.VITE_API_KEY as string | undefined) ?? 'REPLACE_WITH_API_KEY';

export const REQUEST_TIMEOUT_MS = 15000;

/**
 * โหมดสาธิต = ไม่ได้ตั้ง API · ต้องเขียนเป็นค่าคงที่แบบนี้เท่านั้น เพื่อให้ตอน build เว็บจริง
 * ตัวแพ็กไฟล์ตัดบัญชี/รหัสผ่าน/ข้อมูลตัวอย่างทิ้งทั้งหมด (ห้ามเปลี่ยนเป็นฟังก์ชัน)
 */
export const IS_DEMO = !(import.meta.env.VITE_API_BASE && import.meta.env.VITE_API_KEY);
