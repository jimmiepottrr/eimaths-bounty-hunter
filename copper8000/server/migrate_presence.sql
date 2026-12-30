-- Migration: ตัวนับคนออนไลน์ (เพิ่มตารางใหม่อย่างเดียว ไม่แตะตารางเดิม) — idempotent รันซ้ำได้
-- เก็บเท่าที่จำเป็น: รหัสสุ่มของเบราว์เซอร์ + สมาชิกคนไหน (ถ้าล็อกอิน) + เวลาล่าสุด · ไม่เก็บ IP/หน้าที่ดู
-- รันบน VPS: mysql copper8000 < migrate_presence.sql
CREATE TABLE IF NOT EXISTS online_visitors (
  visitor_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  user_id INT NULL,
  last_seen DATETIME NOT NULL,
  INDEX idx_online_seen (last_seen),
  CONSTRAINT fk_online_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
