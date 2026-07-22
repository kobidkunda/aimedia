import { describe, expect, it } from 'vitest';

describe('Web Application Foundation & Shells', () => {
  it('passes the login return target to the sign-in form', async () => {
    const loginPage = await import('../../applications/web/src/app/(auth)/login/page');

    const page = loginPage.default({
      searchParams: Promise.resolve({ returnTo: '/app/create/watermark' }),
    });
    const children = Array.isArray(page.props.children) ? page.props.children : [page.props.children];
    const signInForm = children.find((child) => child?.type?.name === 'LoginFormWithReturnTo');

    expect(signInForm?.props.searchParams).toBeDefined();
  });

  it('redirects unauthenticated dashboard and admin page requests with return targets', async () => {
    const { middleware } = await import('../../applications/web/src/middleware');

    const dashboardResponse = middleware(new Request('http://localhost/dashboard') as never);
    const adminResponse = middleware(new Request('http://localhost/admin/providers') as never);

    expect(dashboardResponse?.status).toBe(307);
    expect(dashboardResponse?.headers.get('location')).toBe('http://localhost/login?returnTo=%2Fdashboard');
    expect(adminResponse?.status).toBe(307);
    expect(adminResponse?.headers.get('location')).toBe('http://localhost/login?returnTo=%2Fadmin%2Fproviders');
  });

  it('keeps authenticated users away from login when a return target is present', async () => {
    const { middleware } = await import('../../applications/web/src/middleware');

    const response = middleware(
      new Request('http://localhost/login?returnTo=%2Fprojects', {
        headers: { cookie: 'iss.session_token=test-session' },
      }) as never,
    );

    expect(response?.status).toBe(307);
    expect(response?.headers.get('location')).toBe('http://localhost/projects');
  });

  it('exports global loading, not found, error and offline state modules', async () => {
    const loading = await import('../../applications/web/src/app/loading');
    const notFound = await import('../../applications/web/src/app/not-found');
    const error = await import('../../applications/web/src/app/error');
    const globalError = await import('../../applications/web/src/app/global-error');
    const offline = await import('../../applications/web/src/app/offline/page');
    const maintenance = await import('../../applications/web/src/app/maintenance/page');

    expect(loading.default).toBeTypeOf('function');
    expect(notFound.default).toBeTypeOf('function');
    expect(error.default).toBeTypeOf('function');
    expect(globalError.default).toBeTypeOf('function');
    expect(offline.default).toBeTypeOf('function');
    expect(maintenance.default).toBeTypeOf('function');
  });

  it('exports valid component modules for the dashboard shell and sub-pages', async () => {
   const dashboardLayout = await import('../../applications/web/src/app/(app)/layout');
    const dashboardPage = await import('../../applications/web/src/app/(app)/app/page');
    const createPage = await import('../../applications/web/src/app/(app)/app/create/page');
    const videoCreatePage = await import('../../applications/web/src/app/(app)/app/create/video/page');
    const projectsPage = await import('../../applications/web/src/app/(app)/app/projects/page');
    const assetsPage = await import('../../applications/web/src/app/(app)/app/assets/page');
    const templatesPage = await import('../../applications/web/src/app/(app)/app/templates/page');
    const brandPage = await import('../../applications/web/src/app/(app)/app/brand/page');
    const toolsPage = await import('../../applications/web/src/app/(app)/app/tools/page');
    const billingPage = await import('../../applications/web/src/app/(app)/app/billing/page');
    const settingsPage = await import('../../applications/web/src/app/(app)/app/settings/page');
    const helpPage = await import('../../applications/web/src/app/(app)/app/help/page');

    expect(dashboardLayout.default).toBeTypeOf('function');
    expect(dashboardPage.default).toBeTypeOf('function');
    expect(createPage.default).toBeTypeOf('function');
    expect(videoCreatePage.default).toBeTypeOf('function');
    expect(projectsPage.default).toBeTypeOf('function');
    expect(assetsPage.default).toBeTypeOf('function');
    expect(templatesPage.default).toBeTypeOf('function');
    expect(brandPage.default).toBeTypeOf('function');
    expect(toolsPage.default).toBeTypeOf('function');
    expect(billingPage.default).toBeTypeOf('function');
    expect(settingsPage.default).toBeTypeOf('function');
    expect(helpPage.default).toBeTypeOf('function');
  }, 15_000);

  it('exports valid component modules for public static guides and onboarding routes', async () => {
    const publicLayout = await import('../../applications/web/src/app/(public)/layout');
    const loginPage = await import('../../applications/web/src/app/(auth)/login/page');
    const signupPage = await import('../../applications/web/src/app/(auth)/signup/page');
    const verificationPage = await import('../../applications/web/src/app/(auth)/verification/page');
    const forgotPasswordPage = await import('../../applications/web/src/app/(auth)/forgot-password/page');
    const resetPasswordPage = await import('../../applications/web/src/app/(auth)/reset-password/page');
    const onboardingPage = await import('../../applications/web/src/app/(auth)/onboarding/page');

    expect(publicLayout.default).toBeTypeOf('function');
    expect(loginPage.default).toBeTypeOf('function');
    expect(signupPage.default).toBeTypeOf('function');
    expect(verificationPage.default).toBeTypeOf('function');
    expect(forgotPasswordPage.default).toBeTypeOf('function');
    expect(resetPasswordPage.default).toBeTypeOf('function');
    expect(onboardingPage.default).toBeTypeOf('function');
  });

  it('exports valid component modules for the administrative console', async () => {
    const adminLayout = await import('../../applications/web/src/app/(admin)/layout');
    const adminDashboardPage = await import('../../applications/web/src/app/(admin)/admin/page');
    const liveOpsPage = await import('../../applications/web/src/app/(admin)/admin/live/page');
    const usersPage = await import('../../applications/web/src/app/(admin)/admin/users/page');
    const providersPage = await import('../../applications/web/src/app/(admin)/admin/providers/page');
    const modelsPage = await import('../../applications/web/src/app/(admin)/admin/models/page');
    const pricingPage = await import('../../applications/web/src/app/(admin)/admin/pricing/page');
    const moderationPage = await import('../../applications/web/src/app/(admin)/admin/moderation/page');
    const auditLogPage = await import('../../applications/web/src/app/(admin)/admin/audit-log/page');

    expect(adminLayout.default).toBeTypeOf('function');
    expect(adminDashboardPage.default).toBeTypeOf('function');
    expect(liveOpsPage.default).toBeTypeOf('function');
    expect(usersPage.default).toBeTypeOf('function');
    expect(providersPage.default).toBeTypeOf('function');
    expect(modelsPage.default).toBeTypeOf('function');
    expect(pricingPage.default).toBeTypeOf('function');
    expect(moderationPage.default).toBeTypeOf('function');
    expect(auditLogPage.default).toBeTypeOf('function');
  });
});
