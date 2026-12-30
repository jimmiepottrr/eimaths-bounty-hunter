/**
 * เทสระบบหลายภาษา (mock adapter): สลับภาษา + จำค่า, geo-detect, แอดมินเพิ่ม/ปิดภาษา
 */

import { expect, test, type Page } from '@playwright/test';

const stubGeo = (page: Page, countryCode: string) =>
  page.route('https://ipwho.is/**', (route) => route.fulfill({ json: { country_code: countryCode } }));

const loginAdmin = async (page: Page) => {
  await page.goto('/login');
  await page.fill('#email', 'admin@copper8000.co.th');
  await page.fill('#password', 'admin1234');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/products/);
};

test('สลับภาษาเป็น English ที่ขวาบน แล้ว reload ยังจำภาษาอยู่', async ({ page }) => {
  await stubGeo(page, 'TH');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'ทองแดง', exact: true })).toBeVisible();

  await page.locator('.lang-select-full').selectOption('en');
  await expect(page.getByRole('heading', { name: 'Copper', exact: true })).toBeVisible();
  await expect(page.locator('.tabs').getByRole('link', { name: 'Products' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Copper', exact: true })).toBeVisible();
});

test('เข้าครั้งแรกจาก IP จีน → เริ่มเป็นภาษาจีนอัตโนมัติ', async ({ page }) => {
  await stubGeo(page, 'CN');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '铜', exact: true })).toBeVisible();
});

test('เข้าครั้งแรกจาก IP อเมริกา → เริ่มเป็นภาษาอังกฤษ', async ({ page }) => {
  await stubGeo(page, 'US');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Copper', exact: true })).toBeVisible();
});

test('หน้าข้อมูลบริษัทแสดงครบ 3 ภาษา', async ({ page }) => {
  await stubGeo(page, 'TH');
  await page.goto('/company');
  await expect(page.getByRole('heading', { name: 'เกี่ยวกับบริษัท' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'บริการของเรา' })).toBeVisible();

  await page.locator('.lang-select-full').selectOption('en');
  await expect(page.getByRole('heading', { name: 'About Us', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Our Services', exact: true })).toBeVisible();

  await page.locator('.lang-select-full').selectOption('zh');
  await expect(page.getByRole('heading', { name: '关于我们' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '我们的服务' })).toBeVisible();
});

test('แอดมิน: เพิ่มภาษาใหม่ / ภาษาหลักไม่มีปุ่มลบ / ปิดภาษาแล้วหายจาก picker', async ({ page }) => {
  await stubGeo(page, 'TH');
  await loginAdmin(page);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'ภาษา', exact: true }).click();

  // ภาษา built-in (th) ต้องไม่มีปุ่มลบ
  const thRow = page.locator('tr', { hasText: 'ไทย' });
  await expect(thRow.getByRole('button', { name: 'ลบ' })).toHaveCount(0);

  // เพิ่มภาษาญี่ปุ่น (dict บางส่วน — key ที่เหลือ fallback เป็นอังกฤษ)
  await page.fill('#lang-code', 'ja');
  await page.fill('#lang-name', '日本語');
  await page.fill('#lang-dict', JSON.stringify({ 'material.copper': '銅（テスト）' }));
  await page.getByRole('button', { name: 'เพิ่มภาษา', exact: true }).click();
  await expect(page.locator('tr', { hasText: '日本語' })).toBeVisible();

  // ภาษาใหม่โผล่ใน picker และใช้งานได้จริง (หัวข้อกลุ่มโลหะเปลี่ยนตาม dict)
  await page.locator('.lang-select-full').selectOption('ja');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '銅（テスト）', exact: true })).toBeVisible();

  // กลับเป็นไทย → ปิดภาษาจีน → หายจาก picker
  await page.locator('.lang-select-full').selectOption('th');
  await page.goto('/admin');
  await page.getByRole('button', { name: 'ภาษา', exact: true }).click();
  const zhRow = page.locator('tr', { hasText: '中文(简体)' });
  await zhRow.getByRole('button', { name: 'ปิด', exact: true }).click();
  await expect(zhRow.locator('.badge-pending')).toBeVisible();
  await expect(page.locator('.lang-select-full option[value="zh"]')).toHaveCount(0);

  // ลบภาษาญี่ปุ่นที่เพิ่มเอง
  page.on('dialog', (d) => d.accept());
  const jaRow = page.locator('tr', { hasText: '日本語' });
  await jaRow.getByRole('button', { name: 'ลบ', exact: true }).click();
  await expect(page.locator('tr', { hasText: '日本語' })).toHaveCount(0);
});

test('ปุ่มภาษาล็อกจนโหลดเสร็จ แล้วเลือกได้และไม่เด้งกลับ', async ({ page }) => {
  await page.route('https://ipwho.is/**', async (route) => {
    await new Promise((r) => setTimeout(r, 1800));
    await route.fulfill({ json: { country_code: 'US' } });
  });
  await page.goto('/');
  const picker = page.locator('.lang-select-full').first();
  await expect(picker).toBeDisabled();
  await expect(picker).toBeEnabled({ timeout: 5000 });
  await expect(picker).toHaveValue('en');
  await picker.selectOption('zh');
  await page.waitForTimeout(3000);
  await expect(picker).toHaveValue('zh');
  await page.reload();
  await expect(picker).toBeEnabled();
  await expect(picker).toHaveValue('zh');
});

test('เน็ตค้าง: ปุ่มภาษาปลดล็อกเอง และผลเดาที่มาทีหลังไม่ทับภาษาที่เลือก', async ({ page }) => {
  // ส่งหัวมาก่อนแล้วเนื้อหาค้าง 7 วินาที — เวลาหมด 2.5 วิ ใน geo.ts ครอบแค่ช่วงรอหัว
  await page.addInitScript(() => {
    const orig = window.fetch;
    window.fetch = (input, init) =>
      String(input).includes('ipwho.is')
        ? Promise.resolve({
            json: () => new Promise((r) => setTimeout(() => r({ country_code: 'US' }), 7000)),
          } as Response)
        : orig(input, init);
  });
  await page.goto('/');
  const picker = page.locator('.lang-select-full').first();
  await expect(picker).toBeDisabled();
  await expect(picker).toBeEnabled({ timeout: 7000 });
  await picker.selectOption('zh');
  await page.waitForTimeout(3500);
  await expect(picker).toHaveValue('zh');
});

test('ชื่อสินค้าครบ 3 ภาษา: เพิ่มสินค้า → หน้าแรกโชว์ชื่อตามภาษา · ขาดชื่อแล้วเตือนก่อนบันทึก', async ({ page }) => {
  await stubGeo(page, 'TH');
  await loginAdmin(page);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'จัดการสินค้า' }).click();

  // ขาดชื่อจีน → เตือน กดยกเลิกแล้วต้องยังไม่ถูกเพิ่ม
  await page.fill('#prod-name-th', 'ทองแดงทดสอบ');
  await page.fill('#prod-name-en', 'Test Copper');
  await page.fill('#prod-price', '300');
  let message = '';
  page.once('dialog', (d) => {
    message = d.message();
    void d.dismiss();
  });
  await page.getByRole('button', { name: 'เพิ่มสินค้า', exact: true }).click();
  expect(message).toContain('จีน');
  expect(message).not.toContain('อังกฤษ');
  await expect(page.locator('tr', { hasText: 'ทองแดงทดสอบ' })).toHaveCount(0);

  // ยืนยันทั้งที่ขาด → เพิ่มได้ และมีป้ายบอกในตาราง
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'เพิ่มสินค้า', exact: true }).click();
  const row = page.locator('tr', { hasText: 'ทองแดงทดสอบ' });
  await expect(row).toContainText('ยังไม่มีชื่อ: จีน');

  // เติมชื่อจีน → ไม่มีคำเตือน ป้ายหาย
  await row.getByRole('button', { name: 'แก้ไข' }).click();
  await page.fill('#prod-name-zh', '测试铜');
  await page.getByRole('button', { name: 'บันทึกสินค้า' }).click();
  await expect(row).toContainText('测试铜');
  await expect(row).not.toContainText('ยังไม่มีชื่อ');

  await page.goto('/');
  const picker = page.locator('.lang-select-full').first();
  await expect(picker).toBeEnabled();
  for (const [code, name] of [['th', 'ทองแดงทดสอบ'], ['en', 'Test Copper'], ['zh', '测试铜']]) {
    await picker.selectOption(code);
    await expect(page.locator('main')).toContainText(name);
  }
});
