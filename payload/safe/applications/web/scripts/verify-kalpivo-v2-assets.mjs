import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const publicRoot = resolve(process.cwd(), 'applications/web/public');
const assetRoot = join(publicRoot, 'kalpivo-v2');
const registryPath = resolve(
  process.cwd(),
  'applications/web/src/data/kalpivo-v2-preview-data.ts',
);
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

if (!existsSync(registryPath)) {
  console.error(`Missing Kalpivo template registry: ${registryPath}`);
  process.exit(1);
}

const registrySource = readFileSync(registryPath, 'utf8');
const registryAssets = [...registrySource.matchAll(/`?\$\{media\}\/([^`'"}]+)`?/g)].map(
  (match) => `media/${match[1]}`,
);
const absoluteAssets = [...registrySource.matchAll(/['"](\/kalpivo-v2\/[^'"]+)['"]/g)].map(
  (match) => match[1].replace('/kalpivo-v2/', ''),
);
const allRequired = [...new Set([...required, ...registryAssets, ...absoluteAssets])];
const missing = allRequired.filter((relative) => !existsSync(join(assetRoot, relative)));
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

const files = walk(assetRoot);
const empty = files.filter((path) => statSync(path).size === 0);
if (empty.length) {
  console.error('Zero-byte assets found:\n' + empty.join('\n'));
  process.exit(1);
}

const publicCount = (
  registrySource.match(/referenceImage:\s*'\/design-reference\/frontend\//g) ?? []
).length;
const userCount = (registrySource.match(/userBase\(/g) ?? []).length;
const adminCount = (registrySource.match(/adminBase\(/g) ?? []).length;
if (publicCount !== 10 || userCount !== 10 || adminCount !== 10) {
  console.error(
    `Expected 10 templates per surface; found ${publicCount} frontend, ${userCount} user and ${adminCount} admin.`,
  );
  process.exit(1);
}

console.log(
  `Kalpivo v2 verified: ${files.length} assets, ${publicCount} frontend templates, ${userCount} user templates and ${adminCount} admin templates.`,
);
