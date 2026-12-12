import type { Saison } from "../domain/models";
import type { Repository } from "./repository";

/** Retourne la saison courante (définie dans les paramètres du club), en la créant au besoin. */
export async function assurerSaisonCourante(repo: Repository, genererId: () => string = () => crypto.randomUUID()): Promise<Saison> {
  const { saisonCourante } = await repo.getParametres();
  const existante = (await repo.getSaisons()).find((s) => s.libelle === saisonCourante);
  if (existante) return existante;
  const s: Saison = { id: genererId(), libelle: saisonCourante };
  await repo.saveSaison(s);
  return s;
}
