/**
 * Builds an API request URL that works both on same-origin full-stack hosts
 * (Render, Railway, Cloud Run, Hostinger VPS, Namecheap VPS) and split static
 * frontend hosts (Netlify, Vercel, Cloudflare Pages, Firebase Hosting, Namecheap
 * shared hosting) when VITE_API_BASE_URL is configured.
 */
const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!rawBase) return normalizedPath;
  try {
    const base = new URL(rawBase);
    if (base.protocol === 'https:' || base.protocol === 'http:') {
      return `${rawBase}${normalizedPath}`;
    }
  } catch {
    // Fall back to same-origin relative path if base URL is invalid
  }
  return normalizedPath;
}
