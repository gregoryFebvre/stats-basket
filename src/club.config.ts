// Valeurs par défaut du club. Nom, équipe, saison, couleur et durée de match se modifient ensuite
// dans l'application (Données > Paramètres du club) et sont inclus dans la sauvegarde JSON.
// prefixeStockage n'est pas modifiable en ligne : le changer rendrait les données existantes invisibles.
export const CLUB = {
  nom: "PBC",
  equipe: "U18F",
  saisonCourante: "2026-2027",
  couleurPrincipale: "#1a2a6c",
  dureeMatchMin: 40,
  prefixeStockage: "pbc-u18f",
} as const;
