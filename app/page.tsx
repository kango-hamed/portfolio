import Link from 'next/link';
import Icon from '@/components/Icon';
import Section from '@/components/Section';
import { Filters } from '@/components/ClientEffects';
import { projets, parcours, lireProfil, TYPES, couleur, couverture, pad, cvDisponible, cvUrl } from '@/lib/content';
import { Masque } from '@/components/Masque';

const CHIFFRES = ['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze', 'Treize', 'Quatorze', 'Quinze'];
const accent = (c: string) => ({ ['--c' as string]: c });

export default function Accueil() {
  const ps = projets();
  const profil = lireProfil();
  const cv = cvDisponible();
  const cvLien = cvUrl();
  const etapes = parcours();
  const groupes = (Object.keys(TYPES) as (keyof typeof TYPES)[]).map((t) => [t, etapes.filter((e) => e.type === t)] as const).filter(([, l]) => l.length > 0);
  const noms = new Map(ps.map((p) => [p.slug, p.data.nom]));
  const titreProjets = ps.length <= 15 ? `${CHIFFRES[ps.length - 1]} projets.` : `${ps.length} projets.`;
  return (
    <>
      <section className="hero" id="top" data-hud={profil.nom}><div className="frame">
        <div className="hgrid">
          <div>
            <div className="hello rv">Bonjour, je suis</div>
            <h1 className="name rv d1" data-hud-name="">{profil.prenom}<span>{profil.nomFamille}</span></h1>
            <div className="role rv d1">{profil.role}</div>
            <p className="bio rv d2">{profil.bio}</p>
            <div className="cta rv d2">
              <Link className="btn p" href="#projets">↓ Voir mes projets</Link>
              {cv ? <a className="btn cvb" href={cvLien} download>Télécharger mon CV</a> : <Link className="btn" href="#contact">Recherche de stage</Link>}
            </div>
            <div className="socials rv d2">
              <a href={profil.contact.github} aria-label="GitHub">GH</a>
              <a href={profil.contact.linkedin} aria-label="LinkedIn">in</a>
              <Link href="#contact" aria-label="E-mail">@</Link>
            </div>
          </div>
          <div className="portrait rv d1" aria-label={`Photo de ${profil.prenom}`}>
            <svg viewBox="0 0 460 515">
              <defs>
                <radialGradient id="glow" cx=".5" cy=".45" r=".5"><stop offset="0" stopColor="#f28c28" stopOpacity=".3" /><stop offset="1" stopColor="#f28c28" stopOpacity="0" /></radialGradient>
                <linearGradient id="sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a30" /><stop offset="1" stopColor="#17171b" /></linearGradient>
              </defs>
              <circle cx="230" cy="250" r="230" fill="url(#glow)" />
              <circle className="orbit" cx="230" cy="250" r="214" stroke="#6f9bff" strokeDasharray="180 1165" />
              <circle className="orbit" cx="230" cy="250" r="196" stroke="#f28c28" strokeDasharray="120 1112" style={{ animationDuration: '28s', animationDirection: 'reverse' }} />
              <circle className="orbit" cx="230" cy="250" r="178" stroke="#ffffff" strokeOpacity=".5" strokeDasharray="70 1050" style={{ animationDuration: '52s' }} />
              <circle cx="230" cy="250" r="160" fill="#16161a" stroke="#ffffff1f" />
              {/* Quand tu as ta photo détourée (public/photo.png), remplace les 3 éléments suivants par :
                  <image href="/photo.png" x="70" y="60" width="320" height="455" preserveAspectRatio="xMidYMax meet" /> */}
              <path d="M230 150a62 62 0 1 1 0 124a62 62 0 1 1 0-124z" fill="url(#sil)" />
              <path d="M100 515c4-110 60-178 130-178s126 68 130 178z" fill="url(#sil)" />
              <text x="230" y="470" textAnchor="middle" fill="#9b9b98" fontFamily="Geist Mono,monospace" fontSize="13" letterSpacing="1.6">TA PHOTO ICI</text>
            </svg>
          </div>
          <div className="cards rv d2">
            {ps.slice(0, 3).map((p) => (
              <Link key={p.slug} className="fc" href={`/projets/${p.slug}/`}><Icon nom={p.data.icone} couleur={couleur(p)} /><span><b>{p.data.nom}</b><small>{p.data.categorie}</small></span></Link>
            ))}
          </div>
        </div>
        <div className="strip">{profil.bandeau.map(({ avant: a, valeur: b }) => { const n = (t: string) => t.replace('{projets}', String(ps.length)); return <span key={a + b}>{n(a)} <b>{n(b)}</b></span>; })}</div>
      </div></section>

      <Section id="projets" num="01" titre="Projets" droite="Web · Mobile · IoT · Data · DevOps">
        <h2 className="big rv">{titreProjets}<br />Un réflexe : <em>livrer</em>.</h2>
        <p className="lead rv d1">Des produits pensés pour le contexte ivoirien : paiement Mobile Money, usage hors ligne, matériel accessible. Clique sur une icône pour ouvrir sa page.</p>
        <div className="tiles rv d2">
          {ps.map((p) => <Link key={p.slug} className="tile" href={`/projets/${p.slug}/`}><Icon nom={p.data.icone} couleur={couleur(p)} /><span>{p.data.nom}</span></Link>)}
        </div>
        <Filters filtres={profil.filtres} />
        <div className="lineup" id="lineup">
          {ps.map((p, i) => {
            const c = couverture(p);
            const href = `/projets/${p.slug}/`;
            return (
              <article key={p.slug} className="pj" data-cats={p.data.filtres.join(' ')} style={accent(couleur(p))}>
                {/* Couverture uniquement si le projet a une image (ou un poster de vidéo) ; sinon la carte reste textuelle. */}
                {c && <Link className="cov" href={href} tabIndex={-1}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c} alt="" loading="lazy" /></Link>}
                <div className="pjh"><span className="num">{pad(i + 1)}</span><span className="st">{[p.data.categorie, p.data.statut].filter(Boolean).join(' · ')}</span></div>
                <div className="t"><Icon nom={p.data.icone} couleur={couleur(p)} /><h3>{p.data.titre}{!p.data.visible && <Masque />}</h3></div>
                {p.data.resume && <p>{p.data.resume}</p>}
                {p.data.points.length > 0 && <ul>{p.data.points.map((d) => <li key={d}>{d}</li>)}</ul>}
                {p.data.stack.length > 0 && <div className="tags">{p.data.stack.map((s) => <span key={s}>{s}</span>)}</div>}
                <Link className="go more" href={href}>Voir le projet →</Link>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="competences" num="02" titre="Compétences" droite="Pointillés : en apprentissage">
        <h2 className="big rv">Du capteur<br />au <em>cloud</em>.</h2>
        <div className="sk rv d1">
          {profil.competences.map((g, i) => (
            <div key={g.groupe}><span className="lbl">{pad(i + 1)}</span><h3>{g.groupe}</h3>
              <div className="tags">{g.techs.map((s) => <span key={s}>{s}</span>)}{g.apprentissage.map((s) => <span key={s} className="l">{s}</span>)}</div></div>
          ))}
        </div>
      </Section>

      <Section id="parcours" num="03" titre="Parcours" droite="Formation · Expérience · Compétitions">
        <h2 className="big rv">Le parcours.</h2>
        {groupes.map(([type, liste]) => (
          <div key={type} className="tlg rv d1">
            <h3 className="lbl tlh">{TYPES[type]}</h3>
            <ol className="tl">{liste.map((e) => (
              <li key={e.slug}><time>{e.periode}</time><div>
                <b>{e.titre}{!e.visible && <Masque />}</b>
                {(e.structure || e.lieu) && <em className="tls">{[e.structure, e.lieu].filter(Boolean).join(' · ')}</em>}
                {e.description && <span>{e.description}</span>}
                {e.projets.length > 0 && <span className="tlp">{e.projets.map((s) => noms.has(s) && <Link key={s} href={`/projets/${s}/`}>{noms.get(s)} →</Link>)}</span>}
              </div></li>
            ))}</ol>
          </div>
        ))}
      </Section>

      <Section id="maintenant" num="04" titre="En ce moment" droite="Cap sur le DevOps">
        <h2 className="big rv">Appris <em>à la main</em>.</h2>
        <p className="lead rv d1">Je me spécialise en DevOps et administration système, avec des projets concrets plutôt que des tutoriels.</p>
        <div className="pr rv d2">{profil.maintenant.map((m, i) => <div key={m.titre}><span className="lbl" style={{ color: 'var(--acc)' }}>{pad(i + 1)}</span><h3>{m.titre}</h3><p>{m.texte}</p></div>)}</div>
      </Section>

      <Section id="contact" num="05" titre="Contact" droite="Abidjan ou à distance" className="contact">
        <h2 className="big rv">Travaillons<br />ensemble.</h2>
        <p className="lead rv d1">Je cherche un stage en DevOps, cloud, administration système ou développement full-stack.</p>
        <a className="btn p rv d1" href={`mailto:${profil.contact.email}`}>{profil.contact.email}</a>
        {cv && (
          <div className="cvcard rv d2">
            <div><b>Mon CV</b><span className="lbl">PDF · mis à jour {profil.cv.majLe}</span></div>
            <div className="cta"><a className="btn" href={cvLien} target="_blank" rel="noopener">Ouvrir</a><a className="btn cvb" href={cvLien} download>↓ Télécharger</a></div>
          </div>
        )}
        <div className="cl rv d2">
          <div><span className="lbl">E-mail</span><strong>{profil.contact.email}</strong></div>
          <a href={profil.contact.github}><span className="lbl">GitHub</span><strong>{profil.contact.githubLabel}</strong></a>
          <a href={profil.contact.linkedin}><span className="lbl">LinkedIn</span><strong>{profil.contact.linkedinLabel}</strong></a>
          <a href={profil.contact.codingame}><span className="lbl">CodinGame</span><strong>{profil.contact.codingameLabel}</strong></a>
        </div>
      </Section>
    </>
  );
}
