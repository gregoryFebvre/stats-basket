import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { Repository } from "../data/repository";
import { PARAMETRES_DEFAUT, type Parametres } from "../domain/models";
import { useCharge } from "./useCharge";

interface ContexteParametres {
  parametres: Parametres;
  /** Paramètres enregistrés illisibles : les valeurs par défaut sont utilisées en attendant. */
  erreur: string | null;
  enregistrer(parametres: Parametres): Promise<void>;
  /** Relit les paramètres (après un import de sauvegarde ou une réinitialisation). */
  recharger(): void;
}

const Ctx = createContext<ContexteParametres | null>(null);

/** Charge les paramètres du club et applique leur couleur et leur nom à la page. */
export function ParametresProvider({ repo, children }: { repo: Repository; children: ReactNode }) {
  const { data, erreur, chargement, recharger } = useCharge(() => repo.getParametres(), [repo]);
  const parametres = data ?? PARAMETRES_DEFAUT;

  useEffect(() => {
    document.documentElement.style.setProperty("--c", parametres.couleurPrincipale);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", parametres.couleurPrincipale);
    document.title = `Stats basket ${parametres.nom} ${parametres.equipe}`;
  }, [parametres]);

  const valeur = useMemo<ContexteParametres>(() => ({
    parametres,
    erreur: erreur ?? null,
    enregistrer: async (p) => { await repo.saveParametres(p); recharger(); },
    recharger,
  }), [parametres, erreur, repo, recharger]);

  // Rien n'est affiché avant la première lecture : évite un affichage furtif des valeurs par défaut.
  if (chargement) return null;
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function useParametres(): ContexteParametres {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useParametres doit être utilisé dans un RepoProvider");
  return ctx;
}
