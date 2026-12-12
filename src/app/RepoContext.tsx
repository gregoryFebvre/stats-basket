import { createContext, useContext, type ReactNode } from "react";
import type { Repository } from "../data/repository";
import type { Parametres } from "../domain/models";
import { ParametresProvider } from "./ParametresContext";

const Ctx = createContext<Repository | null>(null);

/** Fournit le stockage et les paramètres du club qui y sont enregistrés (`parametres` : déjà lus au démarrage). */
export function RepoProvider({ repo, parametres, children }: { repo: Repository; parametres?: Parametres; children: ReactNode }) {
  return <Ctx.Provider value={repo}><ParametresProvider repo={repo} initiaux={parametres}>{children}</ParametresProvider></Ctx.Provider>;
}

export function useRepo(): Repository {
  const repo = useContext(Ctx);
  if (!repo) throw new Error("useRepo doit être utilisé dans un RepoProvider");
  return repo;
}
