import crypto from 'node:crypto';
export function encryptSecret(plain: string, keyBase64: string): string { const key=Buffer.from(keyBase64,'base64'); const iv=crypto.randomBytes(12); const cipher=crypto.createCipheriv('aes-256-gcm', key, iv); const enc=Buffer.concat([cipher.update(plain,'utf8'), cipher.final()]); const tag=cipher.getAuthTag(); return Buffer.concat([iv,tag,enc]).toString('base64'); }
export function decryptSecret(payload: string, keyBase64: string): string { const raw=Buffer.from(payload,'base64'); const key=Buffer.from(keyBase64,'base64'); const iv=raw.subarray(0,12); const tag=raw.subarray(12,28); const enc=raw.subarray(28); const decipher=crypto.createDecipheriv('aes-256-gcm', key, iv); decipher.setAuthTag(tag); return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8'); }
export function requireInternalAuth(header: string | null | undefined, token: string) { if (!header || header !== `Bearer ${token}`) throw Object.assign(new Error('Unauthorized'), { status: 401 }); }
export function safeFilename(name: string): string { return name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,160); }
export const prohibitedPromptPatterns = [/sexual\s+minor/i,/non[-\s]?consensual/i,/credit\s*card\s*dump/i,/password\s*steal/i];
export function moderatePrompt(prompt: string) { const hit=prohibitedPromptPatterns.find(r=>r.test(prompt)); return { allowed: !hit, reason: hit?.source }; }

import net from 'node:net';
/**
 * SSRF-safe URL validation for provider base URLs and webhooks.
 *
 * A provider base URL is server-side infrastructure: the platform reaches out
 * to it, so it must never resolve to loopback, link-local, metadata endpoints,
 * private ranges, unsupported schemes, or carry embedded credentials. The mock
 * provider is the only in-cluster target that is explicitly permitted.
 */
export type UrlSafetyResult = { safe: boolean; reason?: string; normalized?: string };
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
type IpRange = [number, number, number, number, number];
const PRIVATE_PREFIXES: IpRange[] = [
  [10, 0, 0, 0, 8],
  [172, 16, 0, 0, 12],
  [192, 168, 0, 0, 16],
  [127, 0, 0, 0, 8],
  [169, 254, 0, 0, 16],
  [0, 0, 0, 0, 8],
];
function isPrivateIpv4(octets: number[]): boolean {
  const a = octets[0] ?? 0, b = octets[1] ?? 0, c = octets[2] ?? 0, d = octets[3] ?? 0;
  const candidate = (a << 24) | (b << 16) | (c << 8) | d;
  return PRIVATE_PREFIXES.some(([pa, pb, pc, pd, prefix]) => {
    const network = ((pa << 24) | (pb << 16) | (pc << 8) | pd);
    const mask = prefix === 32 ? 0xffffffff : (~((1 << (32 - prefix)) - 1)) & 0xffffffff;
    return (candidate & mask) === (network & mask);
  });
}
function isPrivateHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.localhost') || lower.endsWith('.local') || lower.endsWith('.internal')) return true;
  const match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (match) {
    const o = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
    if (o.some((v) => v > 255)) return true;
    return isPrivateIpv4(o);
  }
  if (lower === '::1' || lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) return true;
  return false;
}
export function isUrlSafe(raw: string, options: { allowedHosts?: string[]; permitPrivate?: boolean } = {}): UrlSafetyResult {
  if (typeof raw !== 'string' || !raw.trim()) return { safe: false, reason: 'empty url' };
  let parsed: URL;
  try { parsed = new URL(raw.trim()); } catch { return { safe: false, reason: 'invalid url' }; }
  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return { safe: false, reason: `unsupported scheme ${parsed.protocol}` };
  if (parsed.username || parsed.password) return { safe: false, reason: 'url contains embedded credentials' };
  const allowedHosts = (options.allowedHosts ?? []).map((h) => h.toLowerCase());
  const hostname = parsed.hostname.toLowerCase();
  if (allowedHosts.includes(hostname)) return { safe: true, normalized: parsed.origin };
  if (options.permitPrivate) return { safe: true, normalized: parsed.origin };
  if (isPrivateHostname(hostname)) return { safe: false, reason: 'private or loopback target' };
  return { safe: true, normalized: parsed.origin };
}
