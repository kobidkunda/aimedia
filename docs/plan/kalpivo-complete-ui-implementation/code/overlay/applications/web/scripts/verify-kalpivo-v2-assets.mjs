import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd(), 'applications/web/public/kalpivo-v2');
const required = [
  'backgrounds/spectrum-wave-dark.svg',
  'backgrounds/spectrum-mesh-dark.svg',
  'illustrations/spark-orb.svg',
  'media/radiant-glow-serum-landscape.webp',
  'media/creative-workspace-marketing-landscape.webp',
  'media/campaign-builder-marketing-landscape.webp',
  'media/model-cubes-landscape.webp',
  'media/creative-toolbox-landscape.webp',
  'media/pricing-k-cube-landscape.webp',
  'media/enterprise-architecture-landscape.webp',
];

const missing = required.filter((relative) => !existsSync(join(root, relative)));
if (missing.length) {
  console.error('Missing Kalpivo v2 assets:\n' + missing.map((item) => `- ${item}`).join('\n'));
  process.exit(1);
}

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(root);
const empty = files.filter((path) => statSync(path).size === 0);
if (empty.length) {
  console.error('Zero-byte assets found:\n' + empty.join('\n'));
  process.exit(1);
}

console.log(`Kalpivo v2 assets verified: ${files.length} files.`);
