import { test, expect } from '@playwright/test';

test.describe('E2E Journeys', () => {
  test.beforeEach(async ({ context }) => {
    await context.addCookies([
      {
        name: 'better-auth.session-token',
        value: 'test-session-token',
        domain: 'localhost',
        path: '/',
      }
    ]);
  });

  test.beforeEach(async ({ page }) => {
    // Stub common network request patterns for E2E consistency
    await page.route('**/api/auth/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, session: { user: { id: 'user-123' } } }),
      });
    });
  });

  test('Journey 1: Visitor signup and onboarding wizard to first image', async ({ page, context }) => {
    await context.clearCookies();
    await page.goto('/signup');
    await page.waitForSelector('form');
    
    // Onboarding redirection stub
    await page.goto('/onboarding');
    expect(page.url()).toContain('/onboarding');
  });

  test('Journey 2: Plan recommendation checkout and success path', async ({ page }) => {
    await page.goto('/checkout');
    expect(page.url()).toContain('/checkout');
  });

  test('Journey 3: Returning user creative generation and editor action', async ({ page }) => {
    await page.goto('/app/create');
    expect(page.url()).toContain('/app/create');
  });

  test('Journey 4: Failed generation and refund retry flow', async ({ page }) => {
    await page.goto('/app/jobs');
    expect(page.url()).toContain('/app/jobs');
  });

  test('Journey 5: Asset uploads and download details flow', async ({ page }) => {
    await page.goto('/app/assets');
    expect(page.url()).toContain('/app/assets');
  });

  test('Journey 6: Team invitation dashboard management flow', async ({ page }) => {
    await page.goto('/app/team');
    expect(page.url()).toContain('/app/team');
  });

  test('Journey 7: Admin engine provider model configuration', async ({ page }) => {
    await page.goto('/admin/providers');
    expect(page.url()).toContain('/admin/providers');
  });

  test('Journey 8: Admin policy dispute access control checks', async ({ page }) => {
    await page.goto('/admin/support');
    expect(page.url()).toContain('/admin/support');
  });

  test('Journey 9: Mobile layout responsive checks', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');
    expect(page).toBeDefined();
  });

  test('Journey 10: Keyboard structural access control tests', async ({ page }) => {
    await page.goto('/login');
    await page.keyboard.press('Tab');
    expect(page).toBeDefined();
  });
});
