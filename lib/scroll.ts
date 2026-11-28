import Lenis from 'lenis';

/**
 * Défilement façon ArtCraft :
 *  - défilement adouci (Lenis)
 *  - règle graduée fixe à droite + pourcentage en compteur
 *  - titres de section ([data-hud]) dont les lettres voyagent : liste en bas à droite → vertical le long du bord
 *    → grand titre en haut à droite → pile des sections passées
 *  - croix aux coins des cadres et apparition du contenu (.rv)
 */
export function initScroll(): () => void {
  const ac = new AbortController();
  let alive = true;
  const sig = { signal: ac.signal };
  const $ = (id: string) => document.getElementById(id)!;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lenis ---------- */
  let lenis: Lenis | null = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t: number) => { if (!alive || !lenis) return; lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  (window as any).__lenis = lenis;
  const maxY = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const goY = (y: number, now = false) => {
    y = Math.max(0, Math.min(maxY(), y));
    if (lenis) lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.2 });
    else scrollTo({ top: y, behavior: now || RM ? 'auto' : 'smooth' });
  };
  const goEl = (el: Element, now = false) =>
    goY(el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - 52, now);

  // Ancres de la même page : défilement doux. Les autres liens naviguent normalement.
  // Capture : passe avant le routeur Next pour les ancres de la page courante.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a || a.target) return;
    const u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || !u.hash) return;
    const el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    history.replaceState(history.state, '', u.hash);
    goEl(el);
  }, { capture: true, signal: ac.signal });
  // Arrivée depuis une autre page avec #ancre
  if (location.hash) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) requestAnimationFrame(() => goEl(el, true));
  }

  /* ---------- croix + apparition ---------- */
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.frame').forEach((f) => {
    if (!f.querySelector(':scope > .tick')) f.insertAdjacentHTML('afterbegin', '<span class="tick tl"></span><span class="tick tr"></span>');
    io.observe(f);
  });

  /* ---------- règle ---------- */
  const SP = 26, TOPM = 44;
  const rtrack = $('rtrack'), rmark = $('rmark'), rband = $('rband'), ruler = $('ruler');
  rtrack.style.height = 100 * SP + 'px';
  rtrack.innerHTML = Array.from({ length: 101 }, (_, k) =>
    `<div style="position:absolute;left:0;right:0;top:${k * SP}px"><span class="rt${k % 5 ? '' : ' mj'}" style="transition-delay:${k * 6}ms"></span>${k % 5 ? '' : `<span class="rl">${k}</span>`}</div>`).join('');
  $('odo').innerHTML = [0, 1, 2].map(() => `<b>${Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join('')}</b>`).join('');
  const cols = [...$('odo').children] as HTMLElement[];
  requestAnimationFrame(() => ruler.classList.add('on'));
  const mY = (p: number) => TOPM + p * (innerHeight - 2 * TOPM);
  let drag = false;
  const fromY = (y: number) => goY(Math.max(0, Math.min(1, (y - TOPM) / (innerHeight - 2 * TOPM))) * maxY());
  ruler.addEventListener('pointerdown', (e) => { drag = true; ruler.setPointerCapture(e.pointerId); fromY(e.clientY); }, sig);
  ruler.addEventListener('pointermove', (e) => { $('rhov').style.top = e.clientY + 'px'; if (drag) fromY(e.clientY); }, sig);
  ruler.addEventListener('pointerup', () => (drag = false), sig);
  ruler.addEventListener('pointercancel', () => (drag = false), sig);

  /* ---------- HUD des sections ---------- */
  const hud = $('hud');
  hud.classList.remove('ready');
  hud.querySelectorAll('.hl,.hch').forEach((n) => n.remove());
  const FS = 34, SMALL = 0.47, R = 78, TOPY = 64;
  const nameEl = document.querySelector('[data-hud-name]') as HTMLElement | null;
  type L = { el: HTMLElement; a: HTMLAnchorElement; ch: HTMLSpanElement[]; w: number[]; W: number };
  const LB: L[] = [...document.querySelectorAll<HTMLElement>('[data-hud]')].map((el) => {
    const t = el.dataset.hud!;
    const a = document.createElement('a');
    a.href = '#' + el.id; a.className = 'hl off'; a.tabIndex = -1; a.setAttribute('aria-label', 'Aller à ' + t);
    hud.append(a);
    const ch = [...t.toUpperCase()].map((c, j) => {
      const s = document.createElement('span');
      s.className = 'hch'; s.textContent = c; s.style.setProperty('--d', j * 14 + 'ms');
      hud.append(s); return s;
    });
    return { el, a, ch, w: [], W: 0 };
  });
  const measure = () => { for (const L of LB) { L.w = L.ch.map((s) => s.offsetWidth); L.W = L.w.reduce((a, b) => a + b, 0); } };
  const place = (L: L, mode: 'h' | 'v', x0: number, y0: number, sc: number, op: number, act: boolean) => {
    let c = 0;
    L.ch.forEach((s, j) => {
      const w = L.w[j]; let cx, cy, rot = 0;
      if (mode === 'v') { cx = x0; cy = y0 + (c + w / 2) * sc; rot = 90; } else { cx = x0 + (c + w / 2) * sc; cy = y0 + (FS * sc) / 2; }
      c += w;
      s.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`;
      s.style.opacity = String(op);
      s.classList.toggle('a', act);
    });
  };
  const hudUpdate = () => {
    if (innerWidth < 1100 || !LB.length || !LB.every((L) => L.el.isConnected)) return;
    const vw = innerWidth, vh = innerHeight, HDR = 118, n = LB.length;
    const st = LB.map((L) => L.el.getBoundingClientRect());
    let act = 0;
    LB.forEach((_, i) => { if (i && st[i].top <= HDR) act = i; });
    const nr = nameEl?.getBoundingClientRect();
    const heroMode = act === 0 && !!nr && nr.bottom > 70;
    LB.forEach((L, i) => {
      let link: number[] | null = null;
      if (i === 0 && heroMode && nr) place(L, 'h', nr.left, nr.top, (parseFloat(getComputedStyle(nameEl!).fontSize) / FS) * 0.5, 0, false);
      else if (i < act) { const y = TOPY + i * 19, x = vw - R - L.W * SMALL; place(L, 'h', x, y, SMALL, 1, false); link = [x, y, L.W * SMALL, 18]; }
      else if (i === act) { const y = TOPY + act * 19 + 4, x = vw - R - L.W; place(L, 'h', x, y, 1, 1, true); link = [x, y, L.W, FS]; }
      else if (i === act + 1 && st[i].top < vh - 40) {
        const sc = 0.6, below = n - 1 - i;
        const y = Math.max(TOPY + act * 19 + 60, Math.min(st[i].top, vh - 40 - below * 19 - L.W * sc - 24));
        place(L, 'v', vw - R - 12, y, sc, 1, false);
      } else { const y = vh - 30 - (n - 1 - i) * 19, x = vw - R - L.W * SMALL; place(L, 'h', x, y, SMALL, 1, false); link = [x, y, L.W * SMALL, 18]; }
      if (link) { L.a.className = 'hl'; Object.assign(L.a.style, { left: link[0] + 'px', top: link[1] + 'px', width: link[2] + 'px', height: link[3] + 'px' }); }
      else L.a.className = 'hl off';
    });
    $('fogT').style.opacity = heroMode ? '0' : '1';
    $('fogB').style.opacity = act < n - 2 ? '1' : '0';
  };

  /* ---------- boucle ---------- */
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('#nl a')];
  const isHome = !!document.getElementById('competences');
  if (!isHome) navLinks.forEach((l) => l.classList.toggle('on', l.dataset.nav === 'projets'));
  const update = () => {
    const y = lenis ? lenis.scroll : scrollY, p = Math.max(0, Math.min(1, y / maxY())), vh = innerHeight, my = mY(p);
    rmark.style.transform = `translate3d(0,${my}px,0)`;
    rtrack.style.transform = `translate3d(0,${my - p * 100 * SP}px,0)`;
    const bandH = Math.min(100 * SP, (vh / document.documentElement.scrollHeight) * 100 * SP);
    rband.style.height = bandH + 'px';
    rband.style.transform = `translate3d(0,${my - p * bandH}px,0)`;
    const pc = Math.round(p * 100);
    String(pc).padStart(3, '0').split('').forEach((d, i) => (cols[i].style.transform = `translateY(-${d}em)`));
    ruler.setAttribute('aria-valuenow', String(pc));
    hudUpdate();
    if (isHome) {
      let a = 'accueil';
      for (const s of ['projets', 'competences', 'parcours', 'maintenant']) { const el = document.getElementById(s); if (el && el.getBoundingClientRect().top <= 120) a = s; }
      navLinks.forEach((l) => l.classList.toggle('on', l.dataset.nav === a));
    }
  };
  let tk = false;
  const req = () => { if (!tk && alive) { tk = true; requestAnimationFrame(() => { tk = false; if (alive) update(); }); } };
  (window as any).__scrollUpdate = req;
  lenis?.on('scroll', req);
  addEventListener('scroll', req, { passive: true, signal: ac.signal });
  addEventListener('resize', () => { measure(); req(); }, sig);
  measure(); update();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (!alive) return;
    measure(); update(); void hud.offsetWidth; hud.classList.add('ready');
  });
  return () => {
    alive = false;
    ac.abort();
    io.disconnect();
    lenis?.destroy();
    (window as any).__lenis = null;
    hud.querySelectorAll('.hl,.hch').forEach((n) => n.remove());
    hud.classList.remove('ready');
  };
}
