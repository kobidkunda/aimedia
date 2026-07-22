import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { processImage } from '@iss/watermark-engine';
import { sha256 } from '@iss/storage';

const projectRoot = resolve(fileURLToPath(new URL('../../../..', import.meta.url)));
const fixture = resolve(projectRoot, 'docs/data/mario_PNG125.png');
const input = await readFile(fixture);
const result = await processImage(input, { mimeType: 'image/png', outputFormat: 'png' });

if (!result.applied || !result.position || sha256(input) === sha256(result.buffer)) {
  throw new Error('The Gemini image watermark smoke fixture was not transformed by the public SDK.');
}

console.log(JSON.stringify({ fixture, position: result.position, inputBytes: input.length, outputBytes: result.buffer.length }));
