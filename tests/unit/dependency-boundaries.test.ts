import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

function runDependencyCruiser(...targets: string[]) {
  return execFileSync(
    'corepack',
    ['pnpm', 'exec', 'dependency-cruiser', '--config', '.dependency-cruiser.cjs', ...targets],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: 'pipe',
    },
  );
}

describe('dependency boundaries', () => {
  it('allows current application and package imports', () => {
    expect(() => runDependencyCruiser('applications', 'packages')).not.toThrow();
  });

  it('fails when an application imports another application source file', () => {
    const sourceApp = join(process.cwd(), 'applications', 'boundary-one');
    const targetApp = join(process.cwd(), 'applications', 'boundary-two');
    rmSync(sourceApp, { force: true, recursive: true });
    rmSync(targetApp, { force: true, recursive: true });
    mkdirSync(join(sourceApp, 'src'), { recursive: true });
    mkdirSync(join(targetApp, 'src'), { recursive: true });
    writeFileSync(join(targetApp, 'src', 'index.ts'), 'export const value = 1;\n');
    writeFileSync(join(sourceApp, 'src', 'index.ts'), "import { value } from '../../boundary-two/src/index';\nexport { value };\n");

    expect(() => runDependencyCruiser(sourceApp, targetApp)).toThrow();
    rmSync(sourceApp, { force: true, recursive: true });
    rmSync(targetApp, { force: true, recursive: true });
  });
});
