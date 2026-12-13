// Ảnh minh họa tĩnh cắt trực tiếp từ bộ ảnh mẫu (scripts/crop-ref-thumbs.py).
const files = import.meta.glob<string>('./*.{webp,png,jpg}', {
  eager: true,
  import: 'default',
});

export const REF_IMG: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace(/^\.\/|\.(webp|png|jpg)$/g, ''), url]),
);

export function refImg(name: string): string | undefined {
  return REF_IMG[name];
}
