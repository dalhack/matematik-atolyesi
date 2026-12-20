import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Tek dosyalık derleme: tüm JS, CSS ve KaTeX yazı tipleri index.html içine gömülür.
// Böylece uygulama ağ bağlantısı olmadan da açılabilir ve tek bir dosya olarak paylaşılabilir.
// KaTeX CSS'inden yalnızca woff2 yazı tiplerini tut (tüm güncel tarayıcılar destekler) → dosya boyutu küçülür.
const katexWoff2Only = {
  name: 'katex-woff2-only',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!id.includes('katex') || !id.endsWith('.css')) return null;
    return code.replace(/,\s*url\([^)]*\.woff\)\s*format\(["']woff["']\)/g, '').replace(/,\s*url\([^)]*\.ttf\)\s*format\(["']truetype["']\)/g, '');
  },
};

export default defineConfig({
  plugins: [katexWoff2Only, react(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, target: 'es2019' },
  test: { environment: 'node' },
} as any);
