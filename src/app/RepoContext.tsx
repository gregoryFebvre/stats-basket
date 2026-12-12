import { createContext, useContext, type ReactNode } from "react";
import type { Repository } from "../data/repository";
import { ParametresProvider } from "./ParametresContext";

const Ctx = createContext<Repository | null>(null);

/** Fournit le stockage et les paramètres du club qui y sont enregistrés. */
export function RepoProvider({ repo, children }: { repo: Repository; children: ReactNode }) {
  return <Ctx.Provider value={repo}><ParametresProvider repo={repo}>{children}</ParametresProvider></Ctx.Provider>;
}

export function useRepo(): Repository {
  const repo = useContext(Ctx);
  if (!repo) throw new Error("useRepo doit être utilisé dans un RepoProvider");
  return repo;
}
