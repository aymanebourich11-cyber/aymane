/*
 * Données de démonstration du portail Vivao.
 * Toutes les entités ci-dessous sont fictives, uniquement à des fins
 * d'illustration du concept d'outil pour les chargées d'affaires.
 */

const STORAGE_KEY = "vivao_portail_v1";

const SEED = {
  comptes: [
    {
      id: "c1",
      nom: "Veolia Eau France — Agence Lyon",
      secteur: "Eau",
      statut: "actif",
      effectifs: 480,
      echeanceContrat: "2026-12-31",
      referent: "Nadia Benali",
    },
    {
      id: "c2",
      nom: "Veolia Recyclage & Valorisation — Site Nantes",
      secteur: "Recyclage",
      statut: "renouvellement",
      effectifs: 210,
      echeanceContrat: "2026-10-15",
      referent: "Nadia Benali",
    },
    {
      id: "c3",
      nom: "Veolia Énergie — Réseau Île-de-France",
      secteur: "Énergie",
      statut: "actif",
      effectifs: 690,
      echeanceContrat: "2027-03-01",
      referent: "Sophie Marchand",
    },
    {
      id: "c4",
      nom: "Veolia Eau France — Agence Marseille",
      secteur: "Eau",
      statut: "en_attente",
      effectifs: 150,
      echeanceContrat: "2026-09-30",
      referent: "Sophie Marchand",
    },
    {
      id: "c5",
      nom: "Veolia Recyclage — Siège Aubervilliers",
      secteur: "Recyclage",
      statut: "resilie",
      effectifs: 95,
      echeanceContrat: "2026-01-31",
      referent: "Nadia Benali",
    },
  ],

  contacts: [
    { id: "p1", compteId: "c1", nom: "Julien Fabre", fonction: "DRH Agence", email: "j.fabre@veolia-demo.fr", tel: "06 12 34 56 78" },
    { id: "p2", compteId: "c1", nom: "Claire Dumont", fonction: "Responsable RH", email: "c.dumont@veolia-demo.fr", tel: "06 22 11 44 09" },
    { id: "p3", compteId: "c2", nom: "Marc Lenoir", fonction: "DRH Site", email: "m.lenoir@veolia-demo.fr", tel: "06 45 67 89 12" },
    { id: "p4", compteId: "c3", nom: "Aline Perrot", fonction: "DRH Réseau", email: "a.perrot@veolia-demo.fr", tel: "06 33 22 11 05" },
    { id: "p5", compteId: "c4", nom: "Thomas Riva", fonction: "Gestionnaire Paie", email: "t.riva@veolia-demo.fr", tel: "06 78 90 12 34" },
  ],

  dossiers: [
    {
      id: "d1",
      compteId: "c2",
      titre: "Renouvellement contrat collectif 2027",
      type: "renouvellement",
      statut: "en_cours",
      priorite: "haute",
      echeance: "2026-10-15",
    },
    {
      id: "d2",
      compteId: "c4",
      titre: "Mise en place adhésion nouveaux salariés",
      type: "adhesion",
      statut: "en_attente",
      priorite: "moyenne",
      echeance: "2026-09-10",
    },
    {
      id: "d3",
      compteId: "c1",
      titre: "Réclamation remboursement optique",
      type: "reclamation",
      statut: "en_cours",
      priorite: "haute",
      echeance: "2026-09-02",
    },
    {
      id: "d4",
      compteId: "c3",
      titre: "Présentation offre surcomplémentaire cadres",
      type: "prospection",
      statut: "en_cours",
      priorite: "moyenne",
      echeance: "2026-10-01",
    },
    {
      id: "d5",
      compteId: "c1",
      titre: "Bilan annuel de gestion",
      type: "suivi",
      statut: "cloture",
      priorite: "basse",
      echeance: "2026-06-30",
    },
  ],

  taches: [
    { id: "t1", titre: "Relancer M. Lenoir sur le renouvellement", compteId: "c2", dossierId: "d1", echeance: "2026-08-28", fait: false },
    { id: "t2", titre: "Envoyer le devis surcomplémentaire cadres", compteId: "c3", dossierId: "d4", echeance: "2026-08-29", fait: false },
    { id: "t3", titre: "Préparer le dossier de réclamation optique", compteId: "c1", dossierId: "d3", echeance: "2026-08-27", fait: false },
    { id: "t4", titre: "Appeler Thomas Riva — nouveaux salariés", compteId: "c4", dossierId: "d2", echeance: "2026-09-01", fait: false },
    { id: "t5", titre: "Envoyer compte-rendu de bilan annuel", compteId: "c1", dossierId: "d5", echeance: "2026-07-05", fait: true },
  ],

  notes: [
    { id: "n1", compteId: "c2", date: "2026-08-18", auteur: "Nadia Benali", contenu: "Échange avec M. Lenoir : le comité social souhaite comparer avec un autre organisme avant de signer. Prévoir argumentaire tarifaire." },
    { id: "n2", compteId: "c1", date: "2026-08-15", auteur: "Nadia Benali", contenu: "Réclamation reçue concernant un délai de remboursement optique de 6 semaines. À prioriser." },
    { id: "n3", compteId: "c3", date: "2026-08-10", auteur: "Sophie Marchand", contenu: "Premier rendez-vous très positif avec la DRH réseau IDF, intéressée par une surcomplémentaire cadres." },
  ],
};

const Store = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn("Lecture du stockage local impossible, rechargement des données démo.", e);
    }
    const fresh = structuredClone(SEED);
    this.save(fresh);
    return fresh;
  },
  save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  reset() {
    const fresh = structuredClone(SEED);
    this.save(fresh);
    return fresh;
  },
};
