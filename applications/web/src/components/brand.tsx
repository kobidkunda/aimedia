// Re-export the new canonical BrandMark component. The legacy `Brand` alias is
// preserved so existing imports keep working while the rest of the application
// is migrated to `BrandMark`.
export { BrandMark as Brand, BrandMark } from './brand/BrandMark';
export type { BrandMarkProps, BrandSize, BrandVariant } from './brand/BrandMark';
