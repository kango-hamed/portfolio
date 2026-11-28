import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { schemas } from '@/lib/content';

/* Correspondance entre public/admin/config.yml (Decap) et les schémas zod de lib/content.ts :
 * un champ ajouté d'un côté sans l'autre serait soit invisible dans /admin, soit refusé au build. */

type Champ = { name: string; widget?: string; fields?: Champ[]; field?: Champ };
const config = parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'admin', 'config.yml'), 'utf8'));
const collection = (nom: string) => config.collections.find((c: { name: string }) => c.name === nom);
const noms = (fields: Champ[]) => fields.map((f) => f.name).filter((n) => n !== 'body').sort();
const cles = (s: { shape: Record<string, unknown> }) => Object.keys(s.shape).sort();

describe('public/admin/config.yml', () => {
  it('projets : mêmes champs que le schéma', () => {
    expect(noms(collection('projets').fields)).toEqual(cles(schemas.projet));
  });

  it('parcours : mêmes champs que le schéma', () => {
    expect(noms(collection('parcours').fields)).toEqual(cles(schemas.parcours));
  });

  it('profil : mêmes champs que le schéma, y compris les objets imbriqués', () => {
    const fields: Champ[] = collection('profil').files[0].fields;
    expect(noms(fields)).toEqual(cles(schemas.profil));
    const sous = (n: string) => noms(fields.find((f) => f.name === n)!.fields!);
    const shape = schemas.profil.shape;
    expect(sous('contact')).toEqual(cles(shape.contact));
    expect(sous('cv')).toEqual(cles(shape.cv));
    expect(sous('bandeau')).toEqual(cles(shape.bandeau.element));
  });

  it('les médias de projet ont les champs type, legende, fichier, poster', () => {
    const medias = collection('projets').fields.find((f: Champ) => f.name === 'medias');
    expect(noms(medias.fields)).toEqual(['fichier', 'legende', 'poster', 'type']);
  });

  it('brouillons activés et dépôt correct', () => {
    expect(config.publish_mode).toBe('editorial_workflow');
    expect(config.backend).toMatchObject({ name: 'github', repo: 'kango-hamed/portfolio', branch: 'main', auth_endpoint: 'api/auth' });
  });
});
