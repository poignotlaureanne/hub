import { firebaseConfig } from './config.js';
const V = 'https://www.gstatic.com/firebasejs/13.5.1/';
const AUTORISE = 'poignotlaureanne@gmail.com', SEUIL = 37500, SEUIL_MAX = 41250;
const MOIS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const $ = id => document.getElementById(id);
const el = (t, p = {}, ...e) => { const n = Object.assign(document.createElement(t), p); n.append(...e); return n; };
const euros = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const jour = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const etat = { taches: [], revenus: {}, com: [] };
let F, db, arrets = [], edition = null, annee = new Date().getFullYear();

const alerte = m => { $('alerte').textContent = m; $('alerte').hidden = !m; };
const agir = async f => { try { await f(); alerte(''); return true; } catch (e) { console.error(e); alerte("L'enregistrement a échoué. Vérifie ta connexion et réessaie."); return false; } };
const total = a => (etat.revenus[a]?.mois || []).reduce((s, x) => s + (Number(x) || 0), 0);

function bilan(a) {
  const t = total(a), reste = SEUIL - t, b = el('div');
  b.append(el('div', { className: 'chiffre', textContent: euros(t) }), el('div', { className: 'meta', textContent: `encaissés en ${a}` }));
  const i = el('i'); i.style.width = Math.max(0, Math.min(100, t / SEUIL * 100)) + '%';
  b.append(el('div', { className: 'barre' }, i));
  if (t > SEUIL_MAX) b.append(el('p', { className: 'danger', textContent: `Seuil majoré de ${euros(SEUIL_MAX)} dépassé : TVA à vérifier sans attendre.` }));
  else if (reste < 0) b.append(el('p', { className: 'danger', textContent: `Seuil de ${euros(SEUIL)} dépassé de ${euros(-reste)} : TVA à prévoir au 1er janvier suivant.` }));
  else b.append(el('p', { className: reste < SEUIL * .15 ? 'attention' : '', textContent: `Encore ${euros(reste)} avant le seuil de TVA de ${euros(SEUIL)}.` }));
  return b;
}
function afficherCA() {
  document.querySelectorAll('.annee-txt').forEach(n => n.textContent = new Date().getFullYear());
  $('resume-ca').replaceChildren(bilan(new Date().getFullYear()));
  $('bilan').replaceChildren(bilan(annee));
  const r = etat.revenus[annee] || {};
  $('mois').replaceChildren(...MOIS.map((m, i) => el('label', {}, m, el('input', { type: 'number', step: '0.01', min: '0', inputMode: 'decimal', value: r.mois?.[i] ?? '' }))));
  $('note-ca').value = r.note || '';
}
function afficherTaches() {
  const l = [...etat.taches].sort((a, b) => (a.fait - b.fait) || (a.cree - b.cree));
  $('taches').replaceChildren(...l.map(t => {
    const c = el('input', { type: 'checkbox', checked: t.fait, ariaLabel: `Terminé : ${t.texte}` });
    c.onchange = () => agir(() => F.updateDoc(F.doc(db, 'taches', t.id), { fait: c.checked }));
    const x = el('button', { className: 'discret', textContent: 'Retirer', ariaLabel: `Retirer : ${t.texte}` });
    x.onclick = () => agir(() => F.deleteDoc(F.doc(db, 'taches', t.id)));
    return el('li', { className: t.fait ? 'fait' : '' }, c, el('span', { className: 'corps', textContent: t.texte }), x);
  }));
  if (!l.length) $('taches').append(el('li', { textContent: 'Aucune priorité pour le moment.' }));
}
function afficherCom() {
  const l = [...etat.com].sort((a, b) => a.date.localeCompare(b.date)), auj = iso(new Date());
  const p = l.filter(c => c.date >= auj && c.etat !== 'Fait').slice(0, 6);
  $('prochaines').replaceChildren(...p.map(c => el('li', {}, el('span', { className: 'corps' }, c.titre, el('div', { className: 'meta', textContent: `${jour(c.date)} · ${c.type} · ${c.etat}` })))));
  if (!p.length) $('prochaines').append(el('li', { textContent: 'Rien de prévu. Ajoute une date dans Communication.' }));
  const v = l.filter(c => $('voir-faits').checked || c.etat !== 'Fait');
  $('liste-com').replaceChildren(...v.map(c => {
    const m = el('button', { textContent: 'Modifier', ariaLabel: `Modifier : ${c.titre}` }); m.onclick = () => editer(c);
    const x = el('button', { textContent: 'Supprimer', ariaLabel: `Supprimer : ${c.titre}` });
    x.onclick = () => { if (x.dataset.sur) return agir(() => F.deleteDoc(F.doc(db, 'communication', c.id))); x.dataset.sur = 1; x.textContent = 'Confirmer la suppression'; };
    const corps = el('div', { className: 'corps' }, el('strong', { textContent: c.titre }), el('div', { className: 'meta', textContent: `${jour(c.date)} · ${c.type} · ${c.etat}${c.date < auj && c.etat !== 'Fait' ? ' · date passée' : ''}` }));
    if (c.texte) corps.append(el('p', { className: 'texte', textContent: c.texte }));
    return el('li', {}, corps, m, x);
  }));
  if (!v.length) $('liste-com').append(el('li', { textContent: 'Aucun élément pour le moment.' }));
}
function editer(c) {
  edition = c?.id || null;
  $('titre-form-com').textContent = c ? 'Modifier' : 'Ajouter'; $('com-annuler').hidden = !c;
  $('com-date').value = c?.date || ''; $('com-type').value = c?.type || 'Newsletter'; $('com-etat').value = c?.etat || 'Idée';
  $('com-titre').value = c?.titre || ''; $('com-texte').value = c?.texte || '';
  if (c) $('com-titre').focus();
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(n => n === b ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'));
  for (const v of ['accueil', 'ca', 'com']) $('vue-' + v).hidden = v !== b.dataset.vue;
});
$('form-tache').onsubmit = async e => { e.preventDefault(); const texte = $('tache-texte').value.trim(); if (!texte) return;
  if (await agir(() => F.addDoc(F.collection(db, 'taches'), { texte, fait: false, cree: Date.now() }))) $('tache-texte').value = ''; };
$('form-ca').onsubmit = async e => { e.preventDefault(); const mois = [...$('mois').querySelectorAll('input')].map(i => i.value === '' ? null : Number(i.value));
  if (await agir(() => F.setDoc(F.doc(db, 'revenus', String(annee)), { mois, note: $('note-ca').value }))) { $('msg-ca').textContent = 'Enregistré.'; setTimeout(() => $('msg-ca').textContent = '', 3000); } };
$('form-com').onsubmit = async e => { e.preventDefault();
  const d = { date: $('com-date').value, type: $('com-type').value, etat: $('com-etat').value, titre: $('com-titre').value.trim(), texte: $('com-texte').value };
  if (await agir(() => edition ? F.setDoc(F.doc(db, 'communication', edition), d) : F.addDoc(F.collection(db, 'communication'), d))) editer(null); };
$('com-annuler').onclick = () => editer(null);
$('voir-faits').onchange = afficherCom;
$('annee').onchange = () => { annee = Number($('annee').value); afficherCA(); };
$('btn-export').onclick = () => {
  const u = URL.createObjectURL(new Blob([JSON.stringify({ taches: etat.taches, revenus: etat.revenus, communication: etat.com }, null, 2)], { type: 'application/json' }));
  el('a', { href: u, download: `sauvegarde-hub-${iso(new Date())}.json` }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
};
$('import').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text()), lot = F.writeBatch(db);
    for (const [c, l] of [['taches', d.taches], ['communication', d.communication]]) for (const { id, ...x } of l || []) lot.set(id ? F.doc(db, c, id) : F.doc(F.collection(db, c)), x);
    for (const [a, r] of Object.entries(d.revenus || {})) lot.set(F.doc(db, 'revenus', a), r);
    await lot.commit(); alerte('');
  } catch (err) { console.error(err); alerte("Ce fichier n'a pas pu être importé."); }
  e.target.value = '';
};
{ const a = new Date().getFullYear(); for (let y = a + 1; y >= 2025; y--) $('annee').append(el('option', { value: y, textContent: y, selected: y === a })); }

function vider() { arrets.forEach(f => f()); arrets = []; etat.taches = []; etat.com = []; etat.revenus = {}; editer(null); afficherTaches(); afficherCom(); afficherCA(); $('app').hidden = true; $('connexion').hidden = false; }
async function demarrer() {
  if (firebaseConfig.apiKey === 'CLE_A_COLLER') { $('msg-connexion').textContent = 'Configuration à terminer.'; return; }
  const [A, B, C] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${V}firebase-${m}.js`)));
  F = C; const app = A.initializeApp(firebaseConfig), auth = B.getAuth(app); db = C.getFirestore(app); auth.languageCode = 'fr';
  const refus = `Ce compte n'a pas accès au hub.`; let message = '';
  B.onAuthStateChanged(auth, u => {
    if (u && u.email !== AUTORISE) { message = refus; B.signOut(auth); return; }
    vider(); $('btn-connexion').disabled = false; $('msg-connexion').textContent = message; message = '';
    if (!u) return;
    $('connexion').hidden = true; $('app').hidden = false;
    const ko = e => { console.error(e); alerte("Les données n'ont pas pu être chargées."); };
    const liste = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
    arrets = [
      C.onSnapshot(C.collection(db, 'taches'), s => { etat.taches = liste(s); afficherTaches(); }, ko),
      C.onSnapshot(C.collection(db, 'communication'), s => { etat.com = liste(s); afficherCom(); }, ko),
      C.onSnapshot(C.collection(db, 'revenus'), s => { etat.revenus = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); afficherCA(); }, ko)
    ];
  });
  $('btn-connexion').onclick = async () => {
    const p = new B.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await B.signInWithPopup(auth, p); } catch (e) { console.error(e); if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') $('msg-connexion').textContent = "La connexion n'a pas abouti. Autorise les fenêtres de ce site, puis réessaie."; }
  };
  $('btn-sortie').onclick = () => B.signOut(auth);
}
demarrer().catch(e => { console.error(e); $('msg-connexion').textContent = 'Le hub ne répond pas. Recharge la page.'; });
