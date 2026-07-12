module.exports = {
  forbidden: [
    {
      name: 'no-app-to-app-imports',
      severity: 'error',
      from: { path: '^applications/([^/]+)/src', pathNot: '^applications/web/src' },
      to: { path: '^applications/([^/]+)/src', pathNot: '^applications/$1/' },
    },
    {
      name: 'no-package-to-app-imports',
      severity: 'error',
      from: { path: '^packages/[^/]+/src' },
      to: { path: '^applications/' },
    },
    {
      name: 'no-cross-package-source-imports',
      severity: 'error',
      from: { path: '^packages/([^/]+)/src' },
      to: { path: '^packages/[^/]+/src', pathNot: '^packages/$1/' },
    },
    {
      name: 'no-app-relative-package-source-imports',
      severity: 'error',
      from: { path: '^applications/[^/]+/src' },
      to: { path: '^packages/[^/]+/src/' },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
