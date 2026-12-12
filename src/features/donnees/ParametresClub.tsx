import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParametres } from "../../app/ParametresContext";
import { PARAMETRES_DEFAUT, ParametresSchema, type Parametres } from "../../domain/models";

// Le formulaire manipule des chaînes ; la durée est convertie et tout est validé à l'enregistrement.
type FormulaireParametres = Record<keyof Parametres, string>;
const versFormulaire = (p: Parametres): FormulaireParametres => ({ ...p, dureeMatchMin: String(p.dureeMatchMin) });

/** Section « Paramètres du club » de l'écran Données. */
export function ParametresClub() {
  const { parametres, erreur: erreurLecture, enregistrer } = useParametres();
  const [form, setForm] = useState(() => versFormulaire(parametres));
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  // Resynchronise le formulaire quand les paramètres changent réellement (import de sauvegarde, réinitialisation),
  // et non à chaque relecture identique, pour ne pas effacer une saisie en cours.
  const { nom, equipe, saisonCourante, couleurPrincipale, dureeMatchMin } = parametres;
  useEffect(
    () => setForm(versFormulaire({ nom, equipe, saisonCourante, couleurPrincipale, dureeMatchMin })),
    [nom, equipe, saisonCourante, couleurPrincipale, dureeMatchMin],
  );

  const champ = (cle: keyof FormulaireParametres) => ({
    value: form[cle],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [cle]: e.target.value })),
  });

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null); setErreur(null);
    const r = ParametresSchema.safeParse({ ...form, dureeMatchMin: Number(form.dureeMatchMin) });
    if (!r.success) { setErreur(r.error.issues[0]?.message ?? "Paramètres invalides."); return; }
    try {
      await enregistrer(r.data);
      setMessage("Paramètres enregistrés.");
    } catch (err) {
      setErreur(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <section className="carte">
      <h2>Paramètres du club</h2>
      <p className="note">Inclus dans la sauvegarde JSON et restaurés avec elle.</p>
      {erreurLecture && <p className="erreur" role="alert">Paramètres enregistrés illisibles, valeurs par défaut utilisées : {erreurLecture}</p>}
      <form onSubmit={soumettre} noValidate>
        <div className="grille-champs">
          <label>Nom du club<input {...champ("nom")} /></label>
          <label>Équipe<input {...champ("equipe")} /></label>
          <label>Saison courante<input placeholder="2026-2027" {...champ("saisonCourante")} /></label>
          <label>Couleur principale<input type="color" {...champ("couleurPrincipale")} /></label>
          <label>Durée d'un match (min)<input inputMode="numeric" {...champ("dureeMatchMin")} /></label>
        </div>
        <p className="note">Les nouveaux matchs sont rattachés à la saison courante (créée si elle n'existe pas encore).</p>
        <div className="actions">
          <button type="submit">Enregistrer les paramètres</button>
          <button type="button" className="secondaire" onClick={() => { setForm(versFormulaire(PARAMETRES_DEFAUT)); setMessage(null); setErreur(null); }}>
            Valeurs par défaut
          </button>
        </div>
      </form>
      {message && <p role="status">{message}</p>}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
    </section>
  );
}
