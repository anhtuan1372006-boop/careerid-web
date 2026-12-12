import { test, expect } from '@playwright/test';

test.describe('CareerID end-to-end flows', () => {
  test('register -> create CV -> edit & autosave -> preview -> PDF download -> My CVs CRUD -> logout -> login', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. Register new account
    const uniqueEmail = `test.${Date.now()}@example.com`;
    await page.goto('/dang-ky');
    await page.fill('#reg-name', 'Nguyễn Minh Khôi');
    await page.fill('#reg-email', uniqueEmail);
    await page.fill('#reg-password', 'CareerID@2026');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/cv-cua-toi/);

    // 2. Start creating a CV
    await page.goto('/tao-cv');
    await page.fill('#target-role-input', 'Chuyên viên marketing');
    await page.click('button:has-text("Tiếp tục")');
    await expect(page).toHaveURL(/\/cv\/.+\/chinh-sua/);

    // 3. Edit experience & verify autosave
    const positionInput = page.locator('input[placeholder*="Travel Experience Designer"]').first();
    await positionInput.fill('Marketing Lead');
    await expect(page.locator('text=Đã lưu').first()).toBeVisible({ timeout: 5000 });

    // 4. Go to Preview & Download PDF
    await page.click('a:has-text("Xem trước")');
    await expect(page).toHaveURL(/\/cv\/.+\/xem-truoc/);

    const downloadPromise = page.waitForEvent('download', { timeout: 25000 });
    await page.click('button:has-text("Tải PDF")');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);

    // 5. My CVs -> Rename, Duplicate, Delete
    await page.goto('/cv-cua-toi');
    const menuButtons = page.locator('button[aria-label^="Tùy chọn cho"]');
    await expect(menuButtons.first()).toBeVisible();

    // Rename
    await menuButtons.first().click();
    await page.click('button[role="menuitem"]:has-text("Đổi tên")');
    await page.fill('#rename-cv-input', 'CV Marketing Mới');
    await page.click('button:has-text("Lưu tên mới")');
    await expect(page.locator('h2:has-text("CV Marketing Mới")')).toBeVisible();

    // Duplicate
    await page.locator('button[aria-label="Tùy chọn cho CV Marketing Mới"]').click();
    await page.click('button[role="menuitem"]:has-text("Nhân bản")');
    await expect(page.locator('h2:has-text("CV Marketing Mới (Bản sao)")')).toBeVisible();

    // Delete copy
    await page.locator('button[aria-label="Tùy chọn cho CV Marketing Mới (Bản sao)"]').click();
    await page.click('button[role="menuitem"]:has-text("Xóa")');
    await page.click('button:has-text("Xóa CV")');
    await expect(page.locator('h2:has-text("CV Marketing Mới (Bản sao)")')).toHaveCount(0);

    // 6. Logout via Account Security & Login again
    await page.goto('/tai-khoan?tab=bao-mat');
    await page.click('button:has-text("Đăng xuất")');
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/dang-nhap');
    await page.fill('#login-email', uniqueEmail);
    await page.fill('#login-password', 'CareerID@2026');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/cv-cua-toi/);
    await expect(page.locator('h2:has-text("CV Marketing Mới")')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('forgot password -> demo inbox -> reset password -> login with new password', async ({
    page,
  }) => {
    const email = `reset.${Date.now()}@example.com`;
    await page.goto('/dang-ky');
    await page.fill('#reg-name', 'Trần Lan Anh');
    await page.fill('#reg-email', email);
    await page.fill('#reg-password', 'OldPass@123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/cv-cua-toi/);

    await page.goto('/tai-khoan?tab=bao-mat');
    await page.click('button:has-text("Đăng xuất")');

    await page.goto('/quen-mat-khau');
    await page.fill('#forgot-email', email);
    await page.click('button[type="submit"]');

    // Click link inside Demo Inbox modal
    await page.click('a:has-text("Mở liên kết đặt lại mật khẩu")');
    await expect(page).toHaveURL(/\/dat-lai-mat-khau\?token=/);

    await page.fill('#reset-pass', 'NewPass@456');
    await page.fill('#reset-confirm', 'NewPass@456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dang-nhap/);

    await page.fill('#login-email', email);
    await page.fill('#login-password', 'NewPass@456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/cv-cua-toi/);
  });

  test('public routes, search, guides, blog, and 404 render cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('h1').first()).toContainText('Lật trang');

    await page.goto('/mau-cv');
    await page.fill('input[type="search"]', 'toi gian');
    await expect(page.locator('h2:has-text("Tối giản")')).toBeVisible();

    await page.goto('/mau-cv/hanh-trinh');
    await expect(page.locator('h1')).toContainText('Mẫu CV Hành trình');

    await page.goto('/huong-dan');
    await page.click('a:has-text("Viết phần kinh nghiệm")');
    await expect(page).toHaveURL(/\/huong-dan\/viet-phan-kinh-nghiem/);

    await page.goto('/blog');
    await page.click('a:has-text("Đọc bài viết")');
    await expect(page).toHaveURL(/\/blog\/dua-du-an-vao-cv/);

    await page.goto('/trang-khong-ton-tai-abc');
    await expect(page.locator('text=404')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
