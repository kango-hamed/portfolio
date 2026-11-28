import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { lireProfil, cvDisponible, cvUrl } from '@/lib/content';
import { ScrollEffects } from '@/components/ClientEffects';

export function generateMetadata(): Metadata {
  const profil = lireProfil();
  return {
    metadataBase: new URL(process.env.SITE_URL ?? 'https://portfolio.exemple.com'),
    title: `${profil.nom} — Portfolio`,
    description: profil.bio,
    icons: { icon: '/favicon.svg' },
    openGraph: { title: `${profil.nom} — Portfolio`, description: profil.bio, type: 'website', locale: 'fr_FR' },
  };
}

const liens = [
  ['accueil', '/#top', 'Accueil'],
  ['projets', '/#projets', 'Projets'],
  ['competences', '/#competences', 'Compétences'],
  ['parcours', '/#parcours', 'Parcours'],
  ['maintenant', '/#maintenant', 'En ce moment'],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const profil = lireProfil();
  const cv = cvDisponible();
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Inter:wght@400;500;600&family=Geist+Mono:wght@500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <nav>
          <div className="in">
            <Link className="logo" href="/#top"><i>HD</i>{profil.prenom}</Link>
            <div className="nl" id="nl">
              {liens.map(([id, href, label]) => <Link key={id} href={href} data-nav={id}>{label}</Link>)}
            </div>
            {cv && <a className="nav-cv" href={cvUrl()} download>↓ <span>CV</span></a>}
            <Link className="nav-cta" href="/#contact">Me contacter</Link>
          </div>
        </nav>

        <main id="main">{children}</main>

        <footer><div className="frame"><span className="lbl">© {new Date().getFullYear()} {profil.nom}</span><span className="lbl">Abidjan · Côte d&apos;Ivoire</span></div></footer>

        <div className="ruler" id="ruler" role="scrollbar" aria-controls="main" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Position dans la page">
          <div className="rbg" /><div className="rtrack" id="rtrack" /><div className="rband" id="rband" />
          <div className="rmark" id="rmark"><i /><span className="rnum"><span className="odo" id="odo" /><span style={{ marginLeft: 2 }}>%</span></span></div>
          <div className="rhov" id="rhov" />
        </div>
        <div className="hud" id="hud" aria-hidden="true"><div className="fog t" id="fogT" /><div className="fog b" id="fogB" /></div>

        <ScrollEffects />
      </body>
    </html>
  );
}
