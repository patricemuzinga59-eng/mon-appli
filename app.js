(() => {
const T = window.ORIA_TOKENS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const icons = () => window.lucide && window.lucide.createIcons();

/* ---------- Contrast ---------- */
const lum = hex => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* ---------- Theme ---------- */
let theme = 'standard';
function applyTheme(name) {
  theme = name;
  const root = document.documentElement;
  root.dataset.theme = name;
  const c = T.themes[name].colors;
  Object.entries(c).forEach(([k, v]) => root.style.setProperty('--c-' + k, v));
  const r = document.documentElement.style;
  r.setProperty('--t-caption', name === 'soleil' ? '14px/20px' : '13px/18px');
  $$('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeBtn === name));
  $('#theme-name').textContent = T.themes[name].label;
  renderSwatches(); renderContrast(); renderTokens();
}
$$('[data-theme-btn]').forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.themeBtn)));

const SW_GROUPS = [
  ['bg', 'Fond'], ['surface', 'Surface'], ['surface-2', 'Surface 2'], ['ink', 'Encre'], ['ink-2', 'Encre 2'], ['ink-3', 'Encre 3'],
  ['primary', 'Bleu Oria'], ['primary-soft', 'Bleu doux'], ['accent', 'Soleil'], ['border', 'Bordure'], ['divider', 'Séparateur'], ['focus', 'Focus'],
  ['success', 'Succès'], ['success-soft', 'Succès doux'], ['warning', 'Alerte'], ['warning-soft', 'Alerte douce'], ['danger', 'Danger'], ['danger-soft', 'Danger doux'],
  ['info', 'Info'], ['info-soft', 'Info douce'], ['role-parent', 'Rôle Parent'], ['role-teacher', 'Rôle Enseignant'], ['role-admin', 'Rôle Admin']
];
function renderSwatches() {
  const c = T.themes[theme].colors;
  $('#swatches').innerHTML = SW_GROUPS.map(([k, label]) => {
    const v = c[k];
    const onW = ratio(v, '#FFFFFF'), onB = ratio(v, '#000000');
    const txt = onW >= onB ? '#FFFFFF' : '#000000';
    return `<div class="sw"><div class="chip" style="background:${v};color:${txt};${k==='surface'||k==='bg'?'box-shadow:inset 0 -1px 0 var(--c-divider)':''}">Aa ${Math.max(onW,onB).toFixed(1)}</div><div class="meta"><b>${label}</b><span class="mono">--c-${k}</span><br><span class="mono">${v}</span></div></div>`;
  }).join('');
}
function renderContrast() {
  const c = T.themes[theme].colors;
  $('#contrast tbody').innerHTML = T.contrastPairs.map(([fg, bg, req, use]) => {
    const r = ratio(c[fg], c[bg]); const ok = r >= req;
    return `<tr><td>${use}<br><span class="mono" style="font-size:12px;color:var(--c-ink-3)">${fg} / ${bg}</span></td><td><span class="sample" style="color:${c[fg]};background:${c[bg]};border:1px solid var(--c-divider)">Note 14/20</span></td><td class="num">${r.toFixed(2)}:1</td><td>${req}:1</td><td class="${ok ? 'pass' : 'fail'}">${ok ? '✓ Conforme' : '✕ Insuffisant'}</td></tr>`;
  }).join('');
}

/* ---------- Typography ---------- */
$('#typescale').innerHTML = T.typography.scale.map(s => `
  <div class="type-row">
    <div class="spec"><b>${s.token}</b><span>${s.size}/${s.line} · ${s.weight}</span><span>${s.font === 'display' ? 'Plus Jakarta Sans' : 'Atkinson Hyperlegible'}</span></div>
    <div><div style="font-family:var(--font-${s.font});font-size:${s.size}px;line-height:${s.line}px;font-weight:${s.weight}">${s.token === 'display' ? '45 000 FC · 14,5/20' : s.token.startsWith('title') ? 'Bulletin du 1er trimestre' : 'Mukendi a obtenu 14/20 en mathématiques — Il1 O0 S5'}</div><div style="font-size:14px;color:var(--c-ink-3);margin-top:4px">${s.use}</div></div>
  </div>`).join('');

/* ---------- Roles & IA ---------- */
const ROLES = {
  parent: { label: 'Parent', color: 'role-parent', tabs: [['house', 'Accueil'], ['graduation-cap', 'Notes'], ['calendar-check', 'Présence'], ['wallet', 'Paiements', 1], ['message-circle', 'Messages', 3]], fab: '—' },
  teacher: { label: 'Enseignant', color: 'role-teacher', tabs: [['sun', 'Journée'], ['clipboard-check', 'Appel'], ['pencil-line', 'Notes'], ['book-open', 'Cahier'], ['message-circle', 'Messages', 2]], fab: 'Faire l’appel' },
  admin: { label: 'Administrateur', color: 'role-admin', tabs: [['layout-dashboard', 'Tableau'], ['users', 'Élèves'], ['banknote', 'Finances'], ['megaphone', 'Annonces'], ['grid-2x2', 'Plus']], fab: 'Inscrire un élève' }
};
$('#ia-table').innerHTML = Object.values(ROLES).map(r => `<tr><td><b style="color:var(--c-${r.color})">${r.label}</b></td>${r.tabs.map(t => `<td>${t[1]}</td>`).join('')}<td>${r.fab}</td></tr>`).join('');

const barHTML = (tabs, active, ids = false) => tabs.map((t, i) => `<button type="button" ${ids ? `data-tab="${i}"` : ''} ${i === active ? 'aria-current="page"' : ''}><span class="pill"><i data-lucide="${t[0]}"></i></span>${t[1]}${t[2] ? `<span class="cnt" aria-label="${t[2]} non lus">${t[2]}</span>` : ''}</button>`).join('');
$('#demo-bar').innerHTML = barHTML(ROLES.parent.tabs, 0);
$('#demo-bar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#demo-bar button').forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); });
$('#rail-demo').innerHTML = ROLES.teacher.tabs.slice(0, 4).map((t, i) => `<span class="${i === 0 ? 'on' : ''}"><i><i data-lucide="${t[0]}"></i></i>${t[1]}</span>`).join('');

/* ---------- Screens ---------- */
const kid = `<div class="kid"><span class="av">MK</span><div><b>Mukendi K.</b><span>6e A · Complexe scolaire Lumière</span></div><button class="btn btn-secondary" aria-label="Changer d'enfant">Changer</button></div>`;
const li = (av, t, s, end) => `<div class="li"><span class="av">${av}</span><span class="tx"><b>${t}</b><span>${s}</span></span>${end || '<i class="chev" data-lucide="chevron-right"></i>'}</div>`;
const students = [['Bakajika Esther', '2026-0131', 'P'], ['Ilunga Joël', '2026-0135', 'P'], ['Kabasele Mukendi', '2026-0142', 'R'], ['Lukusa Nsimba', '2026-0157', 'A'], ['Mbuyi Grâce', '2026-0160', 'P'], ['Ngalula Divine', '2026-0168', 'P'], ['Tshibanda Paul', '2026-0173', '']];

const SCREENS = {
  parent: [
    { title: 'Accueil', html: `${kid}
      <div class="hero-card"><div class="k">Moyenne générale · Trimestre 1</div><div class="v">14,5 <span style="font-size:18px">/ 20</span></div><div class="row"><button class="btn">Voir le bulletin</button></div></div>
      <div class="kpis"><div class="kpi"><div class="k">Présence</div><div class="v">96 %</div><div class="d" style="color:var(--c-success)">✓ 1 retard</div></div><div class="kpi"><div class="k">Solde dû</div><div class="v">45 000</div><div class="d" style="color:var(--c-danger)">FC · avant le 31/12</div></div></div>
      <div class="sec-h"><b>À ne pas manquer</b><a href="#gabarits">Tout voir</a></div>
      <div class="list">${li('<i data-lucide="calendar" style="width:20px"></i>', 'Réunion des parents', 'Ven. 19 déc. · 14 h 00')}${li('<i data-lucide="file-text" style="width:20px"></i>', 'Interrogation de français', 'Lun. 5 janv. · Prévoir le dictionnaire')}</div>`,
      spec: ['Accueil parent', 'Répondre en 5 secondes à « Comment va mon enfant ? » et « Que dois-je faire ? ».', ['Sélecteur d’enfant en tête (familles avec plusieurs enfants)', 'Carte héros : un seul chiffre clé, couleur du rôle', '2 indicateurs maximum, avec texte d’état sous le chiffre', 'Liste « À ne pas manquer » triée par échéance']] },
    { title: 'Notes', html: `${kid}<div class="chips"><button class="chip-f" aria-pressed="true">Trimestre 1</button><button class="chip-f" aria-pressed="false">Trimestre 2</button><button class="chip-f" aria-pressed="false">Trimestre 3</button></div>
      <div class="list">${[['Mathématiques', 'Coef. 4 · 3 évaluations', '16'], ['Français', 'Coef. 4 · 2 évaluations', '13,5'], ['Sciences', 'Coef. 3', '15'], ['Histoire-Géo', 'Coef. 2', '11'], ['Anglais', 'Coef. 2', '9,5']].map(([m, s, n]) => `<div class="grade"><div class="tx"><b>${m}</b><span>${s}</span></div><span class="score" style="color:${parseFloat(n.replace(',', '.')) < 10 ? 'var(--c-danger)' : 'var(--c-ink)'}">${n}<small>/20</small></span>${parseFloat(n.replace(',', '.')) < 10 ? '<span class="badge b-bad"><i data-lucide="trending-down"></i></span>' : ''}</div>`).join('')}</div>
      <button class="btn btn-secondary btn-block"><i data-lucide="download"></i>Télécharger le bulletin (PDF, 120 Ko)</button>`,
      spec: ['Notes et bulletins', 'Lecture rapide des moyennes par matière.', ['Filtres par trimestre en puces de 44 px', 'Note en chiffres tabulaires 20 px, « /20 » atténué', 'Note < 10 : rouge + icône (jamais la couleur seule)', 'Poids du fichier annoncé avant téléchargement']] },
    { title: 'Présence', html: `${kid}<div class="kpis"><div class="kpi"><div class="k">Jours présents</div><div class="v">62</div></div><div class="kpi"><div class="k">Absences</div><div class="v">2</div><div class="d" style="color:var(--c-info)">1 justifiée</div></div></div>
      <div class="sec-h"><b>Décembre 2026</b></div>
      <div class="list">${li('15', 'Lundi 15 déc.', 'Arrivé à 7 h 52', '<span class="badge b-ok"><i data-lucide="check"></i>Présent</span>')}${li('12', 'Vendredi 12 déc.', 'Arrivé à 8 h 21', '<span class="badge b-warn"><i data-lucide="clock"></i>Retard</span>')}${li('10', 'Mercredi 10 déc.', 'Motif : maladie', '<span class="badge b-info"><i data-lucide="info"></i>Justifié</span>')}${li('03', 'Mercredi 3 déc.', 'Non justifiée', '<span class="badge b-bad"><i data-lucide="x"></i>Absent</span>')}</div>
      <button class="btn btn-primary btn-lg btn-block">Justifier une absence</button>`,
      spec: ['Présence', 'Suivi de l’assiduité et justification en une action.', ['Synthèse chiffrée en haut', 'Historique : statut = icône + libellé + couleur', 'Action principale 56 px en bas, dans la zone du pouce']] },
    { title: 'Paiements', html: `${kid}<div class="hero-card" style="background:var(--c-danger)"><div class="k">Reste à payer · Frais scolaires 2026-2027</div><div class="v">45 000 FC</div><div class="k">Échéance : 31 décembre 2026</div></div>
      <div class="sec-h"><b>Mode de paiement</b></div>
      <div class="list">${li('<i data-lucide="smartphone" style="width:20px"></i>', 'M-Pesa', '+243 81 ••• 5678', '<input type="radio" name="pm" checked aria-label="M-Pesa" style="width:24px;height:24px">')}${li('<i data-lucide="smartphone" style="width:20px"></i>', 'Orange Money', 'Ajouter un numéro', '<input type="radio" name="pm" aria-label="Orange Money" style="width:24px;height:24px">')}${li('<i data-lucide="landmark" style="width:20px"></i>', 'Guichet de l’école', 'Reçu remis sur place', '<input type="radio" name="pm" aria-label="Guichet" style="width:24px;height:24px">')}</div>
      <div class="sec-h"><b>Historique</b></div><div class="list">${li('<i data-lucide="receipt" style="width:20px"></i>', 'Tranche 1', '02 oct. 2026 · M-Pesa', '<span class="badge b-ok"><i data-lucide="check"></i>Payé</span>')}</div>
      <div style="position:sticky;bottom:0;padding-top:4px"><button class="btn btn-accent btn-lg btn-block"><i data-lucide="wallet"></i>Payer 45 000 FC</button></div>`,
      spec: ['Paiements', 'Payer les frais en mobile money avec une confiance maximale.', ['Montant dû en très grand, échéance explicite', 'Ligne entière cliquable pour le choix du mode (48 px+)', 'Bouton Soleil collé en bas, montant répété dans le libellé', 'Confirmation obligatoire avant débit (écran plein, barre masquée)']] },
    { title: 'Messages', html: `<div class="chips"><button class="chip-f" aria-pressed="true">Tous</button><button class="chip-f" aria-pressed="false">Enseignants</button><button class="chip-f" aria-pressed="false">École</button></div>
      <div class="list">${li('MT', 'M. Tshimanga · Maths', 'Mukendi a bien progressé ce mois…', '<span class="badge b-info">2</span>')}${li('DI', 'Direction', 'Fermeture le 25 décembre', '<span class="badge b-info">1</span>')}${li('MK', 'Mme Kalala · Français', 'Merci pour votre retour.', '<span style="font-size:13px;color:var(--c-ink-3)">Lun.</span>')}</div>`,
      spec: ['Messages', 'Échanges école-famille, lisibles et rassurants.', ['Expéditeur avec son rôle (« · Maths »)', 'Badge de non-lus sur l’onglet et sur la conversation', 'Messages vocaux autorisés pour les parents peu à l’aise avec l’écrit']] }
  ],
  teacher: [
    { title: "Aujourd'hui", fab: true, html: `<div class="hero-card"><div class="k">Prochain cours · 10 h 00</div><div class="v">6e A · Maths</div><div class="k">Salle 12 · 38 élèves</div><div class="row"><button class="btn" data-goto="1">Faire l’appel</button></div></div>
      <div class="sec-h"><b>Emploi du temps</b></div>
      <div class="list">${li('8h', '5e B · Mathématiques', 'Appel validé · 36/37', '<span class="badge b-ok"><i data-lucide="check"></i>Fait</span>')}${li('10h', '6e A · Mathématiques', 'Salle 12', '<span class="badge b-warn"><i data-lucide="clock"></i>À faire</span>')}${li('14h', '4e A · Physique', 'Salle 8')}</div>
      <div class="sec-h"><b>À traiter</b></div><div class="list">${li('<i data-lucide="pencil-line" style="width:20px"></i>', 'Notes à saisir', 'Interrogation 5e B · 37 copies')}</div>`,
      spec: ['Aujourd’hui (enseignant)', 'Savoir où aller et quoi faire maintenant.', ['Carte héros = cours suivant + action directe', 'Emploi du temps avec état de l’appel', 'FAB « Faire l’appel » au-dessus de la barre (action n° 1 du rôle)']] },
    { title: 'Appel · 6e A', html: `<div class="seg" role="tablist"><button role="tab" aria-selected="true">Tous (38)</button><button role="tab" aria-selected="false">Non marqués (1)</button></div>
      <button class="btn btn-secondary btn-block" id="all-present"><i data-lucide="check-check"></i>Tout le monde présent</button>
      <div class="list">${students.map(([n, m, s], i) => `<div class="att"><div class="tx"><b>${n}</b><span>${m}</span></div><div class="tg2" role="group" aria-label="Statut de ${n}">${['P', 'R', 'A'].map(x => `<button data-s="${x}" aria-pressed="${s === x}" aria-label="${{ P: 'Présent', R: 'Retard', A: 'Absent' }[x]}">${x}</button>`).join('')}</div></div>`).join('')}</div>
      <div style="position:sticky;bottom:0;padding-top:4px"><button class="btn btn-primary btn-lg btn-block"><i data-lucide="send"></i>Valider l’appel</button></div>`,
      spec: ['Appel (tâche critique)', 'Faire l’appel de 40 élèves en moins de 60 secondes, au pouce.', ['« Tout le monde présent » puis exceptions uniquement', 'Boutons P / R / A de 48 px, état = lettre + couleur + aria-pressed', 'Ordre alphabétique stable, filtre « Non marqués »', 'Validation collée en bas ; fonctionne hors ligne avec envoi différé']] },
    { title: 'Notes · 5e B', html: `<div class="field"><label for="ev">Évaluation</label><select id="ev"><option>Interrogation n° 3 · sur 20</option></select></div>
      <div class="list">${students.slice(0, 6).map(([n, m], i) => `<div class="grade"><div class="tx"><b>${n}</b><span>${m}</span></div><input inputmode="decimal" aria-label="Note de ${n}" value="${['15', '12,5', '', '8', '17', ''][i]}"></div>`).join('')}</div>
      <p style="margin:0;font-size:14px;color:var(--c-ink-3)">Clavier numérique · « Suivant » passe à l’élève suivant · brouillon enregistré localement.</p>
      <div style="position:sticky;bottom:0;padding-top:4px"><button class="btn btn-primary btn-lg btn-block">Enregistrer (4/6)</button></div>`,
      spec: ['Saisie des notes', 'Saisie en série, sans erreur.', ['Champ de 76×48 px, clavier décimal (inputmode)', 'Validation immédiate 0–20 avec message explicite', 'Compteur de progression dans le bouton', 'Barre inférieure masquée en saisie si le clavier est ouvert']] },
    { title: 'Cahier de textes', html: `<div class="chips"><button class="chip-f" aria-pressed="true">6e A</button><button class="chip-f" aria-pressed="false">5e B</button><button class="chip-f" aria-pressed="false">4e A</button></div>
      <div class="list">${li('<i data-lucide="book-open" style="width:20px"></i>', 'Les fractions — suite', 'Mar. 16 déc. · Exercices 4 à 9 p. 52')}${li('<i data-lucide="book-open" style="width:20px"></i>', 'Introduction aux fractions', 'Lun. 15 déc. · Leçon')}</div>
      <button class="btn btn-primary btn-lg btn-block"><i data-lucide="plus"></i>Ajouter une séance</button>`,
      spec: ['Cahier de textes', 'Consigner la séance et les devoirs, visibles par les parents.', ['Puces de classe en tête', 'Entrées datées, les plus récentes en haut', 'Dictée vocale proposée dans le formulaire']] },
    { title: 'Messages', html: `<div class="list">${li('PK', 'Parent de Mukendi K.', 'Bonjour Monsieur, merci pour…', '<span class="badge b-info">1</span>')}${li('DI', 'Direction', 'Conseil de classe jeudi 18 déc.', '<span class="badge b-info">1</span>')}</div>
      <button class="btn btn-secondary btn-block"><i data-lucide="megaphone"></i>Message à toute la classe</button>`,
      spec: ['Messages enseignant', 'Communiquer avec familles et direction.', ['Diffusion à la classe en un geste', 'Horaires de disponibilité affichés aux parents']] }
  ],
  admin: [
    { title: 'Tableau de bord', fab: true, html: `<div class="kpis"><div class="kpi"><div class="k">Élèves inscrits</div><div class="v">1 284</div><div class="d" style="color:var(--c-success)">▲ 32 ce mois</div></div><div class="kpi"><div class="k">Présence du jour</div><div class="v">93 %</div><div class="d" style="color:var(--c-warning)">4 classes sans appel</div></div><div class="kpi"><div class="k">Encaissé (déc.)</div><div class="v">18,4 M</div><div class="d">FC · 71 % de l’objectif</div></div><div class="kpi"><div class="k">Impayés</div><div class="v">212</div><div class="d" style="color:var(--c-danger)">familles</div></div></div>
      <div class="sec-h"><b>Alertes</b><a href="#gabarits">Tout voir</a></div>
      <div class="list">${li('<i data-lucide="alert-triangle" style="width:20px"></i>', 'Appel non fait · 3e C', 'Cours de 8 h · M. Ilunga', '<span class="badge b-warn">8 h</span>')}${li('<i data-lucide="user-x" style="width:20px"></i>', '3 absences consécutives', 'Lukusa N. · 6e A', '<span class="badge b-bad">3 j</span>')}</div>`,
      spec: ['Tableau de bord admin', 'État de l’école d’un coup d’œil, alertes actionnables.', ['4 indicateurs en grille 2×2, texte d’état sous chaque chiffre', 'Alertes triées par urgence, ligne = lien vers l’action', 'FAB « Inscrire un élève »', 'Sur ordinateur : même contenu, barre latérale à la place de la barre inférieure']] },
    { title: 'Élèves', fab: true, html: `<div class="field"><label class="vh" for="q">Rechercher</label><input id="q" placeholder="Nom, matricule ou classe" style="min-height:48px"></div>
      <div class="chips"><button class="chip-f" aria-pressed="true">Toutes classes</button><button class="chip-f" aria-pressed="false">6e A</button><button class="chip-f" aria-pressed="false">Impayés</button></div>
      <div class="list">${students.slice(0, 5).map(([n, m]) => li(n.split(' ').map(w => w[0]).join(''), n, `6e A · ${m}`)).join('')}</div>`,
      spec: ['Liste des élèves', 'Retrouver n’importe quel dossier en moins de 3 touchers.', ['Recherche toujours visible en tête', 'Filtres en puces combinables', 'Lignes de 64 px, matricule en secondaire']] },
    { title: 'Finances', html: `<div class="seg" role="tablist"><button role="tab" aria-selected="true">Ce mois</button><button role="tab" aria-selected="false">Trimestre</button><button role="tab" aria-selected="false">Année</button></div>
      <div class="hero-card"><div class="k">Encaissé en décembre</div><div class="v">18 420 000 FC</div><div style="height:12px;border-radius:6px;background:rgb(255 255 255/.3);margin-top:8px"><div style="width:71%;height:100%;border-radius:6px;background:var(--c-accent)"></div></div><div class="k" style="margin-top:6px">71 % de l’objectif · 26 M FC</div></div>
      <div class="list">${li('<i data-lucide="smartphone" style="width:20px"></i>', 'Mobile money', '842 transactions', '<b>12,1 M</b>')}${li('<i data-lucide="landmark" style="width:20px"></i>', 'Guichet', '311 reçus', '<b>6,3 M</b>')}</div>
      <button class="btn btn-secondary btn-block"><i data-lucide="send"></i>Relancer les 212 familles</button>`,
      spec: ['Finances', 'Suivre les encaissements et relancer.', ['Période en contrôle segmenté', 'Jauge : valeur + pourcentage écrit (pas de graphique seul)', 'Action groupée avec nombre de destinataires dans le libellé']] },
    { title: 'Annonces', html: `<div class="list">${li('<i data-lucide="megaphone" style="width:20px"></i>', 'Fermeture de Noël', 'Envoyée à 1 284 familles · lue 78 %')}${li('<i data-lucide="megaphone" style="width:20px"></i>', 'Réunion des parents', 'Programmée · 17 déc. 7 h 00')}</div>
      <button class="btn btn-primary btn-lg btn-block"><i data-lucide="plus"></i>Nouvelle annonce</button>`,
      spec: ['Annonces', 'Diffuser une information à tout ou partie de l’école.', ['Taux de lecture visible', 'Ciblage par classe, niveau ou rôle', 'Double envoi notification + SMS pour les familles hors ligne']] },
    { title: 'Plus', sheet: true, html: `<p style="margin:0;color:var(--c-ink-3)">La feuille « Plus » regroupe les destinations secondaires.</p>`,
      spec: ['Onglet « Plus » (feuille inférieure)', 'Accéder aux destinations au-delà de 5 sans surcharger la barre.', ['Grille 3 colonnes, tuiles de 84 px', 'Fermeture : glisser vers le bas, toucher le voile, bouton Retour', 'Ordre fixe, personnalisable par l’école']] }
  ]
};

let role = 'parent', tab = 0;
function renderPhone() {
  const R = ROLES[role], S = SCREENS[role][tab];
  const p = $('#phone');
  p.style.setProperty('--role', `var(--c-${R.color})`);
  p.style.setProperty('--role-soft', role === 'teacher' ? 'var(--c-primary-soft)' : `color-mix(in srgb, var(--c-${R.color}) 16%, var(--c-surface))`);
  p.classList.toggle('sheet-open', !!S.sheet);
  const back = tab > 0 && role === 'teacher' && (tab === 1 || tab === 2);
  p.innerHTML = `
    <div class="status" aria-hidden="true"><span>10:24</span><span style="display:flex;gap:6px;align-items:center"><i data-lucide="signal" style="width:16px"></i><i data-lucide="battery-medium" style="width:18px"></i></span></div>
    <div class="appbar">${back ? '<button class="ib" aria-label="Retour" data-goto="0"><i data-lucide="arrow-left"></i></button>' : '<span class="role-dot" aria-hidden="true"></span>'}<h3>${S.title}</h3><button class="ib" aria-label="Rechercher"><i data-lucide="search"></i></button><button class="ib" aria-label="Notifications"><i data-lucide="bell"></i><span class="dot"></span></button></div>
    <div class="screen">${S.html}</div>
    ${S.fab ? `<button class="fab" data-goto="${role === 'teacher' ? 1 : -1}"><i data-lucide="${role === 'teacher' ? 'clipboard-check' : 'user-plus'}"></i>${R.fab}</button>` : ''}
    <nav class="bbar" aria-label="Navigation ${R.label}">${barHTML(R.tabs, tab, true)}</nav>
    <div class="sheet-scrim" data-close></div>
    <div class="sheet" role="dialog" aria-label="Plus"><div class="grab"></div><div class="sheet-grid">${[['calendar-days', 'Calendrier'], ['school', 'Classes'], ['user-round', 'Personnel'], ['file-bar-chart', 'Bulletins'], ['bus', 'Transport'], ['settings', 'Réglages']].map(([i, l]) => `<button><i data-lucide="${i}"></i>${l}</button>`).join('')}</div></div>`;
  $('#screen-spec').innerHTML = `
    <div class="card"><p class="eyebrow" style="color:var(--c-${R.color})">${R.label} · écran ${tab + 1}/5</p><h4 style="font-size:20px;font-family:var(--font-display)">${S.spec[0]}</h4><p style="margin:0 0 12px;color:var(--c-ink-2)">${S.spec[1]}</p><ul>${S.spec[2].map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="card"><h4>Gabarit commun</h4><div class="anat">
      <div><code>status</code><span>barre système · zone sûre haute</span></div>
      <div><code>appbar 56</code><span>titre 20 px + 2 icônes max de 44 px ; « Retour » à gauche sur les écrans de 2e niveau</span></div>
      <div><code>contenu</code><span>marges 16 px, pile verticale espacée de 16 px, défilement unique</span></div>
      <div><code>action</code><span>FAB ou bouton collé en bas, 56 px, dans la zone du pouce</span></div>
      <div><code>bbar 64</code><span>5 destinations du rôle, couleur de rôle sur l’indicateur actif</span></div>
    </div></div>`;
  icons();
}
$('#role-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; role = b.dataset.role; tab = 0; $$('#role-tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); renderPhone(); });
$('#phone').addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { tab = +t.dataset.tab; renderPhone(); return; }
  const g = e.target.closest('[data-goto]'); if (g && +g.dataset.goto >= 0) { tab = +g.dataset.goto; renderPhone(); return; }
  if (e.target.closest('[data-close]')) { tab = 0; renderPhone(); return; }
  const s = e.target.closest('.tg2 button'); if (s) { $$('button', s.parentElement).forEach(x => x.setAttribute('aria-pressed', x === s)); return; }
  if (e.target.closest('#all-present')) { $$('.tg2', $('#phone')).forEach(g => $$('button', g).forEach(x => x.setAttribute('aria-pressed', x.dataset.s === 'P'))); return; }
  const ch = e.target.closest('.chip-f'); if (ch) { $$('.chip-f', ch.parentElement).forEach(x => x.setAttribute('aria-pressed', x === ch)); return; }
  const sg = e.target.closest('.seg button'); if (sg) { $$('button', sg.parentElement).forEach(x => x.setAttribute('aria-selected', x === sg)); }
});
document.addEventListener('click', e => {
  const ch = e.target.closest('#composants .chip-f'); if (ch) $$('.chip-f', ch.parentElement).forEach(x => x.setAttribute('aria-pressed', x === ch));
  const sg = e.target.closest('#composants .seg button'); if (sg) $$('button', sg.parentElement).forEach(x => x.setAttribute('aria-selected', x === sg));
});

/* ---------- Token export ---------- */
let fmt = 'css';
function cssOut() {
  const lines = [];
  Object.entries(T.themes).forEach(([k, th]) => {
    lines.push(`${k === 'standard' ? ':root, ' : ''}[data-theme="${k}"] {`);
    Object.entries(th.colors).forEach(([n, v]) => lines.push(`  --c-${n}: ${v};`));
    lines.push('}');
  });
  lines.push(':root {', `  --font-display: ${T.typography.fontDisplay};`, `  --font-body: ${T.typography.fontBody};`);
  T.typography.scale.forEach(s => lines.push(`  --text-${s.token}: ${s.weight} ${s.size / 16}rem/${s.line / 16}rem var(--font-${s.font});`));
  Object.entries(T.spacing).forEach(([k, v]) => lines.push(`  --${k}: ${v / 16}rem;`));
  Object.entries(T.radius).forEach(([k, v]) => lines.push(`  --radius-${k}: ${v}px;`));
  Object.entries(T.touch).forEach(([k, v]) => lines.push(`  --touch-${k}: ${v}px;`));
  lines.push('}');
  return lines.join('\n');
}
function renderTokens() {
  $('#token-out').textContent = fmt === 'css' ? cssOut() : JSON.stringify(T, null, 2);
}
$('#show-css').onclick = () => { fmt = 'css'; $('#show-css').setAttribute('aria-pressed', true); $('#show-json').setAttribute('aria-pressed', false); renderTokens(); };
$('#show-json').onclick = () => { fmt = 'json'; $('#show-json').setAttribute('aria-pressed', true); $('#show-css').setAttribute('aria-pressed', false); renderTokens(); };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#token-out').textContent); $('#copy').lastChild.textContent = 'Copié'; } catch { const r = document.createRange(); r.selectNodeContents($('#token-out')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#copy').lastChild.textContent = 'Sélectionné'; } setTimeout(() => $('#copy').lastChild.textContent = 'Copier', 1800); };
$('#dl').onclick = () => { const blob = new Blob([$('#token-out').textContent], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fmt === 'css' ? 'oria-tokens.css' : 'oria-tokens.json'; document.body.appendChild(a); a.click(); a.remove(); };

/* ---------- Scrollspy ---------- */
const links = $$('.toc a');
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id)); const a = links.find(l => l.classList.contains('on')); if (a) { const t = $('.toc'); t.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); } } }), { rootMargin: '-40% 0px -55% 0px' });
$$('section.ds').forEach(s => io.observe(s));

applyTheme('standard');
renderPhone();
icons();
})();
