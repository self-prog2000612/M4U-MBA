/** Pure parsing of the public environment settings, so it can be unit-tested. */
export interface SiteConfig {
  siteUrl: string;
  /** Digits only; empty string when not configured. */
  whatsappNumber: string;
  /** Empty string when not configured; LinkedIn links are then hidden. */
  linkedinUrl: string;
}

export const DEFAULT_SITE_URL = 'https://example.com';

export function parseSiteConfig(env: Record<string, unknown>): SiteConfig {
  const read = (key: string) => String(env[key] ?? '').trim();

  const siteUrl = read('PUBLIC_SITE_URL') || DEFAULT_SITE_URL;
  if (!/^https:\/\/[^\s/]+/.test(siteUrl)) {
    throw new Error(`PUBLIC_SITE_URL must start with https:// (got "${siteUrl}")`);
  }
  const whatsappNumber = read('PUBLIC_WHATSAPP_NUMBER');
  if (whatsappNumber && !/^\d{7,15}$/.test(whatsappNumber)) {
    throw new Error('PUBLIC_WHATSAPP_NUMBER must be 7 to 15 digits with no "+", spaces or dashes');
  }
  const linkedinUrl = read('PUBLIC_LINKEDIN_URL');
  if (linkedinUrl && !linkedinUrl.startsWith('https://www.linkedin.com/')) {
    throw new Error('PUBLIC_LINKEDIN_URL must start with https://www.linkedin.com/');
  }
  return { siteUrl: siteUrl.replace(/\/+$/, ''), whatsappNumber, linkedinUrl };
}

/** Always returns a base path with one leading and one trailing slash. */
export function normalizeBase(base: string | undefined): string {
  const trimmed = (base ?? '').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}
