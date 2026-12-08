/**
 * Turns a file path from /public (e.g. '/brand/logo.webp') into a URL that works wherever the site is
 * hosted — at a domain root (Vercel, custom domain) or in a sub-folder (GitHub Pages: /repo-name/).
 * Full web addresses are left alone.
 */
export const asset = (p) =>
  !p || /^(https?:|data:|blob:)/.test(p) ? p : import.meta.env.BASE_URL + String(p).replace(/^\//, '')
