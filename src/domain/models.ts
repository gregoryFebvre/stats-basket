import { z } from "zod";
import { CLUB } from "../club.config";

export const TYPES_MATCH = ["amical", "brassage", "championnat", "coupe"] as const;
export type TypeMatch = (typeof TYPES_MATCH)[number];

const entierPositif = z.number().int().min(0);

export const SaisonSchema = z.object({
  id: z.string().min(1),
  libelle: z.string().min(1), // ex. "2026-2027"
});

export const JoueuseSchema = z.object({
  id: z.string().min(1),
  prenom: z.string().trim().min(1),
  nom: z.string().trim().min(1),
});

/**
 * Match tel que STOCKÉ.
 * lfObtenus et scoreAdverse sont nullables uniquement pour les matchs importés
 * depuis les anciennes feuilles (« à compléter »). Le formulaire les impose (MatchSaisieSchema).
 */
export const MatchSchema = z.object({
  id: z.string().min(1),
  saisonId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date attendue au format AAAA-MM-JJ"),
  type: z.enum(TYPES_MATCH),
  adversaire: z.string().trim().min(1),
  lieu: z.string().trim(), // texte libre
  lfObtenus: entierPositif.nullable(),
  scoreAdverse: entierPositif.nullable(),
});

/** Match tel que SAISI : lfObtenus et scoreAdverse obligatoires. */
export const MatchSaisieSchema = MatchSchema.extend({
  lfObtenus: entierPositif,
  scoreAdverse: entierPositif,
});

export const PerformanceSchema = z.object({
  id: z.string().min(1),
  matchId: z.string().min(1),
  joueuseId: z.string().min(1),
  titulaire: z.boolean(),
  tempsJeuSec: entierPositif, // secondes ; saisie/affichage en mm:ss
  p3: entierPositif,
  p2: entierPositif,
  lfReussis: entierPositif,
  fautes: entierPositif,
});

/** Paramètres du club modifiables dans l'application (valeurs par défaut : club.config.ts). */
export const ParametresSchema = z.object({
  nom: z.string().trim().min(1, "Nom du club obligatoire"),
  equipe: z.string().trim().min(1, "Équipe obligatoire"),
  saisonCourante: z.string().trim().min(1, "Saison courante obligatoire"), // ex. "2026-2027"
  couleurPrincipale: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Couleur attendue au format #RRGGBB"),
  dureeMatchMin: z.number({ invalid_type_error: "Durée de match attendue en minutes" })
    .int("Durée de match : nombre entier de minutes")
    .min(1, "Durée de match : au moins 1 minute")
    .max(60, "Durée de match : 60 minutes maximum"),
});

export type Saison = z.infer<typeof SaisonSchema>;
export type Joueuse = z.infer<typeof JoueuseSchema>;
export type Match = z.infer<typeof MatchSchema>;
export type MatchSaisie = z.infer<typeof MatchSaisieSchema>;
export type Performance = z.infer<typeof PerformanceSchema>;
export type Parametres = z.infer<typeof ParametresSchema>;

export const PARAMETRES_DEFAUT: Parametres = {
  nom: CLUB.nom,
  equipe: CLUB.equipe,
  saisonCourante: CLUB.saisonCourante,
  couleurPrincipale: CLUB.couleurPrincipale,
  dureeMatchMin: CLUB.dureeMatchMin,
};
