/* Portail Vivao — logique applicative (SPA légère, sans dépendance). */

let state = Store.load();
let currentView = "dashboard";

const VIEW_META = {
  dashboard: { title: "Tableau de bord", subtitle: "Vue d'ensemble du portefeuille Veolia" },
  comptes: { title: "Portefeuille clients", subtitle: "Comptes et sites Veolia suivis" },
  dossiers: { title: "Dossiers en cours", subtitle: "Renouvellements, réclamations, adhésions, prospection" },
  contacts: { title: "Contacts", subtitle: "Interlocuteurs référents chez Veolia" },
  agenda: { title: "Agenda & rappels", subtitle: "Tâches et échéances à ne pas manquer" },
};

const COMPTE_STATUTS = {
  actif: { label: "Actif", cls: "badge-ok" },
  renouvellement: { label: "Renouvellement", cls: "badge-warn" },
  en_attente: { label: "En attente", cls: "badge-warn" },
  resilie: { label: "Résilié", cls: "badge-danger" },
};

const DOSSIER_STATUTS = {
  en_cours: { label: "En cours", cls: "badge-warn" },
  en_attente: { label: "En attente", cls: "badge-neutral" },
  cloture: { label: "Clôturé", cls: "badge-ok" },
};

const DOSSIER_TYPES = {
  renouvellement: "Renouvellement",
  reclamation: "Réclamation",
  adhesion: "Adhésion",
  prospection: "Prospection",
  suivi: "Suivi",
};

const PRIORITES = {
  haute: { label: "Haute", cls: "badge-danger" },
  moyenne: { label: "Moyenne", cls: "badge-warn" },
  basse: { label: "Basse", cls: "badge-neutral" },
};

/* ---------- Utilitaires ---------- */

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysUntil(iso) {
  const ms = new Date(iso + "T00:00:00") - new Date(todayISO() + "T00:00:00");
  return Math.round(ms / 86400000);
}

function badge(map, key) {
  const item = map[key] || { label: key, cls: "badge-neutral" };
  return `<span class="badge ${item.cls}">${item.label}</span>`;
}

function compteById(id) { return state.comptes.find((c) => c.id === id); }
function uid(prefix) { return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function persist() { Store.save(state); }

/* ---------- Navigation ---------- */

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

function switchView(view) {
  currentView = view;
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  document.querySelectorAll(".view").forEach((s) => (s.hidden = s.id !== `view-${view}`));
  document.getElementById("viewTitle").textContent = VIEW_META[view].title;
  document.getElementById("viewSubtitle").textContent = VIEW_META[view].subtitle;
  document.getElementById("globalSearch").value = "";
  renderCurrentView();
}

function renderCurrentView() {
  const q = document.getElementById("globalSearch").value.trim().toLowerCase();
  if (currentView === "dashboard") renderDashboard();
  if (currentView === "comptes") renderComptes(q);
  if (currentView === "dossiers") renderDossiers(q);
  if (currentView === "contacts") renderContacts(q);
  if (currentView === "agenda") renderAgenda();
}

document.getElementById("globalSearch").addEventListener("input", renderCurrentView);

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (confirm("Réinitialiser toutes les données de démonstration ? Les modifications locales seront perdues.")) {
    state = Store.reset();
    renderCurrentView();
  }
});

/* ---------- Modal ---------- */

const overlay = document.getElementById("modalOverlay");
const modalBody = document.getElementById("modalBody");

function openModal(html) {
  modalBody.innerHTML = html;
  overlay.hidden = false;
}
function closeModal() {
  overlay.hidden = true;
  modalBody.innerHTML = "";
}
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ================= DASHBOARD ================= */

function renderDashboard() {
  const comptesActifs = state.comptes.filter((c) => c.statut === "actif").length;
  const dossiersEnCours = state.dossiers.filter((d) => d.statut === "en_cours").length;
  const echeances30 = state.comptes.filter((c) => daysUntil(c.echeanceContrat) >= 0 && daysUntil(c.echeanceContrat) <= 30).length;
  const tachesRetard = state.taches.filter((t) => !t.fait && daysUntil(t.echeance) < 0).length;

  const prioritesDuJour = state.taches
    .filter((t) => !t.fait)
    .sort((a, b) => a.echeance.localeCompare(b.echeance))
    .slice(0, 5);

  const dossiersProches = state.dossiers
    .filter((d) => d.statut !== "cloture")
    .sort((a, b) => a.echeance.localeCompare(b.echeance))
    .slice(0, 5);

  const comptesASurveiller = state.comptes
    .filter((c) => c.statut === "renouvellement" || c.statut === "en_attente" || (daysUntil(c.echeanceContrat) >= 0 && daysUntil(c.echeanceContrat) <= 60))
    .slice(0, 5);

  const dernieresNotes = [...state.notes].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  document.getElementById("view-dashboard").innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Comptes actifs</div>
        <div class="kpi-value">${comptesActifs}</div>
        <div class="kpi-sub">sur ${state.comptes.length} comptes suivis</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Dossiers en cours</div>
        <div class="kpi-value">${dossiersEnCours}</div>
        <div class="kpi-sub">tous types confondus</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-label">Échéances contrat ≤ 30j</div>
        <div class="kpi-value">${echeances30}</div>
        <div class="kpi-sub">à anticiper</div>
      </div>
      <div class="kpi-card ${tachesRetard > 0 ? "danger" : ""}">
        <div class="kpi-label">Tâches en retard</div>
        <div class="kpi-value">${tachesRetard}</div>
        <div class="kpi-sub">à traiter en priorité</div>
      </div>
    </div>

    <div class="dash-grid">
      <div>
        <div class="panel">
          <h2>Priorités du jour</h2>
          <p class="panel-sub">Tâches non terminées, triées par échéance</p>
          ${prioritesDuJour.length ? prioritesDuJour.map(taskRow).join("") : emptyState("Aucune tâche en attente 🎉")}
        </div>
        <div class="panel">
          <h2>Dossiers à échéance proche</h2>
          <p class="panel-sub">Hors dossiers clôturés</p>
          ${dossiersProches.length ? dossiersProches.map((d) => `
            <div class="list-row">
              <div class="list-row-main">
                <strong>${d.titre}</strong>
                <span>${compteById(d.compteId)?.nom || "—"} · échéance ${fmtDate(d.echeance)}</span>
              </div>
              ${badge(DOSSIER_STATUTS, d.statut)}
            </div>
          `).join("") : emptyState("Aucun dossier ouvert")}
        </div>
      </div>
      <div>
        <div class="panel">
          <h2>Comptes à surveiller</h2>
          <p class="panel-sub">Renouvellement, en attente ou échéance proche</p>
          ${comptesASurveiller.length ? comptesASurveiller.map((c) => `
            <div class="list-row">
              <div class="list-row-main">
                <strong>${c.nom}</strong>
                <span>Échéance contrat : ${fmtDate(c.echeanceContrat)}</span>
              </div>
              ${badge(COMPTE_STATUTS, c.statut)}
            </div>
          `).join("") : emptyState("Rien à signaler")}
        </div>
        <div class="panel">
          <h2>Dernières notes de suivi</h2>
          <div class="notes-timeline">
            ${dernieresNotes.length ? dernieresNotes.map((n) => `
              <div class="note-item">
                <div class="note-meta">${fmtDate(n.date)} · ${n.auteur} · ${compteById(n.compteId)?.nom || "—"}</div>
                <div class="note-content">${escapeHtml(n.contenu)}</div>
              </div>
            `).join("") : emptyState("Aucune note récente")}
          </div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-toggle-task]").forEach((cb) => {
    cb.addEventListener("change", () => toggleTask(cb.dataset.toggleTask));
  });
}

function taskRow(t) {
  const compte = compteById(t.compteId);
  const retard = !t.fait && daysUntil(t.echeance) < 0;
  return `
    <div class="task-row ${t.fait ? "done" : ""}">
      <input type="checkbox" data-toggle-task="${t.id}" ${t.fait ? "checked" : ""} />
      <div>
        <div class="task-title">${escapeHtml(t.titre)}</div>
        <div class="task-meta">${compte ? compte.nom + " · " : ""}${retard ? '<span style="color:var(--danger)">en retard</span> · ' : ""}échéance ${fmtDate(t.echeance)}</div>
      </div>
    </div>
  `;
}

function emptyState(msg) {
  return `<div class="empty-state">${msg}</div>`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ================= COMPTES ================= */

function renderComptes(q) {
  const statutFilter = document.getElementById("compteStatutFilter")?.value || "";
  let list = state.comptes.filter((c) => {
    const matchQ = !q || c.nom.toLowerCase().includes(q) || c.referent.toLowerCase().includes(q);
    const matchStatut = !statutFilter || c.statut === statutFilter;
    return matchQ && matchStatut;
  });

  document.getElementById("view-comptes").innerHTML = `
    <div class="toolbar">
      <div class="filters">
        <select id="compteStatutFilter">
          <option value="">Tous les statuts</option>
          ${Object.entries(COMPTE_STATUTS).map(([k, v]) => `<option value="${k}" ${statutFilter === k ? "selected" : ""}>${v.label}</option>`).join("")}
        </select>
      </div>
      <button class="btn" id="btnNewCompte">+ Nouveau compte</button>
    </div>
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Compte</th><th>Secteur</th><th>Statut</th><th>Effectifs</th><th>Échéance contrat</th><th>Référente</th>
          </tr></thead>
          <tbody>
            ${list.length ? list.map((c) => `
              <tr class="clickable" data-open-compte="${c.id}">
                <td><strong>${escapeHtml(c.nom)}</strong></td>
                <td>${c.secteur}</td>
                <td>${badge(COMPTE_STATUTS, c.statut)}</td>
                <td>${c.effectifs}</td>
                <td>${fmtDate(c.echeanceContrat)}</td>
                <td>${escapeHtml(c.referent)}</td>
              </tr>
            `).join("") : `<tr><td colspan="6">${emptyState("Aucun compte ne correspond à la recherche")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("compteStatutFilter").addEventListener("change", () => renderComptes(q));
  document.getElementById("btnNewCompte").addEventListener("click", openNewCompteModal);
  document.querySelectorAll("[data-open-compte]").forEach((row) => {
    row.addEventListener("click", () => openCompteDetail(row.dataset.openCompte));
  });
}

function openNewCompteModal() {
  openModal(`
    <button class="modal-close" onclick="closeModal()">×</button>
    <h2>Nouveau compte</h2>
    <form id="newCompteForm">
      <div class="field"><label>Nom du compte / site</label><input type="text" name="nom" required></div>
      <div class="field"><label>Secteur</label>
        <select name="secteur">
          <option>Eau</option><option>Recyclage</option><option>Énergie</option>
        </select>
      </div>
      <div class="field"><label>Statut</label>
        <select name="statut">
          ${Object.entries(COMPTE_STATUTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>Effectifs</label><input type="text" name="effectifs" placeholder="ex: 250"></div>
      <div class="field"><label>Échéance contrat</label><input type="date" name="echeanceContrat"></div>
      <div class="field"><label>Référente</label><input type="text" name="referent" placeholder="ex: Nadia Benali"></div>
      <div class="modal-actions">
        <button type="button" class="btn secondary" onclick="closeModal()">Annuler</button>
        <button type="submit" class="btn">Créer le compte</button>
      </div>
    </form>
  `);
  document.getElementById("newCompteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.comptes.push({
      id: uid("c"),
      nom: f.get("nom"),
      secteur: f.get("secteur"),
      statut: f.get("statut"),
      effectifs: Number(f.get("effectifs")) || 0,
      echeanceContrat: f.get("echeanceContrat") || todayISO(),
      referent: f.get("referent") || "—",
    });
    persist();
    closeModal();
    renderComptes("");
  });
}

function openCompteDetail(compteId) {
  const c = compteById(compteId);
  if (!c) return;
  const contacts = state.contacts.filter((p) => p.compteId === compteId);
  const dossiers = state.dossiers.filter((d) => d.compteId === compteId);
  const notes = state.notes.filter((n) => n.compteId === compteId).sort((a, b) => b.date.localeCompare(a.date));

  openModal(`
    <button class="modal-close" onclick="closeModal()">×</button>
    <h2>${escapeHtml(c.nom)}</h2>
    <p class="muted" style="margin-top:-6px">${c.secteur} · ${badge(COMPTE_STATUTS, c.statut)} · Échéance ${fmtDate(c.echeanceContrat)} · Référente ${escapeHtml(c.referent)}</p>

    <h3 style="font-size:13px;margin-bottom:6px;">Contacts (${contacts.length})</h3>
    ${contacts.length ? contacts.map((p) => `<div class="list-row"><div class="list-row-main"><strong>${escapeHtml(p.nom)}</strong><span>${escapeHtml(p.fonction)} · ${p.email}</span></div></div>`).join("") : emptyState("Aucun contact enregistré")}

    <h3 style="font-size:13px;margin:16px 0 6px;">Dossiers (${dossiers.length})</h3>
    ${dossiers.length ? dossiers.map((d) => `<div class="list-row"><div class="list-row-main"><strong>${escapeHtml(d.titre)}</strong><span>${DOSSIER_TYPES[d.type]} · échéance ${fmtDate(d.echeance)}</span></div>${badge(DOSSIER_STATUTS, d.statut)}</div>`).join("") : emptyState("Aucun dossier lié")}

    <h3 style="font-size:13px;margin:16px 0 6px;">Notes de suivi</h3>
    <div class="notes-timeline">
      ${notes.length ? notes.map((n) => `<div class="note-item"><div class="note-meta">${fmtDate(n.date)} · ${n.auteur}</div><div class="note-content">${escapeHtml(n.contenu)}</div></div>`).join("") : emptyState("Aucune note")}
    </div>
    <form id="addNoteForm" style="margin-top:14px;">
      <div class="field">
        <label>Ajouter une note</label>
        <textarea name="contenu" rows="2" placeholder="Résumé de l'échange, décision, prochaine étape…" required></textarea>
      </div>
      <div class="modal-actions">
        <button type="submit" class="btn small">Ajouter la note</button>
      </div>
    </form>
  `);

  document.getElementById("addNoteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.notes.push({
      id: uid("n"),
      compteId,
      date: todayISO(),
      auteur: document.getElementById("currentUserName").textContent,
      contenu: f.get("contenu"),
    });
    persist();
    openCompteDetail(compteId);
  });
}

/* ================= DOSSIERS ================= */

function renderDossiers(q) {
  const statutFilter = document.getElementById("dossierStatutFilter")?.value || "";
  let list = state.dossiers.filter((d) => {
    const compte = compteById(d.compteId);
    const matchQ = !q || d.titre.toLowerCase().includes(q) || (compte && compte.nom.toLowerCase().includes(q));
    const matchStatut = !statutFilter || d.statut === statutFilter;
    return matchQ && matchStatut;
  }).sort((a, b) => a.echeance.localeCompare(b.echeance));

  document.getElementById("view-dossiers").innerHTML = `
    <div class="toolbar">
      <div class="filters">
        <select id="dossierStatutFilter">
          <option value="">Tous les statuts</option>
          ${Object.entries(DOSSIER_STATUTS).map(([k, v]) => `<option value="${k}" ${statutFilter === k ? "selected" : ""}>${v.label}</option>`).join("")}
        </select>
      </div>
      <button class="btn" id="btnNewDossier">+ Nouveau dossier</button>
    </div>
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Dossier</th><th>Compte</th><th>Type</th><th>Priorité</th><th>Échéance</th><th>Statut</th></tr></thead>
          <tbody>
            ${list.length ? list.map((d) => `
              <tr class="clickable" data-open-dossier="${d.id}">
                <td><strong>${escapeHtml(d.titre)}</strong></td>
                <td>${escapeHtml(compteById(d.compteId)?.nom || "—")}</td>
                <td>${DOSSIER_TYPES[d.type] || d.type}</td>
                <td>${badge(PRIORITES, d.priorite)}</td>
                <td>${fmtDate(d.echeance)}</td>
                <td>${badge(DOSSIER_STATUTS, d.statut)}</td>
              </tr>
            `).join("") : `<tr><td colspan="6">${emptyState("Aucun dossier ne correspond")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("dossierStatutFilter").addEventListener("change", () => renderDossiers(q));
  document.getElementById("btnNewDossier").addEventListener("click", openNewDossierModal);
  document.querySelectorAll("[data-open-dossier]").forEach((row) => {
    row.addEventListener("click", () => openDossierDetail(row.dataset.openDossier));
  });
}

function compteOptions(selected) {
  return state.comptes.map((c) => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${escapeHtml(c.nom)}</option>`).join("");
}

function openNewDossierModal() {
  openModal(`
    <button class="modal-close" onclick="closeModal()">×</button>
    <h2>Nouveau dossier</h2>
    <form id="newDossierForm">
      <div class="field"><label>Titre</label><input type="text" name="titre" required></div>
      <div class="field"><label>Compte</label><select name="compteId">${compteOptions()}</select></div>
      <div class="field"><label>Type</label>
        <select name="type">${Object.entries(DOSSIER_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Priorité</label>
        <select name="priorite">${Object.entries(PRIORITES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Échéance</label><input type="date" name="echeance" required></div>
      <div class="modal-actions">
        <button type="button" class="btn secondary" onclick="closeModal()">Annuler</button>
        <button type="submit" class="btn">Créer le dossier</button>
      </div>
    </form>
  `);
  document.getElementById("newDossierForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.dossiers.push({
      id: uid("d"),
      titre: f.get("titre"),
      compteId: f.get("compteId"),
      type: f.get("type"),
      priorite: f.get("priorite"),
      echeance: f.get("echeance"),
      statut: "en_cours",
    });
    persist();
    closeModal();
    renderDossiers("");
  });
}

function openDossierDetail(dossierId) {
  const d = state.dossiers.find((x) => x.id === dossierId);
  if (!d) return;
  const compte = compteById(d.compteId);
  openModal(`
    <button class="modal-close" onclick="closeModal()">×</button>
    <h2>${escapeHtml(d.titre)}</h2>
    <p class="muted" style="margin-top:-6px">${escapeHtml(compte?.nom || "—")} · ${DOSSIER_TYPES[d.type]} · ${badge(PRIORITES, d.priorite)}</p>
    <div class="field">
      <label>Statut</label>
      <select id="dossierStatutSelect">
        ${Object.entries(DOSSIER_STATUTS).map(([k, v]) => `<option value="${k}" ${d.statut === k ? "selected" : ""}>${v.label}</option>`).join("")}
      </select>
    </div>
    <div class="field"><label>Échéance</label><input type="date" id="dossierEcheanceInput" value="${d.echeance}"></div>
    <div class="modal-actions">
      <button class="btn secondary" onclick="closeModal()">Fermer</button>
      <button class="btn" id="saveDossierBtn">Enregistrer</button>
    </div>
  `);
  document.getElementById("saveDossierBtn").addEventListener("click", () => {
    d.statut = document.getElementById("dossierStatutSelect").value;
    d.echeance = document.getElementById("dossierEcheanceInput").value;
    persist();
    closeModal();
    renderDossiers("");
  });
}

/* ================= CONTACTS ================= */

function renderContacts(q) {
  let list = state.contacts.filter((p) => {
    const compte = compteById(p.compteId);
    return !q || p.nom.toLowerCase().includes(q) || (compte && compte.nom.toLowerCase().includes(q));
  });

  document.getElementById("view-contacts").innerHTML = `
    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>Fonction</th><th>Compte</th><th>Email</th><th>Téléphone</th></tr></thead>
          <tbody>
            ${list.length ? list.map((p) => `
              <tr>
                <td><strong>${escapeHtml(p.nom)}</strong></td>
                <td>${escapeHtml(p.fonction)}</td>
                <td>${escapeHtml(compteById(p.compteId)?.nom || "—")}</td>
                <td><a href="mailto:${p.email}">${p.email}</a></td>
                <td>${p.tel}</td>
              </tr>
            `).join("") : `<tr><td colspan="5">${emptyState("Aucun contact ne correspond")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ================= AGENDA ================= */

function renderAgenda() {
  const enRetard = state.taches.filter((t) => !t.fait && daysUntil(t.echeance) < 0).sort((a, b) => a.echeance.localeCompare(b.echeance));
  const cetteSemaine = state.taches.filter((t) => !t.fait && daysUntil(t.echeance) >= 0 && daysUntil(t.echeance) <= 7).sort((a, b) => a.echeance.localeCompare(b.echeance));
  const aVenir = state.taches.filter((t) => !t.fait && daysUntil(t.echeance) > 7).sort((a, b) => a.echeance.localeCompare(b.echeance));
  const terminees = state.taches.filter((t) => t.fait).sort((a, b) => b.echeance.localeCompare(a.echeance));

  const group = (title, items) => `
    <div class="panel">
      <h2>${title} (${items.length})</h2>
      ${items.length ? items.map(taskRow).join("") : emptyState("Rien ici")}
    </div>
  `;

  document.getElementById("view-agenda").innerHTML = `
    <div class="toolbar">
      <div></div>
      <button class="btn" id="btnNewTask">+ Nouvelle tâche</button>
    </div>
    ${group("En retard", enRetard)}
    ${group("Cette semaine", cetteSemaine)}
    ${group("À venir", aVenir)}
    ${group("Terminées", terminees)}
  `;

  document.getElementById("btnNewTask").addEventListener("click", openNewTaskModal);
  document.querySelectorAll("[data-toggle-task]").forEach((cb) => {
    cb.addEventListener("change", () => toggleTask(cb.dataset.toggleTask));
  });
}

function openNewTaskModal() {
  openModal(`
    <button class="modal-close" onclick="closeModal()">×</button>
    <h2>Nouvelle tâche</h2>
    <form id="newTaskForm">
      <div class="field"><label>Titre</label><input type="text" name="titre" required></div>
      <div class="field"><label>Compte associé</label><select name="compteId">${compteOptions()}</select></div>
      <div class="field"><label>Échéance</label><input type="date" name="echeance" required></div>
      <div class="modal-actions">
        <button type="button" class="btn secondary" onclick="closeModal()">Annuler</button>
        <button type="submit" class="btn">Ajouter</button>
      </div>
    </form>
  `);
  document.getElementById("newTaskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.taches.push({
      id: uid("t"),
      titre: f.get("titre"),
      compteId: f.get("compteId"),
      dossierId: null,
      echeance: f.get("echeance"),
      fait: false,
    });
    persist();
    closeModal();
    renderAgenda();
  });
}

function toggleTask(taskId) {
  const t = state.taches.find((x) => x.id === taskId);
  if (!t) return;
  t.fait = !t.fait;
  persist();
  renderCurrentView();
}

/* ---------- Démarrage ---------- */

renderCurrentView();
