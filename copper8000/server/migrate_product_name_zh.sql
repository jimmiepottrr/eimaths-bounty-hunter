-- Migration: ชื่อสินค้าภาษาจีน (เพิ่มคอลัมน์ใหม่อย่างเดียว ไม่แตะข้อมูลเดิม) — idempotent รันซ้ำได้
-- ต้องรันก่อนอัปไฟล์ PHP · โค้ดเก่ายังทำงานได้หลังรัน เพราะมีค่าเริ่มต้นเป็นค่าว่าง
-- รันบน VPS: mysql copper8000 < migrate_product_name_zh.sql
ALTER TABLE products ADD COLUMN IF NOT EXISTS name_zh VARCHAR(190) NOT NULL DEFAULT '' AFTER name_en;
