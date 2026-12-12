export const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  'https://zqgoqpzmtrhgrclcsbev.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  'sb_publishable_c-DRERHMtLEAQXNKpEpWWg_Ayq9fKea';

export const SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export function getAppBaseUrl(): string {
  if (typeof window === 'undefined') return 'https://anhtuan1372006-boop.github.io/careerid-web/';
  const base = import.meta.env.BASE_URL || '/';
  return new URL(base, window.location.origin).href;
}

export function buildPublicRouteUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return new URL(clean, getAppBaseUrl()).href;
}
