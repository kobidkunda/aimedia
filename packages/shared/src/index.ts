import { z } from 'zod';

export const Capability = z.enum([
  'text_to_image',
  'image_to_image',
  'text_to_video',
  'image_to_video',
  'upscale',
  'inpaint',
  'remove_visible_watermark',
  'background_remove',
  'transcode',
  'smart_join',
  'text_to_audio',
]);

export type Capability = z.infer<typeof Capability>;

export function moderatePrompt(prompt: string): { allowed: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (/\b(?:non[-\s]?consensual|sexualized minor|csam|revenge porn)\b/i.test(prompt)) {
    reasons.push('unsafe prompt');
  }

  return { allowed: reasons.length === 0, reasons };
}
