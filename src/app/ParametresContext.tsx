import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from "react";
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

/**
 * Charge les paramètres du club et applique leur couleur et leur nom à la page.
 * `initiaux` : paramètres déjà lus avant le premier affichage (main.tsx) ; à défaut, les valeurs
 * par défaut servent le temps de la lecture, sans retarder l'affichage des écrans.
 */
export function ParametresProvider({ repo, initiaux, children }: { repo: Repository; initiaux?: Parametres; children: ReactNode }) {
  const { data, erreur, recharger } = useCharge(() => repo.getParametres(), [repo]);
  const parametres = data ?? initiaux ?? PARAMETRES_DEFAUT;

  // Avant l'affichage, pour ne jamais montrer la couleur par défaut.
  useLayoutEffect(() => {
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

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function useParametres(): ContexteParametres {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useParametres doit être utilisé dans un RepoProvider");
  return ctx;
}
