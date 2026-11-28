import { icones } from '@/lib/content';

/** Tuile d'icône : fond noir, tracé dans la couleur d'accent du projet (bleu ou orange). */
export default function Icon({ nom, couleur, className = '' }: { nom: string; couleur: string; className?: string }) {
  return (
    <span className={`ic ${className}`} style={{ ['--c' as string]: couleur }}>
      {/* Tracés SVG fixes, venant de data/icones.json (pas de saisie utilisateur). */}
      <svg viewBox="0 0 40 40" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icones[nom] ?? '' }} />
    </span>
  );
}
