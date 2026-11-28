import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

/* ======================================================================
 * Import d'un dépôt GitHub en brouillon de projet (content/projets/<slug>.md, visible: false).
 * Utilisé par scripts/importer-depot.ts (en local ou dans le workflow « Importer ce dépôt »).
 *
 *  1. refuse un dépôt déjà importé (champ depot d'une fiche existante)
 *  2. lit le dépôt via l'API GitHub : infos, langages, README
 *  3. pré-remplit la fiche sans IA (nom, résumé, liens, stack, filtres, corps)
 *  4. demande à Groq une accroche, des points, des points forts, une catégorie, à partir du README seul
 *  5. garde-fou : retire ce que l'IA aurait inventé (technos ou chiffres absents des sources)
 *  6. écrit la fiche et la valide avec le schéma de lib/content.ts
 * Toutes les entrées réseau passent par `fetch` injectable : les tests n'appellent rien.
 * ====================================================================== */

type Fetch = typeof fetch;
export type Depot = {
  repo: string; nom: string; description: string; homepage: string; topics: string[];
  prive: boolean; url: string; langages: string[]; readme: string;
};
export class ErreurImport extends Error {
  code: number;
  constructor(message: string, code = 1) { super(message); this.code = code; }
}

/* ---------------------------- Lecture GitHub ---------------------------- */
export async function lireDepot(repo: string, opts: { token?: string; fetch?: Fetch } = {}): Promise<Depot> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new ErreurImport(`« ${repo} » n'est pas au format owner/repo`);
  const f = opts.fetch ?? fetch;
  const api = async (chemin: string, optionnel = false) => {
    const r = await f(`https://api.github.com/repos/${repo}${chemin}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'portfolio-import',
        ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      },
    });
    if (r.status === 404 && optionnel) return null;
    if (r.status === 404) throw new ErreurImport(`Dépôt ${repo} introuvable (nom erroné, ou jeton sans accès à ce dépôt privé)`);
    if (!r.ok) throw new ErreurImport(`API GitHub ${chemin || '/'} : HTTP ${r.status}`);
    return r.json();
  };
  const info = await api('');
  const langages = (await api('/languages')) as Record<string, number>;
  const readme = (await api('/readme', true)) as { content?: string; encoding?: string } | null;
  const texte = readme?.content ? Buffer.from(readme.content, (readme.encoding as BufferEncoding) || 'base64').toString('utf8') : '';
  return {
    repo: info.full_name ?? repo,
    nom: info.name ?? repo.split('/')[1],
    description: info.description ?? '',
    homepage: info.homepage ?? '',
    topics: info.topics ?? [],
    prive: !!info.private,
    url: info.html_url ?? `https://github.com/${repo}`,
    langages: Object.entries(langages ?? {}).sort((a, b) => b[1] - a[1]).map(([l]) => l),
    readme: texte.slice(0, 30_000),
  };
}

/* ---------------------------- Pré-remplissage --------------------------- */
export const slugifier = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

/** « aeemci-plateform » → « Aeemci Plateform ». */
export const nomLisible = (s: string) => s.replace(/[-_.]+/g, ' ').trim().replace(/\b\p{L}/gu, (c) => c.toUpperCase());

/** Topic GitHub → libellé affiché dans la stack. */
export const TOPICS: Record<string, string> = {
  docker: 'Docker', 'docker-compose': 'Docker Compose', kubernetes: 'Kubernetes', k8s: 'Kubernetes', terraform: 'Terraform',
  ansible: 'Ansible', aws: 'AWS', 'github-actions': 'GitHub Actions', nginx: 'Nginx', cloudflare: 'Cloudflare', linux: 'Linux',
  nextjs: 'Next.js', react: 'React', 'react-native': 'React Native', expo: 'Expo', vue: 'Vue', angular: 'Angular', svelte: 'Svelte',
  tailwindcss: 'Tailwind CSS', nodejs: 'Node.js', express: 'Express', fastapi: 'FastAPI', django: 'Django', flask: 'Flask',
  laravel: 'Laravel', spring: 'Spring', postgresql: 'PostgreSQL', postgres: 'PostgreSQL', mysql: 'MySQL', mongodb: 'MongoDB',
  redis: 'Redis', supabase: 'Supabase', firebase: 'Firebase', prisma: 'Prisma', graphql: 'GraphQL', 'socket-io': 'Socket.IO',
  hadoop: 'Hadoop', spark: 'Spark', kafka: 'Kafka', airflow: 'Airflow', 'power-bi': 'Power BI', powerbi: 'Power BI',
  arduino: 'Arduino', esp32: 'ESP32', 'raspberry-pi': 'Raspberry Pi', ros2: 'ROS 2', ros: 'ROS', flutter: 'Flutter',
  groq: 'Groq', openai: 'OpenAI', langchain: 'LangChain', 'telegram-bot': 'Telegram', mcp: 'MCP',
};
/** Topic GitHub → identifiant de filtre (content/profil.json > filtres). */
const FILTRES: [RegExp, string][] = [
  [/^(devops|docker.*|ci|cd|ci-cd|cicd|aws|cloud|kubernetes|k8s|terraform|ansible|github-actions|nginx|cloudflare)$/, 'devops'],
  [/^(iot|arduino|esp32|esp8266|raspberry-pi|mqtt|rfid)$/, 'iot'],
  [/^(robot|robotics|robotique|ros|ros2)$/, 'robot'],
  [/^(backend|api|rest-api|fastapi|express|nodejs|django|flask|laravel|spring|graphql)$/, 'backend'],
  [/^(web|frontend|nextjs|react|vue|angular|svelte|tailwindcss|website|pwa)$/, 'web'],
  [/^(mobile|android|ios|react-native|flutter|expo)$/, 'mobile'],
  [/^(data|big-data|bigdata|hadoop|spark|kafka|etl|data-engineering|data-warehouse|power-bi|powerbi|airflow)$/, 'data'],
  [/^(ai|ia|llm|machine-learning|ml|deep-learning|openai|groq|chatbot|nlp|langchain|mcp|yolo)$/, 'ia'],
];
export const filtresDepuisTopics = (topics: string[]) =>
  [...new Set(topics.flatMap((t) => FILTRES.filter(([re]) => re.test(t)).map(([, id]) => id)))];

/** README sans badges, images, HTML ni titre principal. */
export function nettoyerReadme(md: string) {
  return md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, '') // badge cliquable
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // image
    .replace(/<[^>]+>/g, '')
    .replace(/^#\s+.*$/m, '') // premier titre (= nom du dépôt)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
export const premierParagraphe = (md: string) =>
  nettoyerReadme(md).split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|[-*|>]|```|\d+\.)/.test(p))?.replace(/\s+/g, ' ') ?? '';

/** Début du README pour le corps de la fiche : paragraphes entiers, ~1 500 caractères. */
function extrait(md: string, max = 1500) {
  let out = '';
  for (const p of nettoyerReadme(md).split(/\n\s*\n/)) {
    if (out && out.length + p.length > max) break;
    out += (out ? '\n\n' : '') + p.trim();
  }
  return out;
}

export function preRemplir(d: Depot) {
  const nom = nomLisible(d.nom);
  const stackTopics = d.topics.map((t) => TOPICS[t]).filter(Boolean);
  return {
    nom,
    titre: nom,
    visible: false,
    depot: d.repo,
    ordre: 99,
    icone: 'docs',
    accent: 'bleu' as const,
    categorie: '',
    statut: 'Brouillon importé',
    filtres: filtresDepuisTopics(d.topics),
    accroche: '',
    resume: d.description || premierParagraphe(d.readme),
    lien: d.homepage || '',
    code: d.prive ? '' : d.url,
    points: [] as string[],
    stack: [...new Set([...d.langages, ...stackTopics])].slice(0, 6),
    fonctionnalites: [] as { titre: string; texte: string }[],
  };
}

/* --------------------------------- IA ---------------------------------- */
const propositionSchema = z.object({
  accroche: z.string().catch(''),
  points: z.array(z.string()).catch([]),
  fonctionnalites: z.array(z.object({ titre: z.string(), texte: z.string() })).catch([]),
  categorie: z.string().catch(''),
  stack: z.array(z.string()).catch([]),
});
export type Proposition = z.output<typeof propositionSchema>;

const CONSIGNE = `Tu rédiges en français la fiche d'un projet pour le portfolio d'un étudiant en DevOps / cloud.
Règle absolue : n'utilise QUE des informations présentes dans le README fourni. N'invente aucun chiffre, aucun outil, aucun résultat.
Si une information manque, laisse le champ vide ou la liste vide.
Réponds uniquement par un objet JSON avec ces clés :
- "accroche" : une phrase de 70 caractères au plus, avec exactement un mot important entouré d'étoiles, ex. "Un guide de musée qui *écoute* et répond."
- "points" : 3 phrases courtes (70 caractères au plus chacune) qui résument ce que fait le projet techniquement
- "fonctionnalites" : 2 à 4 objets { "titre": 2 à 4 mots, "texte": une ou deux phrases }
- "categorie" : un ou deux mots (ex. "DevOps", "Web", "Data", "IoT", "Robotique", "IA")
- "stack" : technologies citées dans le README (noms exacts)
Typographie française : espace avant : ; ? !, guillemets « ».`;

export async function proposerIA(d: Depot, opts: { apiKey: string; model?: string; fetch?: Fetch }): Promise<Proposition> {
  const f = opts.fetch ?? fetch;
  const r = await f('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${opts.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: opts.model || 'openai/gpt-oss-120b',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: CONSIGNE },
        { role: 'user', content: `Dépôt : ${d.repo}\nDescription : ${d.description || '(aucune)'}\n\nREADME :\n${nettoyerReadme(d.readme) || '(vide)'}` },
      ],
    }),
  });
  if (!r.ok) throw new Error(`Groq : HTTP ${r.status}`);
  const data = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  const contenu = data.choices?.[0]?.message?.content;
  if (!contenu) throw new Error('Groq : réponse vide');
  let json: unknown;
  try { json = JSON.parse(contenu); } catch { throw new Error('Groq : réponse qui n’est pas du JSON'); }
  if (!json || typeof json !== 'object') throw new Error('Groq : réponse JSON inattendue');
  return propositionSchema.parse(json);
}

/** Garde-fou anti-invention : ne garde que ce que les sources (README, description, langages, topics) justifient. */
export function gardeFou(p: Proposition, d: Depot): Proposition {
  const source = [d.readme, d.description, ...d.langages, ...d.topics, ...d.topics.map((t) => TOPICS[t] ?? '')].join('\n').toLowerCase();
  const nombres = new Set(source.match(/\d+(?:[.,]\d+)?/g) ?? []);
  const chiffresOk = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).every((n) => nombres.has(n));
  const court = (s: string, max: number) => s.trim().length > 0 && s.trim().length <= max;
  return {
    accroche: court(p.accroche, 90) && chiffresOk(p.accroche) ? p.accroche.trim() : '',
    points: p.points.filter((s) => court(s, 90) && chiffresOk(s)).slice(0, 3).map((s) => s.trim()),
    fonctionnalites: p.fonctionnalites
      .filter((x) => x.titre.trim() && x.texte.trim() && chiffresOk(x.titre + ' ' + x.texte)).slice(0, 4),
    categorie: p.categorie.trim().slice(0, 40),
    stack: p.stack.map((s) => s.trim()).filter((s) => s && source.includes(s.toLowerCase())),
  };
}

/* ------------------------------- Écriture ------------------------------ */
const lireProjets = (dir: string) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => ({ f, data: matter(fs.readFileSync(path.join(dir, f), 'utf8')).data })) : [];

export function dejaImporte(repo: string, dir: string) {
  return lireProjets(dir).find((p) => String(p.data.depot ?? '').toLowerCase() === repo.toLowerCase())?.f;
}

export function slugLibre(base: string, dir: string) {
  const s = slugifier(base) || 'projet';
  let slug = s;
  for (let i = 2; fs.existsSync(path.join(dir, `${slug}.md`)); i++) slug = `${s}-${i}`;
  return slug;
}

export type Options = {
  repo: string; sec?: boolean; contentDir?: string; fetch?: Fetch;
  token?: string; groqKey?: string; groqModel?: string;
  valider?: (data: unknown, fichier: string) => void;
};

export async function importer(o: Options) {
  const dir = path.join(path.resolve(o.contentDir ?? 'content'), 'projets');
  const existant = dejaImporte(o.repo, dir);
  if (existant) throw new ErreurImport(`${o.repo} est déjà importé : content/projets/${existant}`, 2);

  const d = await lireDepot(o.repo, { token: o.token, fetch: o.fetch });
  const again = dejaImporte(d.repo, dir); // nom canonique renvoyé par GitHub (casse, renommage)
  if (again) throw new ErreurImport(`${d.repo} est déjà importé : content/projets/${again}`, 2);

  const fiche = preRemplir(d);
  let noteIA = '';
  let ia: Proposition | null = null;
  if (o.sec) noteIA = '# Pré-rédaction IA désactivée (--sec)';
  else if (!o.groqKey) noteIA = '# Pré-rédaction IA indisponible (GROQ_API_KEY absente)';
  else {
    try {
      ia = gardeFou(await proposerIA(d, { apiKey: o.groqKey, model: o.groqModel, fetch: o.fetch }), d);
      if (ia.accroche) fiche.accroche = ia.accroche;
      if (ia.points.length) fiche.points = ia.points;
      if (ia.fonctionnalites.length) fiche.fonctionnalites = ia.fonctionnalites;
      if (ia.categorie) fiche.categorie = ia.categorie;
      fiche.stack = [...new Set([...fiche.stack, ...ia.stack])].slice(0, 8);
      noteIA = '# Pré-rédaction IA (Groq) à relire : accroche, points, points forts, catégorie';
    } catch (e) {
      noteIA = `# Pré-rédaction IA indisponible (${(e as Error).message})`;
    }
  }

  const slug = slugLibre(d.nom, dir);
  const fichier = path.join(dir, `${slug}.md`);
  const texte = matter.stringify(extrait(d.readme) || fiche.resume, fiche).replace(/^---\n/, `---\n${noteIA}\n# Importé depuis ${d.url}\n`);
  o.valider?.(matter(texte).data, `content/projets/${slug}.md`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fichier, texte);

  return {
    slug, fichier, nom: fiche.nom, prive: d.prive, ia: ia !== null, note: noteIA,
    resume: [
      `résumé : ${fiche.resume ? 'oui' : 'vide'}`,
      `stack : ${fiche.stack.join(', ') || 'vide'}`,
      `filtres : ${fiche.filtres.join(', ') || 'aucun'}`,
      `lien démo : ${fiche.lien || 'aucun'}`,
      `code : ${fiche.code || (d.prive ? 'vide (dépôt privé)' : 'vide')}`,
      `accroche : ${fiche.accroche || 'à écrire'}`,
      `points : ${fiche.points.length}, points forts : ${fiche.fonctionnalites.length}`,
    ],
  };
}
