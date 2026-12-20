import katex from 'katex';
import { useMemo } from 'react';

/** Metin içindeki $...$ parçalarını KaTeX ile işler. İçerik uygulamanın kendi JSON'undan gelir. */
export function renderTex(src: string): string {
  return src.split(/(\$[^$]+\$)/g).map((part) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length > 1) {
      try { return katex.renderToString(part.slice(1, -1), { throwOnError: false, output: 'html' }); } catch { return part; }
    }
    return part;
  }).join('');
}

export function Tex({ children, as = 'span', className }: { children: string; as?: 'span' | 'div' | 'p'; className?: string }) {
  const html = useMemo(() => renderTex(children ?? ''), [children]);
  const El = as as any;
  return <El className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathBlock({ tex }: { tex: string }) {
  const html = useMemo(() => { try { return katex.renderToString(tex, { displayMode: true, throwOnError: false }); } catch { return tex; } }, [tex]);
  return <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
}
