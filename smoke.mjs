import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = 'http://localhost:3000';
const OUT = '/tmp/screens_v2';
fs.mkdirSync(OUT, { recursive: true });

async function login(page, email, password) {
  await page.goto(`${BASE}/login`);
  await page.waitForSelector('input[name="email"], input[type="email"]', { timeout: 15000 });
  await page.fill('input[name="email"], input[type="email"]', email);
  await page.fill('input[name="password"], input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);
}

async function shot(page, name) {
  const p = `${OUT}/${name}.png`;
  await page.screenshot({ path: p, fullPage: true });
  console.log(`  shot ${name}`);
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  console.log('Public home');
  await page.goto(BASE);
  await page.waitForTimeout(2000);
  await shot(page, '01_public_home');

  console.log('Pricing');
  await page.goto(`${BASE}/pricing`);
  await page.waitForTimeout(2000);
  await shot(page, '02_pricing');

  console.log('Login as admin');
  await login(page, 'admin@iss.media', 'admin-secure-password-2026');
  await shot(page, '03_admin_home_after_login');

  // Test admin pages
  const adminPages = [
    ['payments', '/admin/payments'],
    ['invoices', '/admin/invoices'],
    ['refunds', '/admin/refunds'],
    ['reconciliation', '/admin/reconciliation'],
    ['workspaces', '/admin/workspaces'],
    ['roles', '/admin/roles'],
    ['invitations', '/admin/invitations'],
    ['support', '/admin/support'],
    ['abuse', '/admin/abuse'],
    ['appeals', '/admin/appeals'],
    ['promotions', '/admin/promotions'],
    ['referrals', '/admin/referrals'],
    ['affiliates', '/admin/affiliates'],
    ['notifications', '/admin/notifications'],
    ['api', '/admin/api'],
    ['webhooks', '/admin/webhooks'],
    ['projects', '/admin/projects'],
    ['security', '/admin/security'],
    ['media', '/admin/media'],
    ['storage', '/admin/storage'],
    ['templates', '/admin/templates'],
    ['cms', '/admin/cms'],
    ['seo', '/admin/seo'],
    ['compliance', '/admin/compliance'],
    ['incidents', '/admin/incidents'],
    ['infrastructure', '/admin/infrastructure'],
    ['backups', '/admin/backups'],
    ['settings', '/admin/settings'],
    ['analytics', '/admin/analytics'],
  ];
  for (const [name, path] of adminPages) {
    try {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(1500);
      await shot(page, `admin_${name}`);
    } catch (e) {
      console.log(`  FAIL ${name}: ${e.message}`);
    }
  }

  // Test customer pages
  await page.goto(`${BASE}/api/auth/logout`);
  await page.waitForTimeout(500);
  console.log('Login as customer');
  await login(page, 'customer@iss.media', 'customer-secure-password-2026');

  const customerPages = [
    ['dashboard', '/app'],
    ['brand', '/app/brand'],
    ['templates', '/app/templates'],
    ['templates_hero', '/app/templates/tmpl_hero'],
    ['analytics', '/app/analytics'],
    ['notifications', '/app/notifications'],
    ['team', '/app/team'],
    ['products', '/app/products'],
    ['characters', '/app/characters'],
    ['voices', '/app/voices'],
    ['tools', '/app/tools'],
    ['help', '/app/help'],
    ['exports', '/app/exports'],
  ];
  for (const [name, path] of customerPages) {
    try {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(1500);
      await shot(page, `cust_${name}`);
    } catch (e) {
      console.log(`  FAIL ${name}: ${e.message}`);
    }
  }

  // Checkout page
  await page.goto(`${BASE}/checkout`);
  await page.waitForTimeout(2000);
  await shot(page, 'checkout');

  await browser.close();
  console.log('Done');
})();
