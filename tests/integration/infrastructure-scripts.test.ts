import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const scriptsDir = 'infrastructure/scripts';

describe('Stage 2 infrastructure scripts and docs', () => {
  it('provides a confirmed root launcher for infrastructure and local application logs', () => {
    const restartDev = readFileSync('restart-dev.sh', 'utf8');

    expect(restartDev).toContain("Restart this project's Docker infrastructure? [y/N]");
    expect(restartDev).toContain('./infrastructure/scripts/restart.sh');
    expect(restartDev).toContain('corepack pnpm dev:web');
    expect(restartDev).toContain('corepack pnpm worker:all');
    expect(restartDev).toContain('web.pid');
    expect(restartDev).toContain('workers.pid');
    expect(restartDev).toContain('tail -n 200 -F');
    expect(restartDev).toContain('case "${answer,,}" in');
  });

  it('passes bash syntax validation for every infrastructure script', () => {
    const scripts = readdirSync(scriptsDir)
      .filter((file) => file.endsWith('.sh'))
      .map((file) => join(scriptsDir, file));

    expect(scripts.length).toBeGreaterThan(8);
    for (const script of scripts) {
      expect(() => execFileSync('bash', ['-n', script], { cwd: process.cwd(), stdio: 'pipe' })).not.toThrow();
    }
  });

  it('generates application environment without committing generated secrets', () => {
    const bootstrap = readFileSync('infrastructure/scripts/bootstrap.sh', 'utf8');
    const generateAppEnv = readFileSync('infrastructure/scripts/generate-app-env.sh', 'utf8');

    expect(bootstrap).toContain('openssl rand -hex 24');
    expect(bootstrap).toContain('ENCRYPTION_KEY_BASE64');
    expect(bootstrap).toContain('append_if_missing POSTGRES_APP_PASSWORD');
    expect(readFileSync('infrastructure/scripts/_common.sh', 'utf8')).toContain('.env.application.local');
    expect(generateAppEnv).toContain('POSTGRES_APP_USER');
    expect(generateAppEnv).toContain('MIGRATION_DATABASE_URL');
    const appEnvRunner = readFileSync('infrastructure/scripts/run-with-app-env.sh', 'utf8');
    expect(appEnvRunner).toContain('export DATABASE_URL="${MIGRATION_DATABASE_URL}"');
    expect(appEnvRunner).toContain('exec "$@"');
    const rootPackage = readFileSync('package.json', 'utf8');
    expect(rootPackage).toContain(
      '"build": "./infrastructure/scripts/run-with-app-env.sh env NODE_ENV=production NEXT_DIST_DIR=.next-build turbo run build"',
    );
    expect(readFileSync('turbo.json', 'utf8')).toContain(
      '"globalPassThroughEnv": ["DATABASE_URL", "NEXT_DIST_DIR"]',
    );
    expect(readFileSync('applications/web/next.config.ts', 'utf8')).toContain(
      "distDir: process.env.NEXT_DIST_DIR ?? '.next'",
    );
    expect(readFileSync('applications/web/next.config.ts', 'utf8')).toContain('if (isServer) {');
    expect(readFileSync('.gitignore', 'utf8')).toContain('.env.*');
  });

  it('gives externalized media modules a Node ESM default export', () => {
    const mediaPackage = JSON.parse(readFileSync('packages/media/package.json', 'utf8')) as {
      exports: Record<string, Record<string, string>>;
    };

    expect(mediaPackage.exports['.'].default).toBe('./dist/index.js');
    expect(mediaPackage.exports['./watermark/engine-client'].default)
      .toBe('./dist/watermark/engine-client.js');
  });

  it('externalizes every watermark-engine import used by web routes', () => {
    const config = readFileSync('applications/web/next.config.ts', 'utf8');
    const watermarkPackage = JSON.parse(readFileSync('packages/watermark-engine/package.json', 'utf8')) as {
      exports: Record<string, Record<string, string>>;
    };

    expect(config).toContain("'@iss/watermark-engine/image'");
    expect(watermarkPackage.exports['./image'].default).toBe('./dist/image.js');
  });

  it('guards destructive reset and uses least-privilege backup credentials', () => {
    const reset = readFileSync('infrastructure/scripts/reset-development.sh', 'utf8');
    const backup = readFileSync('infrastructure/scripts/backup-postgres.sh', 'utf8');
    const stop = readFileSync('infrastructure/scripts/stop.sh', 'utf8');
    const health = readFileSync('infrastructure/scripts/health.sh', 'utf8');
    const syncRoles = readFileSync('infrastructure/scripts/sync-postgres-roles.sh', 'utf8');

    expect(reset.indexOf('backup-postgres.sh')).toBeLessThan(reset.indexOf('compose down --volumes'));
    expect(reset).toContain('DELETE-ISS-DATA');
    expect(backup).toContain('POSTGRES_BACKUP_USER');
    expect(backup).toContain('PGPASSWORD');
    expect(backup).toContain('sync-postgres-roles.sh');
    expect(syncRoles).toContain('ALTER ROLE ${POSTGRES_BACKUP_USER}');
    expect(syncRoles).toContain('GRANT SELECT ON ALL TABLES IN SCHEMA public TO ${POSTGRES_BACKUP_USER}');
    expect(stop).not.toContain('compose down');
    expect(health).toContain('ExitCode');
  });

  it('uses short-lived MinIO client containers for backup and restore operations', () => {
    const backupMinio = readFileSync('infrastructure/scripts/backup-minio.sh', 'utf8');
    const restoreMinio = readFileSync('infrastructure/scripts/restore-minio.sh', 'utf8');
    const drill = readFileSync('infrastructure/scripts/disaster-drill.sh', 'utf8');

    expect(backupMinio).toContain('docker run --rm --network iss-network');
    expect(restoreMinio).toContain('docker run --rm -i --network iss-network');
    expect(drill).toContain('docker run --rm --network iss-network');
    expect(backupMinio).not.toContain('compose exec -T minio-init');
    expect(restoreMinio).not.toContain('compose exec -T minio-init');
    expect(drill).not.toContain('compose exec -T minio-init');
  });

  it('documents LAN/firewall rules and recovery operations', () => {
    const networking = readFileSync('docs/operations/infrastructure-networking.md', 'utf8');
    const runbooks = readFileSync('docs/operations/runbooks.md', 'utf8');
    const stageReview = readFileSync('docs/operations/stage-2-review.md', 'utf8');

    expect(networking).toContain('Do not open ports `5432` or `6379`');
    expect(networking).toContain('POSTGRES_BIND_IP');
    expect(networking).toContain('ssh -L 5432');
    expect(runbooks).toContain('backup-minio.sh');
    expect(runbooks).toContain('disaster-drill.sh');
    expect(stageReview).toContain('PostgreSQL has separate bootstrap, app, migration and backup roles');
  });
});
