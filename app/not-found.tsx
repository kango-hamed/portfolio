import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero" id="top" data-hud="Introuvable"><div className="frame">
      <div className="pv-hero">
        <p className="lbl">Erreur 404</p>
        <h1 className="pv-h" data-hud-name="">Cette page <em>n&apos;existe pas</em>.</h1>
        <div className="cta pv-cta"><Link className="btn p" href="/">← Retour à l&apos;accueil</Link></div>
      </div>
    </div></section>
  );
}
