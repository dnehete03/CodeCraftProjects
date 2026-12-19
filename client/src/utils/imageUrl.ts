/**
 * Resolves an image URL so relative paths (e.g., /uploads/...)
 * point to the proper backend host in development or production.
 */
export function getImageUrl(path?: string | null): string {
  if (!path) return '';

  // Already a full or blob / data URL
  if (
    path.startsWith('data:') ||
    path.startsWith('blob:') ||
    path.startsWith('http://') ||
    path.startsWith('https://')
  ) {
    return path;
  }

  // Handle local backend uploads
  const backendBase =
    import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace(/\/api(\/v\d+)?\/?$/, '')
      : 'http://localhost:5000';

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${backendBase}${cleanPath}`;
}
