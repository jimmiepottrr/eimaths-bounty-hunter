/** ตัวนับคนออนไลน์: จำนวนโชว์บนเมนูแอดมินโดยไม่ต้องกด · แยกคนนอก/สมาชิก · บอกชื่อสมาชิก */
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://ipwho.is/**', (route) => route.fulfill({ json: { country_code: 'TH' } }));
});

const loginAdmin = async (page: Page) => {
  await page.goto('/login');
  await page.fill('#email', 'admin@copper8000.co.th');
  await page.fill('#password', 'admin1234');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/products/);
};

test('เมนูแอดมินโชว์ "ออนไลน์ (3)" ทันที · กดแล้วแยกคนนอก/สมาชิกพร้อมชื่อ · ไม่นับแอดมินและคนที่ออกไปแล้ว', async ({ page }) => {
  await loginAdmin(page);
  await page.evaluate(() => {
    const all = JSON.parse(localStorage.getItem('copper8000_online') ?? '{}');
    const now = Date.now();
    Object.assign(all, {
      g1: { user_id: null, at: now },
      g2: { user_id: null, at: now },
      m1: { user_id: 2, at: now },
      m1phone: { user_id: 2, at: now }, // คนเดียวกันเปิด 2 เครื่อง = นับ 1
      left: { user_id: null, at: now - 10 * 60_000 },
    });
    localStorage.setItem('copper8000_online', JSON.stringify(all));
  });
  await page.goto('/admin');
  const tab = page.locator('.admin-tabs button', { hasText: 'ออนไลน์' });
  await expect(tab).toHaveText('ออนไลน์ (3)');
  await tab.click();
  const counts = page.locator('.online-counts > div');
  await expect(counts.nth(0)).toContainText('2');
  await expect(counts.nth(0)).toContainText('คนนอก');
  await expect(counts.nth(1)).toContainText('1');
  await expect(page.locator('.online-members li')).toHaveText(['คุณเดโม่ ทดลองจอง']);
});

test('เปิดเว็บแล้วถูกนับเป็นคนนอก · ล็อกอินแล้วเปลี่ยนเป็นสมาชิก (ไม่นับซ้ำ)', async ({ page }) => {
  const seen = () =>
    page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('copper8000_online') ?? '{}')).map((v) => (v as { user_id: number | null }).user_id));
  await page.goto('/');
  await expect.poll(seen).toEqual([null]);
  await page.goto('/login');
  await page.fill('#email', 'demo@copper8000.co.th');
  await page.fill('#password', 'demo1234');
  await page.locator('form button[type="submit"]').click();
  await expect.poll(seen).toEqual([2]);
});
