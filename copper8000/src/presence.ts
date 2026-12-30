/**
 * ส่งสัญญาณ "ยังเปิดเว็บอยู่" สำหรับตัวนับคนออนไลน์ของแอดมิน
 * - ส่งเฉพาะตอนแท็บเปิดให้เห็นอยู่ · ผิดพลาดก็เงียบ (ห้ามกระทบการใช้งานเว็บ)
 * - visitor_id เป็นรหัสสุ่มของเบราว์เซอร์ ไม่ใช่ข้อมูลส่วนตัว
 */

import { useEffect } from 'react';
import { dataService } from './data/service';

const VISITOR_KEY = 'copper8000_visitor';
const BEAT_MS = 45_000;

let memoryId = '';

const visitorId = (): string => {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved && /^[a-f0-9]{32}$/.test(saved)) return saved;
  } catch {
    /* เบราว์เซอร์ปิด storage — ใช้รหัสชั่วคราวในหน่วยความจำ */
  }
  if (!memoryId) {
    memoryId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  try {
    localStorage.setItem(VISITOR_KEY, memoryId);
  } catch {
    /* ไม่เป็นไร */
  }
  return memoryId;
};

/** userId เปลี่ยน (ล็อกอิน/ออก) → ส่งใหม่ทันที คนนอก↔สมาชิกจึงถูกต้อง */
export const usePresence = (userId: number | null) => {
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState === 'visible') dataService.heartbeat(visitorId()).catch(() => {});
    };
    beat();
    const timer = window.setInterval(beat, BEAT_MS);
    document.addEventListener('visibilitychange', beat);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', beat);
    };
  }, [userId]);
};
