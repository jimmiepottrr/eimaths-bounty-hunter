/** ปุ่ม LINE/โทรลอยมุมจอ + สวิตช์เปิดปิดของแอดมิน */
import { expect, test } from '@playwright/test';

test('ปุ่มลอยขึ้นทุกหน้า · แอดมินปิดแล้วหายทันทีและหายกับคนนอก · เปิดแล้วกลับมา', async ({ page }) => {
  await page.route('https://ipwho.is/**', (route) => route.fulfill({ json: { country_code: 'TH' } }));
  await page.route('https://maps.google.com/**', (route) => route.fulfill({ contentType: 'text/html', body: 'map' }));
  const fab = page.locator('.floating-contact');
  for (const path of ['/', '/products', '/company', '/contact', '/login']) {
    await page.goto(path);
    await expect(fab.locator('a[href="https://line.me/R/ti/p/@copper8000"]')).toBeVisible();
    await expect(fab.locator('a[href="tel:0817228000"]')).toBeVisible();
  }
  await page.fill('#email', 'admin@copper8000.co.th');
  await page.fill('#password', 'admin1234');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/products/);
  await page.goto('/admin');
  await page.locator('.admin-tabs button', { hasText: 'ตั้งค่า' }).click();
  const sw = page.getByRole('switch');
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(fab).toHaveCount(0);

  await page.evaluate(() => localStorage.removeItem('copper8000_session'));
  await page.goto('/');
  await expect(page.locator('.footer')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(fab).toHaveCount(0);

  await page.goto('/login');
  await page.fill('#email', 'admin@copper8000.co.th');
  await page.fill('#password', 'admin1234');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/products/);
  await page.goto('/admin');
  await page.locator('.admin-tabs button', { hasText: 'ตั้งค่า' }).click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await sw.click();
  await expect(fab).toBeVisible();
});
