/** Galerie de démonstration : lecteur principal (vidéo ou image), miniatures, flèches clavier, agrandissement. */
export function initGallery(): () => void {
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const g = document.getElementById('gal');
  if (!g) return () => {};
  const $ = (id: string) => document.getElementById(id)!;
  const thumbs = [...g.querySelectorAll<HTMLButtonElement>('.th')];
  const n = thumbs.length;
  const projet = g.dataset.projet!;
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  const IMG = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>';
  const pad = (i: number) => String(i).padStart(2, '0');
  const view = $('gview');
  let j = 0;

  // Construit les éléments avec le DOM (pas d'innerHTML sur les légendes ni les chemins).
  const show = (k: number) => {
    j = (k + n) % n;
    const t = thumbs[j].dataset;
    const video = t.type === 'video';
    $('gtitle').textContent = `${projet}/demo-${pad(j + 1)}.${video ? 'mp4' : 'jpg'}`;
    $('gcount').textContent = `${j + 1} / ${n}`;
    $('gcap').textContent = t.cap || '';
    view.replaceChildren();
    if (t.src) {
      if (video) {
        const v = document.createElement('video');
        v.src = t.src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
        if (t.poster) v.poster = t.poster;
        view.append(v);
      } else {
        const im = document.createElement('img');
        im.src = t.src; im.alt = t.cap || ''; im.className = 'zoom';
        view.append(im);
      }
    } else {
      const ph = document.createElement('div');
      ph.className = 'ph';
      ph.innerHTML = `<span class="phk">${video ? PLAY : IMG}</span><b>${video ? 'Vidéo à venir' : 'Image à venir'}</b><span class="lbl"></span>`;
      ph.querySelector('.lbl')!.textContent = t.cap || '';
      view.append(ph);
    }
    thumbs.forEach((b, i) => {
      b.setAttribute('aria-current', String(i === j));
      if (i === j) b.parentElement!.scrollTo({ left: b.offsetLeft - b.parentElement!.offsetLeft - 20, behavior: 'smooth' });
    });
  };
  $('gprev').addEventListener('click', () => show(j - 1), sig);
  $('gnext').addEventListener('click', () => show(j + 1), sig);
  thumbs.forEach((b, i) => b.addEventListener('click', () => show(i), sig));
  g.addEventListener('keydown', (e) => {
    if ((e.target as Element).tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(j - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(j + 1); }
  }, sig);

  /* agrandissement */
  const lb = $('lb');
  const lenis = () => (window as any).__lenis;
  const close = () => { lb.hidden = true; lenis()?.start(); };
  view.addEventListener('click', (e) => {
    const im = (e.target as Element).closest('img.zoom') as HTMLImageElement | null;
    if (!im) return;
    const big = $('lbimg') as HTMLImageElement;
    big.src = im.src; big.alt = im.alt;
    lb.hidden = false; lenis()?.stop(); $('lbx').focus();
  }, sig);
  $('lbx').addEventListener('click', close, sig);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); }, sig);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) close(); }, sig);

  show(0);
  return () => { ac.abort(); lenis()?.start(); };
}
