import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { RepoProvider } from "./app/RepoContext";
import { LocalStorageRepository, navigateurStore } from "./data";
import "./styles.css";

// Demande au navigateur de ne pas effacer les données automatiquement (sans effet s'il refuse).
void navigator.storage?.persist?.();

const racine = createRoot(document.getElementById("root")!);
const afficherErreur = (e: unknown) =>
  racine.render(<p className="erreur" role="alert">Impossible d'ouvrir le stockage : {e instanceof Error ? e.message : String(e)}</p>);
try {
  const repo = new LocalStorageRepository(navigateurStore());
  // Paramètres du club lus avant le premier affichage : pas de passage furtif par les valeurs par défaut.
  // Illisibles, ils sont signalés dans l'écran Données (valeurs par défaut en attendant).
  repo.getParametres()
    .catch(() => undefined)
    .then((parametres) => racine.render(<StrictMode><RepoProvider repo={repo} parametres={parametres}><App /></RepoProvider></StrictMode>))
    .catch(afficherErreur);
} catch (e) {
  afficherErreur(e);
}
