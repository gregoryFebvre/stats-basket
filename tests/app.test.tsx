// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { RepoProvider } from "../src/app/RepoContext";
import { LocalStorageRepository, MemoryStore } from "../src/data";
import { PARAMETRES_DEFAUT } from "../src/domain";
import { construireHtmlAutonome } from "../src/ui/exportHtml";
import { joueuses, matchs, performances } from "./fixtures";

afterEach(cleanup);
beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); window.location.hash = "#/saison"; });

describe("application", () => {
  it("navigue entre les écrans (chargement différé des rapports compris)", async () => {
    const repo = new LocalStorageRepository(new MemoryStore(), "t");
    await repo.saveSaison({ id: "s1", libelle: "2026-2027" });
    for (const j of joueuses) await repo.saveJoueuse(j);
    await repo.saveMatch({ ...matchs[0]!, lfObtenus: 30, scoreAdverse: 70 }, performances.filter((p) => p.matchId === "m1"));
    const user = userEvent.setup();
    render(<RepoProvider repo={repo}><App /></RepoProvider>);

    expect(await screen.findByRole("heading", { name: /saison 2026-2027/ })).toBeTruthy(); // route "#/saison"
    await user.click(screen.getByRole("link", { name: "Lancers francs" }));
    expect(await screen.findByRole("heading", { name: "Lancers francs" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Matchs" }));
    expect(await screen.findByRole("heading", { name: "Matchs" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Fiche" }));
    expect(await screen.findByRole("heading", { name: /contre ASTRO/ })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Données" }));
    expect(await screen.findByRole("heading", { name: "Données" })).toBeTruthy();
  });
});

describe("menu responsive", () => {
  it("se replie derrière un bouton, s'ouvre, puis se referme après un clic sur un lien ou Échap", async () => {
    const repo = new LocalStorageRepository(new MemoryStore(), "t");
    const user = userEvent.setup();
    render(<RepoProvider repo={repo}><App /></RepoProvider>);

    const bouton = await screen.findByRole("button", { name: "Menu" });
    const nav = screen.getByRole("navigation", { name: "Navigation principale" });
    expect(bouton.getAttribute("aria-expanded")).toBe("false");
    expect(nav.classList.contains("ouvert")).toBe(false);

    await user.click(bouton);
    expect(bouton.getAttribute("aria-expanded")).toBe("true");
    expect(nav.classList.contains("ouvert")).toBe(true);
    expect(nav.querySelectorAll("a")).toHaveLength(7);

    await user.click(screen.getByRole("link", { name: "Données" }));
    expect(await screen.findByRole("heading", { name: "Données" })).toBeTruthy();
    expect(bouton.getAttribute("aria-expanded")).toBe("false");

    await user.click(bouton);
    expect(nav.classList.contains("ouvert")).toBe(true);
    await user.keyboard("{Escape}");
    expect(nav.classList.contains("ouvert")).toBe(false);
  });
});

describe("paramètres du club", () => {
  it("se modifient depuis l'écran Données et s'appliquent à l'en-tête et à la saison", async () => {
    const repo = new LocalStorageRepository(new MemoryStore(), "t");
    const user = userEvent.setup();
    window.location.hash = "#/donnees";
    render(<RepoProvider repo={repo}><App /></RepoProvider>);

    const remplir = async (libelle: string, valeur: string) => {
      const champ = screen.getByLabelText(libelle);
      await user.clear(champ);
      await user.type(champ, valeur);
    };
    await screen.findByLabelText("Nom du club");
    await remplir("Nom du club", "ASB");
    await remplir("Équipe", "U15M");
    await remplir("Saison courante", "2027-2028");
    await remplir("Durée d'un match (min)", "32");
    fireEvent.change(screen.getByLabelText("Couleur principale"), { target: { value: "#aa0000" } });
    await user.click(screen.getByRole("button", { name: "Enregistrer les paramètres" }));

    expect(await screen.findByText("Paramètres enregistrés.")).toBeTruthy();
    expect(await screen.findByText(/ASB U15M/)).toBeTruthy(); // en-tête
    expect(await repo.getParametres()).toEqual({ nom: "ASB", equipe: "U15M", saisonCourante: "2027-2028", couleurPrincipale: "#aa0000", dureeMatchMin: 32 });
    expect(document.documentElement.style.getPropertyValue("--c")).toBe("#aa0000");

    await user.click(screen.getByRole("link", { name: "Saison" }));
    expect(await screen.findByRole("heading", { name: /ASB U15M — saison 2027-2028/ })).toBeTruthy();
  });

  it("refuse une durée de match invalide sans rien enregistrer", async () => {
    const repo = new LocalStorageRepository(new MemoryStore(), "t");
    const user = userEvent.setup();
    window.location.hash = "#/donnees";
    render(<RepoProvider repo={repo}><App /></RepoProvider>);

    const duree = await screen.findByLabelText("Durée d'un match (min)");
    await user.clear(duree);
    await user.type(duree, "0");
    await user.click(screen.getByRole("button", { name: "Enregistrer les paramètres" }));
    expect((await screen.findByRole("alert")).textContent).toContain("au moins 1 minute");
    expect(await repo.getParametres()).toEqual(PARAMETRES_DEFAUT);
  });
});

describe("export HTML autonome", () => {
  it("garde le contenu et les graphiques, retire boutons, filtres et liens", () => {
    const racine = document.createElement("main");
    racine.innerHTML = `
      <h1>Rapport</h1>
      <div class="filtre no-print"><input type="checkbox"></div>
      <button>Imprimer</button>
      <p>Voir <a href="#/matchs/1">la fiche <b>ASTRO</b></a> & <script>alert(1)</script></p>
      <svg viewBox="0 0 10 10"><rect width="5" height="5"/></svg>`;
    const html = construireHtmlAutonome(racine, "Rapport <U18F>", "body{color:red}", new Date("2026-10-01T12:00:00Z"));
    expect(html).toContain("<title>Rapport &lt;U18F></title>");
    expect(html).toContain("body{color:red}");
    expect(html).toContain("<svg");
    expect(html).toContain("<b>ASTRO</b>");
    expect(html).toContain("01/10/2026");
    for (const interdit of ["<button", "<input", "<a ", "<script", "no-print\""]) expect(html).not.toContain(interdit);
    expect(racine.querySelector("button")).not.toBeNull(); // le DOM d'origine n'est pas modifié
  });
});
