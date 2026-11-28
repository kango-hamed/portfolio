import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import iconesJson from '../data/icones.json' with { type: 'json' };

/* ======================================================================
 * Contenu du site — trois niveaux, tous dans content/ :
 *   content/profil.json        infos personnelles (une seule fiche)
 *   content/projets/*.md       un fichier par projet
 *   content/parcours/*.md      un fichier par formation / expérience / engagement / compétition
 *
 * Règle « visible » : un élément avec visible: false n'apparaît JAMAIS sur le site en ligne,
 * mais il apparaît (avec un bandeau « Masqué ») en développement et dans les aperçus de brouillon.
 * Validation : stricte pour ce qui est visible, souple pour un brouillon masqué (incomplet accepté).
 * ====================================================================== */

/** Dossier du contenu : content/ par défaut ; PORTFOLIO_CONTENT_DIR permet de pointer ailleurs (tests, fixtures). */
const ROOT = path.resolve(process.cwd(), process.env.PORTFOLIO_CONTENT_DIR || 'content');
/** Chemin affiché dans les messages d'erreur, relatif au projet (ex. content/projets/musia.md). */
const nomFichier = (...p: string[]) => path.relative(process.cwd(), path.join(ROOT, ...p)).split(path.sep).join('/');

/** Aperçu = npm run dev, ou un déploiement Cloudflare Pages d'une autre branche que main. */
const branche = process.env.CF_PAGES_BRANCH;
export const APERCU =
  process.env.NODE_ENV !== 'production' ||
  process.env.PORTFOLIO_APERCU === '1' ||
  (!!branche && branche !== 'main');

// Mémorisé seulement en production : en développement, les fichiers sont relus à chaque requête.
const memo = <T,>(f: () => T) => {
  let v: T | undefined;
  return () => (v !== undefined && process.env.NODE_ENV === 'production' ? v : (v = f()));
};

const lire = (dossier: string) =>
  fs.existsSync(path.join(ROOT, dossier))
    ? fs.readdirSync(path.join(ROOT, dossier)).filter((f) => f.endsWith('.md')).sort()
        .map((f) => ({ f: nomFichier(dossier, f), slug: f.replace(/\.md$/, ''), ...matter(fs.readFileSync(path.join(ROOT, dossier, f), 'utf8')) }))
    : [];

function valider<T>(schema: z.ZodType<T>, data: unknown, fichier: string): T {
  const r = schema.safeParse(data);
  if (!r.success) throw new Error(`${fichier} invalide :\n${z.prettifyError(r.error)}`);
  return r.data;
}

/* ------------------------------ Projets ------------------------------ */
const texte = z.object({ titre: z.string(), texte: z.string() });
const media = z.object({
  type: z.enum(['video', 'image']),
  legende: z.string().nullish().transform((v) => v ?? ''),
  fichier: z.string().nullish().transform((v) => v ?? ''),
  poster: z.string().nullish().transform((v) => v ?? ''),
});
const architecture = z.array(z.object({ ligne: z.string(), etapes: z.array(z.object({ nom: z.string(), role: z.string() })) }));
const opt = <T extends z.ZodTypeAny>(s: T) => s.nullish().transform((v) => v ?? undefined);

/** Brouillon : seuls le nom compte ; tout le reste a une valeur par défaut. */
const projetSouple = z.object({
  nom: z.string().min(1),
  titre: z.string().nullish(),
  ordre: z.number().nullish().transform((v) => v ?? 99),
  visible: z.boolean().default(true),
  depot: z.string().nullish().transform((v) => v ?? ''),
  icone: z.string().nullish().transform((v) => v || 'docs'),
  accent: z.enum(['bleu', 'orange']).nullish().transform((v) => v ?? 'bleu'),
  categorie: z.string().nullish().transform((v) => v ?? ''),
  statut: z.string().nullish().transform((v) => v ?? 'Brouillon'),
  filtres: z.array(z.string()).nullish().transform((v) => v ?? []),
  accroche: z.string().nullish().transform((v) => v ?? ''),
  resume: z.string().nullish().transform((v) => v ?? ''),
  lien: opt(z.string()),
  code: z.string().nullish().transform((v) => v ?? ''),
  points: z.array(z.string()).nullish().transform((v) => v ?? []),
  stack: z.array(z.string()).nullish().transform((v) => v ?? []),
  stackDetail: z.array(z.object({ groupe: z.string(), techs: z.array(z.string()) })).nullish().transform((v) => v ?? []),
  fonctionnalites: z.array(texte).nullish().transform((v) => v ?? []),
  architecture: opt(architecture),
  defis: opt(z.array(texte)),
  suite: opt(z.array(z.string())),
  medias: z.array(media).nullish().transform((v) => v ?? []),
});

/** Publié : l'essentiel doit être rempli. */
const projetStrict = projetSouple.superRefine((p, ctx) => {
  const manque = (champ: string, ok: boolean) => !ok && ctx.addIssue({ code: 'custom', path: [champ], message: 'obligatoire pour un projet visible' });
  manque('titre', !!p.titre);
  manque('categorie', !!p.categorie);
  manque('accroche', !!p.accroche);
  manque('resume', !!p.resume);
  manque('points', p.points.length > 0);
  manque('stack', p.stack.length > 0);
  manque('fonctionnalites', p.fonctionnalites.length > 0);
});

type ProjetBrut = z.output<typeof projetSouple>;
export type ProjetData = Omit<ProjetBrut, 'titre'> & { titre: string };
export type Projet = { slug: string; data: ProjetData; corps: string };

const icones = iconesJson as Record<string, string>;

const tousLesProjets = memo((): Projet[] =>
  lire('projets').map(({ f, slug, data, content }) => {
    const brut = (data as { visible?: boolean }).visible === false ? projetSouple : projetStrict;
    const d = valider(brut, data, f) as ProjetBrut;
    if (!icones[d.icone]) throw new Error(`${f} : icône inconnue « ${d.icone} » (choix : ${Object.keys(icones).join(', ')})`);
    return { slug, data: { ...d, titre: d.titre || d.nom }, corps: content.trim() };
  }).sort((a, b) => a.data.ordre - b.data.ordre),
);

/** Projets affichés : les visibles, plus les masqués en aperçu. */
export const projets = () => tousLesProjets().filter((p) => p.data.visible || APERCU);
export const projet = (slug: string) => projets().find((p) => p.slug === slug);

/* ------------------------------ Parcours ----------------------------- */
const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
export const TYPES = {
  experience: 'Expériences',
  engagement: 'Engagements',
  formation: 'Formation',
  competition: 'Compétitions',
} as const;
const parcoursSchema = z.object({
  titre: z.string().min(1),
  type: z.enum(['formation', 'experience', 'engagement', 'competition']),
  structure: z.string().nullish().transform((v) => v ?? ''),
  lieu: z.string().nullish().transform((v) => v ?? ''),
  debut: z.union([z.string(), z.number()]).transform(String).refine((v) => DATE.test(v), 'format AAAA ou AAAA-MM'),
  fin: z.union([z.string(), z.number()]).nullish().transform((v) => (v == null ? '' : String(v)))
    .refine((v) => v === '' || v === 'en cours' || DATE.test(v), 'AAAA, AAAA-MM, "en cours" ou vide'),
  projets: z.array(z.string()).nullish().transform((v) => v ?? []),
  visible: z.boolean().default(true),
});
export type Etape = z.output<typeof parcoursSchema> & { slug: string; description: string; periode: string };

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fmt = (d: string) => { const [a, m] = d.split('-'); return m ? `${MOIS[+m - 1]} ${a}` : a; };

/** « Depuis sept. 2025 », « Mars – sept. 2025 », « 2022 – 2025 », « Déc. 2026 ». */
export function periode(debut: string, fin: string) {
  if (fin === 'en cours') return maj(`depuis ${fmt(debut)}`);
  if (!fin) return maj(fmt(debut));
  const [a1, m1] = debut.split('-'), [a2] = fin.split('-');
  if (a1 === a2 && m1) return maj(`${MOIS[+m1 - 1]} – ${fmt(fin)}`);
  return maj(`${fmt(debut)} – ${fmt(fin)}`);
}
/** Tri : en cours d'abord, puis par date de fin (ou de début) la plus récente. */
const cle = (e: { debut: string; fin: string }) => (e.fin === 'en cours' ? '9999' : e.fin || e.debut).padEnd(7, '-12');

const toutLeParcours = memo((): Etape[] => {
  const slugs = new Set(tousLesProjets().map((p) => p.slug));
  return lire('parcours').map(({ f, slug, data, content }) => {
    const d = valider(parcoursSchema, data, f);
    for (const s of d.projets) if (!slugs.has(s)) throw new Error(`${f} : projet lié inconnu « ${s} »`);
    if (d.fin && d.fin !== 'en cours' && d.fin < d.debut) throw new Error(`${f} : la fin (${d.fin}) précède le début (${d.debut})`);
    return { ...d, slug, description: content.trim(), periode: periode(d.debut, d.fin) };
  }).sort((a, b) => cle(b).localeCompare(cle(a)) || b.debut.localeCompare(a.debut));
});

export const parcours = () => toutLeParcours().filter((e) => e.visible || APERCU);

/* ------------------------------- Profil ------------------------------ */
const profilSchema = z.object({
  nom: z.string(), prenom: z.string(), nomFamille: z.string(),
  role: z.string(), bio: z.string(), recherche: z.string(),
  bandeau: z.array(z.object({ avant: z.string(), valeur: z.string() })),
  contact: z.object({
    email: z.string(), github: z.string(), githubLabel: z.string(),
    linkedin: z.string(), linkedinLabel: z.string(), codingame: z.string(), codingameLabel: z.string(),
  }),
  cv: z.object({ fichier: z.string(), majLe: z.string() }),
  filtres: z.array(z.object({ id: z.string(), label: z.string() })),
  competences: z.array(z.object({ groupe: z.string(), techs: z.array(z.string()), apprentissage: z.array(z.string()).nullish().transform((v) => v ?? []) })),
  maintenant: z.array(z.object({ titre: z.string(), texte: z.string() })),
});
export type Profil = z.output<typeof profilSchema>;
export const lireProfil = memo((): Profil =>
  valider(profilSchema, JSON.parse(fs.readFileSync(path.join(ROOT, 'profil.json'), 'utf8')), nomFichier('profil.json')));

/** Schémas exposés pour les tests (correspondance avec public/admin/config.yml) et le script d'import. */
export const schemas = { projet: projetSouple, projetVisible: projetStrict, parcours: parcoursSchema, profil: profilSchema };

/* ------------------------------ Utilitaires -------------------------- */
export { icones };
export const COULEURS = { bleu: '#6f9bff', orange: '#f28c28' } as const;
export const couleur = (p: Projet) => COULEURS[p.data.accent];
export const pad = (n: number) => String(n).padStart(2, '0');

/** Chemin public d'un média : fichier dans public/media/<projet>/ ou URL complète (R2, S3…). */
export function mediaUrl(p: Projet, f: string) {
  if (!f) return '';
  if (/^https?:\/\//.test(f) || f.startsWith('/')) return f;
  return `/media/${p.slug}/${f}`;
}
/** Couverture = le premier média qui fournit une image : une image, ou le poster d'une vidéo. */
export function couverture(p: Projet) {
  for (const m of p.data.medias) {
    if (m.type === 'image' && m.fichier) return mediaUrl(p, m.fichier);
    if (m.type === 'video' && m.fichier && m.poster) return mediaUrl(p, m.poster);
  }
  return '';
}

/** Les boutons CV n'apparaissent que si le PDF existe vraiment. */
export const cvUrl = () => lireProfil().cv.fichier;
export const cvDisponible = () => fs.existsSync(path.join(process.cwd(), 'public', lireProfil().cv.fichier));
