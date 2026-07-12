import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const infrastructureCompose = readFileSync('infrastructure/compose.yaml', 'utf8');
const rootCompose = readFileSync('compose.yaml', 'utf8');

describe('Stage 2 infrastructure compose', () => {
  it('is valid Docker Compose configuration with the infrastructure example env', () => {
    expect(() =>
      execFileSync(
        'docker',
        ['compose', '--env-file', 'infrastructure/.env.example', '-f', 'infrastructure/compose.yaml', 'config'],
        { cwd: process.cwd(), encoding: 'utf8', stdio: 'pipe' },
      ),
    ).not.toThrow();
  });

  it('keeps infrastructure compose free of application runtime services', () => {
    expect(infrastructureCompose).not.toContain('dockerfile: applications/');
    expect(infrastructureCompose).not.toContain('next dev');
    expect(infrastructureCompose).not.toContain('tsx src');
    expect(infrastructureCompose).not.toContain('node_modules');
  });

  it('pins every infrastructure image instead of using latest tags', () => {
    const imageLines = infrastructureCompose
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('image:'));

    expect(imageLines.length).toBeGreaterThanOrEqual(6);
    for (const line of imageLines) {
      expect(line).not.toMatch(/:latest\b/);
      expect(line).toMatch(/:[A-Za-z0-9_.-]+$/);
    }
  });

  it('binds published ports to the configured bind IP and uses named volumes', () => {
    expect(infrastructureCompose).toContain('${POSTGRES_BIND_IP:-127.0.0.1}:${POSTGRES_PORT:-5432}:5432');
    expect(infrastructureCompose).toContain('${REDIS_BIND_IP:-127.0.0.1}:${REDIS_PORT:-6379}:6379');
    expect(infrastructureCompose).toContain('postgres_data:');
    expect(infrastructureCompose).toContain('redis_data:');
    expect(infrastructureCompose).toContain('minio_data:');
    expect(infrastructureCompose).toContain('mailpit_data:');
  });

  it('defines least-privilege Postgres roles and all required MinIO buckets', () => {
    const roleInit = readFileSync('infrastructure/config/postgres/init/010-roles.sh', 'utf8');
    expect(roleInit).toContain('POSTGRES_APP_USER');
    expect(roleInit).toContain('POSTGRES_MIGRATION_USER');
    expect(roleInit).toContain('POSTGRES_BACKUP_USER');

    for (const bucket of [
      'MINIO_BUCKET_UPLOADS',
      'MINIO_BUCKET_GENERATED',
      'MINIO_BUCKET_THUMBNAILS',
      'MINIO_BUCKET_INVOICES',
      'MINIO_BUCKET_TEMP',
      'MINIO_BUCKET_EXPORTS',
    ]) {
      expect(infrastructureCompose).toContain(bucket);
    }
  });

  it('keeps the compatibility root compose in sync with the dedicated infrastructure compose', () => {
    expect(rootCompose).toContain('postgres:17.2-alpine');
    expect(rootCompose).toContain('minio/minio:RELEASE.2025-04-22T22-12-26Z');
    expect(rootCompose).not.toContain(':latest');
  });
});
