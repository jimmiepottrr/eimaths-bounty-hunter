<?php
/**
 * presence.php — ตัวนับคนออนไลน์
 * POST {visitor_id} (ทุกคน)  → บันทึกว่ายังเปิดเว็บอยู่ · โทเคนหมดอายุ/ไม่มี = นับเป็นคนนอก (ไม่ตอบ 401)
 * GET  (admin)               → {online:{total, guests, members:[{id,name,role}]}}
 * ออนไลน์ = ส่งสัญญาณภายใน 2 นาทีล่าสุด · ไม่นับแอดมิน · สมาชิกที่เปิดหลายเครื่องนับ 1 คน
 */
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

api_key_check();

const ONLINE_WINDOW_SEC = 120;
const ONLINE_KEEP_SEC = 3600;

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'POST') {
  $visitor = (string) (read_json_body()['visitor_id'] ?? '');
  if (!preg_match('/^[a-f0-9]{32}$/', $visitor)) json_err('visitor_id ไม่ถูกต้อง');

  $userId = null;
  $token = bearer_token();
  if ($token !== '') {
    $st = pdo()->prepare('SELECT user_id FROM sessions WHERE token = ? AND expires_at > NOW()');
    $st->execute([$token]);
    $found = $st->fetchColumn();
    $userId = $found === false ? null : (int) $found;
  }
  pdo()->prepare(
    'INSERT INTO online_visitors (visitor_id, user_id, last_seen) VALUES (?, ?, NOW())
     ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), last_seen = NOW()'
  )->execute([$visitor, $userId]);
  // เก็บกวาดแถวเก่าเป็นครั้งคราว — ตารางไม่โตเรื่อยๆ
  if (random_int(1, 50) === 1) {
    pdo()->exec('DELETE FROM online_visitors WHERE last_seen < DATE_SUB(NOW(), INTERVAL ' . ONLINE_KEEP_SEC . ' SECOND)');
  }
  json_out([]);
}

if ($method !== 'GET') json_err('method ไม่ถูกต้อง', 405);

require_admin();
$since = 'o.last_seen >= DATE_SUB(NOW(), INTERVAL ' . ONLINE_WINDOW_SEC . ' SECOND)';
$guests = (int) pdo()->query("SELECT COUNT(*) FROM online_visitors o WHERE o.user_id IS NULL AND $since")->fetchColumn();
$members = array_map(
  static fn (array $u): array => ['id' => (int) $u['id'], 'name' => $u['name'], 'role' => $u['role']],
  pdo()->query(
    "SELECT DISTINCT u.id, u.name, u.role FROM online_visitors o JOIN users u ON u.id = o.user_id
     WHERE u.role <> 'admin' AND $since ORDER BY u.name, u.id"
  )->fetchAll()
);
json_out(['online' => ['total' => $guests + count($members), 'guests' => $guests, 'members' => $members]]);
