# Portail Vivao — Chargées d'affaires (concept)

Petit outil interne pensé pour les chargées d'affaires qui suivent le compte
Veolia chez Vivao : un portail léger pour garder une vue d'ensemble sur les
comptes/sites, les dossiers en cours, les contacts référents et les
échéances à ne pas manquer.

C'est une maquette fonctionnelle en HTML/CSS/JS pur (aucune dépendance,
aucun build), avec des **données de démonstration fictives** — à connecter
plus tard à un vrai backend / CRM si le concept est retenu.

## Fonctionnalités

- **Tableau de bord** : KPIs (comptes actifs, dossiers en cours, échéances
  contrat à 30 jours, tâches en retard), priorités du jour, comptes à
  surveiller, dernières notes de suivi.
- **Portefeuille clients** : liste des comptes/sites Veolia, filtrable par
  statut, avec fiche détaillée (contacts, dossiers, historique de notes,
  ajout de note).
- **Dossiers en cours** : renouvellements, réclamations, adhésions,
  prospection — avec priorité, échéance et changement de statut.
- **Contacts** : annuaire des interlocuteurs référents par compte.
- **Agenda & rappels** : tâches groupées par échéance (en retard / cette
  semaine / à venir / terminées), à cocher au fur et à mesure.

Les données sont conservées dans le `localStorage` du navigateur (propre à
chaque poste) — un bouton "Réinitialiser les données démo" permet de repartir
des données d'exemple.

## Lancer le portail

Aucune installation nécessaire, c'est du HTML statique :

```bash
cd vivao-portail
python3 -m http.server 8080
# puis ouvrir http://localhost:8080
```

(ou ouvrir directement `index.html` dans un navigateur)

## Pistes d'évolution

- Brancher sur un vrai backend (API + base de données) pour partager les
  données entre chargées d'affaires plutôt que de les stocker en local.
- Authentification par compte utilisateur.
- Export des dossiers/contacts en CSV ou vers l'outil CRM existant.
- Notifications (email/Teams) sur les échéances à J-7.
