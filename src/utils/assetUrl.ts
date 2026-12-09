/**
 * Resolve public static asset URLs cleanly across both local dev (`/`),
 * relative static builds (`./`), and GitHub Pages subpaths (`/christmas-storybook/`).
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}
