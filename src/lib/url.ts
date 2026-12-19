/** Site içi bağlantıları taban yoluna (GitHub Pages alt dizini gibi) göre üretir. */
export function u(path = ''): string {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/';
  return base + path.replace(/^\//, '');
}
