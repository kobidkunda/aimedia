export const authCopy = {
  loginTitle: 'Sign in',
  loginSubtitle: 'Welcome back. Continue your last campaign, pick up a queued job, or start a new one.',
  signupTitle: 'Create your account',
  signupSubtitle: 'Get started with 10 free credits to test model capabilities.',
  forgotTitle: 'Reset your password',
  forgotSubtitle: 'Enter your email to receive a password reset link.',
  twoFactorTitle: 'Two-factor authentication',
  twoFactorSubtitle: 'Enter the verification code from your authenticator app.',
} as const;

export const marketingCopy = {
  heroHeading: 'One product. An entire campaign.',
  heroSubheading: 'Deploy brand-safe AI media that drives conversions. Built on ethical training data, mathematical pricing simulation, and multi-model failover.',
  pricingHeading: 'Flexible, transparent credit-based plans',
  pricingSubheading: 'No hidden fees. Every concept, storyboard and generation model specifies credit costs upfront.',
} as const;

export const upgradeCopy = {
  premiumExportTitle: 'Unlock Premium Export',
  premiumExportText: 'Generate high-resolution video configurations, remove watermark signatures, and get priority processing.',
  creditForecastWarning: 'Your remaining credits may not cover the scheduled generation workflow.',
  teamLimitReached: 'Upgrade your workspace plan to invite additional team members and manage shared billing.',
} as const;

export const errorCopy = {
  genericTitle: 'Unable to complete action',
  genericHelp: 'A connection error occurred. Refresh or try again shortly.',
  permissionDenied: 'Ask a workspace owner for access to this area.',
  sessionExpired: 'Your session has expired. Please sign in again to continue.',
} as const;

export const emptyCopy = {
  projectsEmpty: 'Create your first project to start generating content.',
  assetsEmpty: 'Uploaded files and generated assets will appear in this workspace.',
  jobsEmpty: 'No active creative workflows are currently scheduled.',
} as const;
