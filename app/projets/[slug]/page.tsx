import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import Icon from '@/components/Icon';
import Section from '@/components/Section';
import { GalleryEffects } from '@/components/ClientEffects';
import { projets, projet, couleur, pad, mediaUrl } from '@/lib/content';
import { Masque } from '@/components/Masque';

export const dynamicParams = false;
export function generateStaticParams() {
  return projets().map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = projet((await params).slug);
  return p ? { title: `${p.data.nom} — Hamed Diakité`, description: p.data.resume } : {};
}

/** « Un guide qui *écoute* » → le mot entre étoiles en couleur (sans HTML injecté). */
function Accroche({ s }: { s: string }) {
  return <>{s.split(/\*(.+?)\*/g).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}</>;
}

const PLAY = <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>;
const IMG = <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 8" /></svg>;

export default async function PageProjet({ params }: Params) {
  const p = projet((await params).slug);
  if (!p) notFound();
  const all = projets();
  const i = all.indexOf(p);
  const prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
  const d = p.data, c = couleur(p);
  // Seuls les médias qui ont un fichier sont affichés ; sans aucun fichier, la section Démonstration n'existe pas.
  const medias = d.medias.filter((m) => m.fichier).map((m) => ({ ...m, src: mediaUrl(p, m.fichier), poster: mediaUrl(p, m.poster) }));
  const nbV = medias.filter((m) => m.type === 'video').length, nbI = medias.length - nbV;
  let k = 1;
  const n = () => pad(k++);
  const corps = p.corps && p.corps !== d.resume ? p.corps.split(/\n{2,}/) : [];

  return (
    <>
      <section className="hero pv" id="top" data-hud={d.nom} style={{ ['--c' as string]: c }}><div className="frame">
        <div className="sh"><span className="lbl"><Link href="/#projets" className="crumb">Projets</Link> / {pad(i + 1)} / {d.nom}</span><span className="lbl">{[d.categorie, d.statut].filter(Boolean).join(' · ')}</span></div>
        <div className="pv-hero">
          <div className="pv-ic rv"><Icon nom={d.icone} couleur={c} /></div>
          <div className="pv-name rv d1" data-hud-name=""><span className="num">{pad(i + 1)}</span>{d.nom}{!d.visible && <Masque />}</div>
          <h1 className="pv-h rv d1"><Accroche s={d.accroche || d.titre} /></h1>
          {d.resume && <p className="pv-sum rv d2">{d.resume}</p>}
          <div className="cta pv-cta rv d2">
            {d.lien && <a className="btn p" href={d.lien}>↗ Voir en ligne</a>}
            {d.code && <a className={`btn${d.lien ? '' : ' p'}`} href={d.code}>Code source</a>}
            <Link className="btn" href="/#projets">← Tous les projets</Link>
          </div>
          {d.stack.length > 0 && <p className="lbl pv-meta rv d2">{d.stack.join(' · ')}</p>}
          {corps.length > 0 && <div className="about rv d2">{corps.map((t, j) => <p key={j}>{t}</p>)}</div>}
        </div>
      </div></section>

      {medias.length > 0 && (
        <Section id="demo" num={n()} titre="Démonstration" hud="Démo" droite={`${nbV} vidéo(s) · ${nbI} image(s)`}>
          <div className="gal rv" id="gal" tabIndex={0} style={{ ['--c' as string]: c }} data-projet={p.slug} aria-label="Galerie de démonstration, flèches gauche et droite pour naviguer">
            <figure className="win stage"><div className="win-bar"><i /><i /><i /><span id="gtitle" /><span className="gcount" id="gcount" /></div><div className="view" id="gview" /></figure>
            <div className="gnav"><button type="button" className="btn gb" id="gprev" aria-label="Média précédent">←</button><p className="gcap" id="gcap" /><button type="button" className="btn gb" id="gnext" aria-label="Média suivant">→</button></div>
            <div className="thumbs" id="gthumbs">
              {medias.map((m, j) => {
                const t = m.type === 'image' ? m.src : m.poster;
                return (
                  <button key={j} type="button" className="th" data-j={j} data-type={m.type} data-src={m.src} data-poster={m.poster} data-cap={m.legende} aria-label={m.legende}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {t && <img src={t} alt="" loading="lazy" />}
                    <span className="thk">{m.type === 'video' ? PLAY : IMG}</span>
                    <span className="thn">{pad(j + 1)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Section>
      )}

      {d.architecture && (
        <Section id="architecture" num={n()} titre="Architecture" droite="Comment ça marche">
          <figure className="win rv"><div className="win-bar"><i /><i /><i /><span>{p.slug}/architecture</span></div>
            {d.architecture.map((r) => (
              <div className="frow" key={r.ligne}><span className="lbl">{r.ligne}</span>
                <div className="fsteps">{r.etapes.map((e, j) => (
                  <Fragment key={e.nom}>{j > 0 && <span className="farr">→</span>}<div className="fstep"><b>{e.nom}</b><small>{e.role}</small></div></Fragment>
                ))}</div>
              </div>
            ))}
          </figure>
          <figcaption className="lbl cap">Schéma simplifié</figcaption>
        </Section>
      )}

      {d.fonctionnalites.length > 0 && (
        <Section id="points-forts" num={n()} titre="Points forts" droite={`${d.fonctionnalites.length} fonctionnalités`}>
        <h2 className="big rv">Ce qu&apos;il <em>fait</em>.</h2>
        <div className="pr rv d1">{d.fonctionnalites.map((f, j) => <div key={f.titre}><span className="lbl" style={{ color: c }}>{pad(j + 1)}</span><h3>{f.titre}</h3><p>{f.texte}</p></div>)}</div>
      </Section>
      )}

      {d.stackDetail.length > 0 && (
        <Section id="stack" num={n()} titre="Stack" droite="Technologies utilisées">
        <h2 className="big rv">Avec <em>quoi</em>.</h2>
        <div className="sk rv d1">{d.stackDetail.map((g) => <div key={g.groupe}><h3>{g.groupe}</h3><div className="tags">{g.techs.map((s) => <span key={s}>{s}</span>)}</div></div>)}</div>
      </Section>
      )}

      {d.defis && (
        <Section id="defis" num={n()} titre="Défis" droite="Problèmes rencontrés">
          <h2 className="big rv">Ce qui a <em>résisté</em>.</h2>
          <ol className="tl rv d1">{d.defis.map((f, j) => <li key={f.titre}><time>Défi {pad(j + 1)}</time><div><b>{f.titre}</b><span>{f.texte}</span></div></li>)}</ol>
        </Section>
      )}

      {d.suite && (
        <Section id="suite" num={n()} titre="La suite" droite="Prochaines étapes">
          <h2 className="big rv">Et <em>après</em>.</h2>
          <ul className="nx rv d1">{d.suite.map((s) => <li key={s}>{s}</li>)}</ul>
        </Section>
      )}

      <Section id="autres" num={n()} titre="Autres projets" droite="La famille">
        <div className="pn rv">
          <Link href={`/projets/${prev.slug}/`}><span className="lbl">← Précédent</span><span className="pnn"><Icon nom={prev.data.icone} couleur={couleur(prev)} /><b>{prev.data.nom}</b></span></Link>
          <Link href={`/projets/${next.slug}/`} className="r"><span className="lbl">Suivant →</span><span className="pnn"><Icon nom={next.data.icone} couleur={couleur(next)} /><b>{next.data.nom}</b></span></Link>
        </div>
        <div className="tiles rv d1" style={{ margin: '40px 0 0' }}>
          {all.filter((y) => y !== p).map((y) => <Link key={y.slug} className="tile" href={`/projets/${y.slug}/`}><Icon nom={y.data.icone} couleur={couleur(y)} /><span>{y.data.nom}</span></Link>)}
        </div>
      </Section>

      <div className="lb" id="lb" hidden role="dialog" aria-label="Image agrandie"><button type="button" className="btn lbx" id="lbx" aria-label="Fermer">✕</button>{/* eslint-disable-next-line @next/next/no-img-element */}<img id="lbimg" alt="" /></div>
      <GalleryEffects />
    </>
  );
}
