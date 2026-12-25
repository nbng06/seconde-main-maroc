export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Préfixe les chemins d'assets statiques (/images/...) avec le basePath
 * lorsque le site est déployé sur un sous-chemin GitHub Pages.
 */
export function assetPath(path: string): string {
  if (!path.startsWith("/")) return path;
  if (BASE_PATH && path.startsWith(BASE_PATH)) return path;
  return `${BASE_PATH}${path}`;
}
