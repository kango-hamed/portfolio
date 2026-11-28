'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initScroll } from '@/lib/scroll';
import { initGallery } from '@/lib/gallery';

/** Relance les effets (défilement ArtCraft, galerie) à chaque changement de page, et les nettoie avant. */
export function ScrollEffects() {
  const pathname = usePathname();
  useEffect(() => initScroll(), [pathname]);
  return null;
}

export function GalleryEffects() {
  const pathname = usePathname();
  useEffect(() => initGallery(), [pathname]);
  return null;
}

/** Filtres des projets (accueil). */
export function Filters({ filtres }: { filtres: { id: string; label: string }[] }) {
  useEffect(() => {
    const fl = document.getElementById('filters')!;
    const onClick = (e: Event) => {
      const b = (e.target as Element).closest('button');
      if (!b) return;
      const f = b.dataset.f!;
      fl.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelectorAll<HTMLElement>('#lineup .pj').forEach((c) => {
        c.hidden = f !== 'all' && !c.dataset.cats!.split(' ').includes(f);
      });
      (window as any).__lenis?.resize();
      (window as any).__scrollUpdate?.();
    };
    fl.addEventListener('click', onClick);
    return () => fl.removeEventListener('click', onClick);
  }, []);
  return (
    <div className="filters" id="filters">
      {filtres.map((f, i) => (
        <button key={f.id} type="button" data-f={f.id} aria-pressed={i === 0 ? 'true' : 'false'}>{f.label}</button>
      ))}
    </div>
  );
}
