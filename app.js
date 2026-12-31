import { firebaseConfig } from './config.js';
import { HUB, GROUPS, categories } from './categories.js';
import { analyser, charger, cle, dossier, nomFichier, ouvrir } from './factures.js';

const V = 'https://www.gstatic.com/firebasejs/13.5.1/';
const AUTORISE = 'poignotlaureanne@gmail.com', SEUIL = 37500, SEUIL_MAX = 41250;
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const TYPES = ['Newsletter', 'Publication', 'Publicité', 'Webinaire', 'Groupe'], ETATS = ['Idée', 'À rédiger', 'Prêt', 'Fait'];
const ICONES = {
  accueil: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  taches: 'm3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8',
  communication: 'm3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6',
  revenus: 'M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3',
  formations: 'M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
  eleves: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  administratif: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8',
  maison: 'M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z',
  loisirs: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
  factures: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1ZM16 8H8M16 12H8M13 16H8',
  recettes: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15A2.5 2.5 0 0 0 6.5 22H20v-5M9 7h6M9 11h6',
  reglages: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4',
  menu: 'M4 6h16M4 12h16M4 18h16', chercher: 'm21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0', plus: 'M12 5v14M5 12h14', x: 'M18 6 6 18M6 6l12 12', ok: 'M20 6 9 17l-5-5', bas: 'm6 9 6 6 6-6',
  sortie: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  epingle: 'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'
};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (n, t = 18, c = '') => `<svg class="ico ${c}" width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[n] || ''}"/></svg>`;
const logo = h => `<span class="logo" role="img" aria-label="${esc(HUB.name)} hub" style="gap:${Math.round(h * .3)}px"><svg width="${h}" height="${h}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="${HUB.color}"/><text x="50" y="50" dy=".35em" text-anchor="middle" fill="#fff" font-size="60" font-weight="700">${HUB.letter}</text></svg><span aria-hidden="true" style="font-size:${Math.round(h * .82)}px">${esc(HUB.name)}<span>hub</span></span></span>`;
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const euros = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const auj = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
const ecart = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5);
const dateCourte = d => new Date(d + 'T00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(d.slice(0, 4) === auj().slice(0, 4) ? { weekday: 'short' } : { year: 'numeric' }) });
const echeance = d => { const n = ecart(auj(), d); return n < 0 ? `En retard de ${-n} jour${n < -1 ? 's' : ''}` : n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : dateCourte(d); };
const relatif = t => { const n = ecart(new Date(t || Date.now()).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' }), auj()); return n <= 0 ? "Aujourd'hui" : n === 1 ? 'Hier' : `Il y a ${n} j`; };
const cat = s => categories.find(c => c.slug === s);
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* reste valable pour la session */ } };

const E = { items: [], com: [], factures: [], recettes: [], declare: {}, charges: {}, mesures: {}, revenus: {}, pins: [], pret: 0 };
let F, db, user, sortir, arrets = [], replie = lire('hub_replie', false), fermes = lire('hub_fermes', []), tiroir = false, sale = false, enAttente = false;

const alerte = m => { $('#alerte').textContent = m; $('#alerte').hidden = !m; if (m) setTimeout(() => $('#alerte').hidden = true, 6000); };
const agir = async f => { try { await f(); return true; } catch (e) { console.error(e); alerte("L'enregistrement a échoué. Vérifie ta connexion et réessaie."); return false; } };
const ref = (c, id) => F.doc(db, c, id);
const route = () => { const [p, q] = location.hash.replace(/^#\/?/, '').split('?'); return { page: p || 'accueil', q: new URLSearchParams(q) }; };
const aller = h => { sale = false; if (location.hash === h) dessiner(); else location.hash = h; };

const aFaire = () => {
  const j = auj();
  return [
    ...E.items.filter(i => i.kind === 'tache' && !i.done && i.due && i.due <= j && cat(i.cat)).map(i => ({ cat: i.cat, titre: i.title, due: i.due, href: `#/${i.cat}?i=${i.id}` })),
    ...E.com.filter(c => c.etat !== 'Fait' && c.date <= j).map(c => ({ cat: 'communication', titre: c.titre, due: c.date, href: `#/communication?i=${c.id}` }))
  ].sort((a, b) => a.due.localeCompare(b.due));
};
const optionsCat = s => `<option value="taches"${s === 'taches' ? ' selected' : ''}>Sans catégorie</option>` + GROUPS.map(g => `<optgroup label="${g}">${categories.filter(c => c.group === g && !c.top).map(c => `<option value="${c.slug}"${c.slug === s ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
const options = (l, v) => l.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
const enTete = (c, droite = '') => `<header class="page-head"><div class="titre"><h1>${esc(c.name)}</h1><span class="page-sub">${esc(c.sub)}</span></div>${droite ? `<div class="page-actions">${droite}</div>` : ''}</header>`;
const onglets = (l, actif) => `<nav class="hub-tabs" aria-label="Parties de la page">${l.map(([id, n, h]) => `<a href="${h}"${id === actif ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const supprimer = (a, id) => `<details><summary class="btn btn-ghost" style="width:fit-content">Supprimer</summary><div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px"><span class="muted" style="flex:1 1 160px">La suppression est définitive.</span><button type="button" class="btn" style="background:#B42318;height:40px" data-a="${a}" data-id="${esc(id)}">Supprimer</button></div></details>`;
const fiche = (nom, retour, html) => `<button type="button" class="duo-veil" aria-label="Fermer la fiche" data-a="aller" data-h="${retour}"></button><aside class="duo-side open" aria-label="${esc(nom)}"><button type="button" class="duo-x" aria-label="Fermer" data-a="aller" data-h="${retour}">${ico('x', 20)}</button>${html}</aside>`;
const vide = (t, s) => `<div class="empty"><strong style="font-size:15px">${t}</strong><span class="muted">${s}</span></div>`;
const noter = (c = 'taches', kind) => `<form class="nt" data-f="noter" data-kind="${kind || 'tache'}">
  <div class="nt-champ"><input name="title" maxlength="300" required placeholder="${kind === 'note' ? 'Noter une idée, une information…' : 'Noter une tâche…'}" aria-label="${kind === 'note' ? 'Nouvelle note' : 'Nouvelle tâche'}" autocomplete="off" enterkeyhint="done"><button class="btn">Noter</button></div>
  <div class="nt-choix">${kind ? '' : `<button type="button" class="duo-chip" data-a="genre" data-k="tache" aria-pressed="true">Tâche</button><button type="button" class="duo-chip" data-a="genre" data-k="note" aria-pressed="false">Note</button>`}
  <select class="duo-chip" name="cat" aria-label="Catégorie">${optionsCat(c)}</select>${kind === 'note' ? '' : `<label class="duo-chip nt-date">Pour le<input type="date" name="due"></label>`}<span role="status" class="muted"></span></div></form>`;

function pageAccueil() {
  const t = aFaire(), j = auj(), N = ['', 'Une chose', 'Deux choses', 'Trois choses', 'Quatre choses', 'Cinq choses', 'Six choses', 'Sept choses', 'Huit choses', 'Neuf choses'];
  const ouv = E.items.filter(i => i.kind === 'tache' && !i.done), sem = ouv.filter(i => i.due > j && ecart(j, i.due) <= 7).length;
  const suite = [...ouv.filter(i => i.due > j).map(i => ({ cat: i.cat, t: i.title, d: i.due, id: i.id })), ...E.com.filter(c => c.etat !== 'Fait' && c.date > j).map(c => ({ cat: 'communication', t: c.titre, d: c.date, id: c.id }))].sort((a, b) => a.d.localeCompare(b.d)).slice(0, 5);
  const a = Number(j.slice(0, 4)), tot = total(a), l = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });
  return `<div class="home"><section aria-labelledby="todo" class="colonne"><header style="display:flex;flex-direction:column;gap:4px"><span class="page-sub">${l[0].toUpperCase() + l.slice(1)}</span><h1 id="todo">${t.length ? `${N[t.length] || t.length + ' choses'} à faire` : "Rien ne t'attend"}</h1></header>${noter()}
  ${t.length ? `<ul class="home-todo">${t.map(x => `<li><div class="home-todo-t"><b>${esc(x.titre)}</b><span class="${x.due < j ? 'neg' : 'muted'}">${echeance(x.due)}</span></div><span class="home-cat">${ico(cat(x.cat).icon, 16)}${esc(cat(x.cat).name)}</span><a href="${x.href}" class="home-go">Ouvrir</a></li>`).join('')}</ul>` : ''}</section>
  <div class="home-side"><section class="home-figs" aria-label="Chiffres clés"><a href="#/revenus"><span class="small muted">Encaissé en ${a}</span><strong>${euros(tot)}</strong><span class="small ${tot > SEUIL ? 'neg' : 'muted'}">${tot > SEUIL ? 'seuil de TVA dépassé' : `${euros(SEUIL - tot)} avant le seuil de TVA`}</span></a><a href="#/taches"><span class="small muted">Tâches ouvertes</span><strong>${ouv.length}</strong><span class="small muted">${sem ? `dont ${sem} dans les 7 jours` : 'aucune dans les 7 jours'}</span></a></section>
  ${suite.length ? `<section style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:16px">À venir</h2><div class="list">${suite.map(x => `<a href="#/${x.cat}?i=${x.id}" class="row" style="padding:10px 0;flex-wrap:nowrap">${ico(cat(x.cat)?.icon, 16)}<span style="flex:1;min-width:0">${esc(x.t)}</span><span class="small muted" style="white-space:nowrap">${echeance(x.d)}</span></a>`).join('')}</div></section>` : ''}</div></div>`;
}
function pageItems(c, q) {
  const choisi = E.items.find(i => i.id === q.get('i')), kind = choisi?.kind || (q.get('tab') === 'notes' ? 'note' : 'tache'), j = auj(), tout = c.slug === 'taches';
  const l = E.items.filter(i => i.kind === kind && (tout || i.cat === c.slug) && (!i.done || Date.now() - (i.doneAt || 0) < 30 * 864e5)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || b.createdAt - a.createdAt);
  const retour = `#/${c.slug}${kind === 'note' ? '?tab=notes' : ''}`;
  const ligne = i => `<li class="it${i.done ? ' done' : ''}"${choisi?.id === i.id ? ' aria-current="true"' : ''}>${kind === 'tache' ? `<button type="button" class="tick" aria-pressed="${!!i.done}" aria-label="${i.done ? 'Rouvrir' : 'Terminer'} : ${esc(i.title)}" data-a="cocher" data-id="${i.id}">${ico('ok', 14)}</button>` : ''}<a href="#/${c.slug}?i=${i.id}" class="it-t"><b>${esc(i.title)}</b>${i.body ? `<span class="it-body">${esc(i.body)}</span>` : ''}</a>${tout && i.cat !== 'taches' && cat(i.cat) ? `<span class="it-cat">${ico(cat(i.cat).icon, 14)}${esc(cat(i.cat).name)}</span>` : ''}<span class="it-d ${!i.done && i.due && i.due < j ? 'neg' : 'muted'}">${kind === 'note' ? relatif(i.createdAt) : i.due ? echeance(i.due) : ''}</span></li>`;
  const ouv = l.filter(i => !i.done), faits = l.filter(i => i.done);
  return enTete(c, onglets([['tache', 'Tâches', `#/${c.slug}`], ['note', 'Notes', `#/${c.slug}?tab=notes`]], kind)) + `<div class="${choisi ? 'duo' : ''}"><section class="duo-list" style="gap:24px">${noter(c.slug, kind)}${ouv.length ? `<ul class="its">${ouv.map(ligne).join('')}</ul>` : kind === 'note' ? vide("Aucune note pour l'instant", 'Écris la première juste au-dessus.') : vide('Rien à faire ici', 'Une nouvelle tâche se note juste au-dessus.')}${faits.length ? `<details class="fold"><summary>Terminées ces 30 derniers jours (${faits.length})</summary><ul class="its">${faits.map(ligne).join('')}</ul></details>` : ''}</section>
  ${choisi ? fiche(choisi.title, retour, `<form class="it-form" data-f="item" data-id="${choisi.id}" data-kind="${kind}"><div class="field"><label for="f1">${kind === 'note' ? 'Note' : 'Tâche'}</label><input id="f1" name="title" value="${esc(choisi.title)}" required maxlength="300"></div><div class="field"><label for="f2">Détails</label><textarea id="f2" name="body" rows="8" maxlength="20000">${esc(choisi.body)}</textarea></div>${kind === 'tache' ? `<div class="field"><label for="f3">Pour le</label><input id="f3" name="due" type="date" value="${esc(choisi.due)}"></div>` : ''}<div class="field"><label for="f4">Catégorie</label><select id="f4" name="cat">${optionsCat(choisi.cat)}</select></div><button class="btn">Enregistrer</button></form>${supprimer('suppr-item', choisi.id)}`) : ''}</div>`;
}
function pageCom(c, q) {
  const id = q.get('i'), nouveau = id === 'nouveau', x = E.com.find(k => k.id === id), fait = x ? x.etat === 'Fait' : q.get('tab') === 'fait', type = q.get('type'), j = auj();
  const base = `#/communication${fait ? '?tab=fait' : ''}`, lien = o => { const p = new URLSearchParams({ ...(fait && { tab: 'fait' }), ...(type && { type }), ...o }); return `#/communication?${p}`; };
  const l = E.com.filter(k => (k.etat === 'Fait') === fait && (!type || k.type === type)).sort((a, b) => fait ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
  const v = x || { date: '', type: type || 'Newsletter', etat: 'Idée', titre: '', texte: '' };
  return enTete(c, onglets([['avenir', 'À venir', '#/communication'], ['fait', 'Fait', '#/communication?tab=fait']], fait ? 'fait' : 'avenir') + `<a class="btn" style="height:36px;font-size:14px" href="${lien({ i: 'nouveau' })}">${ico('plus', 16)}Ajouter</a>`) + `<div class="${x || nouveau ? 'duo' : ''}"><section class="duo-list"><div class="duo-filters"><nav aria-label="Type"><a class="duo-chip" href="${base}"${type ? '' : ' aria-current="true"'}>Tous</a>${TYPES.map(t => `<a class="duo-chip" href="#/communication?${new URLSearchParams({ ...(fait && { tab: 'fait' }), type: t })}"${t === type ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</nav></div>
  ${l.length ? `<table class="duo-table"><thead><tr><th>Titre</th><th class="etat">État</th><th>Date</th></tr></thead><tbody>${l.map(k => `<tr aria-selected="${k.id === id}"><td><a href="${lien({ i: k.id })}" class="duo-cover"><span><b>${esc(k.titre)}</b><span class="duo-sub">${esc(k.type)}</span></span></a></td><td class="etat">${esc(k.etat)}</td><td class="${!fait && k.date < j ? 'neg' : ''}">${fait ? dateCourte(k.date) : echeance(k.date)}</td></tr>`).join('')}</tbody></table>` : fait ? vide('Rien de terminé ici', 'Ce que tu passes à « Fait » se range dans cette liste.') : vide('Rien de prévu', 'Ajoute ta prochaine newsletter ou publication avec le bouton « Ajouter ».')}</section>
  ${x || nouveau ? fiche(x?.titre || 'Nouvel élément', lien({}), `<form class="it-form" data-f="com" data-id="${x ? x.id : ''}"><div class="field"><label for="c1">Titre</label><input id="c1" name="titre" value="${esc(v.titre)}" required maxlength="200"></div><div class="field"><label for="c2">Date</label><input id="c2" type="date" name="date" value="${esc(v.date)}" required></div><div class="field"><label for="c3">Type</label><select id="c3" name="type">${options(TYPES, v.type)}</select></div><div class="field"><label for="c4">État</label><select id="c4" name="etat">${options(ETATS, v.etat)}</select></div><div class="field"><label for="c5">Texte ou notes</label><textarea id="c5" name="texte" rows="10" maxlength="20000">${esc(v.texte)}</textarea></div><button class="btn">Enregistrer</button></form>${x ? supprimer('suppr-com', x.id) : ''}`) : ''}</div>`;
}
const arr = n => Math.round(n * 100) / 100, cleMois = (a, i) => `${a}-${String(i + 1).padStart(2, '0')}`;
/** Encaissements par mois : le livre de recettes s'il existe pour l'année, sinon les montants saisis. */
const caMois = a => { const l = E.recettes.filter(x => x.date.startsWith(String(a))); return MOIS.map((_, i) => l.length ? arr(l.filter(x => x.date.startsWith(cleMois(a, i))).reduce((t, x) => t + x.montant, 0)) : Number(E.revenus[a]?.mois?.[i]) || 0); };
const total = a => arr(caMois(a).reduce((t, x) => t + x, 0));
const FAMILLES = [['Numérologie', /num[ée]rolog/], ['Groupes', /groupe/], ['Animaux guides et totems', /guides|totem/], ['Énergétique animaux', /[ée]nerg[ée]tique animaux/], ['8 rituels énergétiques', /rituels/], ['Soins énergétiques', /soins/], ['Développement personnel', /perso/], ['Communication animale', /comm/], ['Coaching animaux', /coaching/]];
const famille = x => { const t = `${x.produit || x.offre || ''}`.toLowerCase(); return FAMILLES.find(([, re]) => re.test(t))?.[0] || 'Autres prestations'; };
const grouper = (l, f) => { const m = new Map(); l.forEach(x => { const k = f(x), v = m.get(k) || { nom: k, n: 0, t: 0 }; v.n++; v.t += x.montant; m.set(k, v); }); return [...m.values()].map(v => ({ ...v, t: arr(v.t) })).sort((x, y) => y.t - x.t); };
const barres = (l, unite, part = true) => { const max = Math.max(...l.map(x => x.t), 1), tt = l.reduce((t, x) => t + x.t, 0) || 1; return `<div class="hbars">${l.map(x => `<div><span>${esc(x.nom)}</span><b>${euros(x.t)}</b><i><u style="width:${Math.max(1, x.t / max * 100)}%"></u></i><small class="muted">${x.n} ${unite}${x.n > 1 ? 's' : ''}${part ? `, ${Math.round(x.t / tt * 100)} %` : ''}</small></div>`).join('')}</div>`; };
const chiffre = (nom, val, sous = '', cl = '') => `<div><span class="muted">${nom}</span><strong class="${cl}">${val}</strong><span class="muted">${sous}</span></div>`;
const entier = n => Number(n).toLocaleString('fr-FR');
const CH = [['stripe', 'Stripe'], ['paypal', 'PayPal'], ['pub', 'Publicité'], ['urssaf', 'Urssaf'], ['autres', 'Autres']];
const ME = [['contacts', 'Nouveaux contacts'], ['envois', 'Emails envoyés'], ['ouvertures', 'Ouvertures'], ['clics', 'Clics'], ['facebook', 'Abonnés Facebook'], ['instagram', 'Abonnés Instagram']];
function pageRevenus(c, q) {
  const an = Number(auj().slice(0, 4)), a = Number(q.get('annee')) || an, iMois = a === an ? Number(auj().slice(5, 7)) - 1 : 11, m = caMois(a), av = caMois(a - 1), t = total(a), tAv = total(a - 1), reste = arr(SEUIL - t);
  const ans = [...new Set([an + 1, an, an - 1, ...Object.keys(E.revenus).map(Number), ...E.recettes.map(x => Number(x.date.slice(0, 4)))])].sort((x, y) => y - x), l = E.recettes.filter(x => x.date.startsWith(String(a))), ventes = l.filter(x => x.montant > 0), remb = l.filter(x => x.montant < 0), brut = arr(ventes.reduce((s, x) => s + x.montant, 0)), rTot = arr(-remb.reduce((s, x) => s + x.montant, 0));
  const ch = MOIS.map((_, i) => E.charges[cleMois(a, i)] || {}), somCh = k => arr(ch.reduce((s, x) => s + (Number(x[k]) || 0), 0)), totCh = arr(CH.reduce((s, [k]) => s + somCh(k), 0)), chM = i => arr(CH.reduce((s, [k]) => s + (Number(ch[i][k]) || 0), 0));
  const me = MOIS.map((_, i) => E.mesures[cleMois(a, i)] || {}), aMe = me.some(x => ME.some(([k]) => x[k] != null)), aCh = totCh > 0;
  const cli = grouper(ventes, x => norm(x.client).trim()), nomCli = k => ventes.find(x => norm(x.client).trim() === k)?.client || k, fid = cli.filter(x => x.n > 1).length, max = Math.max(...m, ...av, 1), proj = a === an && iMois > 0 && iMois < 11 ? arr(t / (iMois + Number(auj().slice(8)) / 31) * 12) : null;
  const manque = []; if (a <= an) { const vus = MOIS.map((_, i) => i).filter(i => i <= iMois && m[i]); const nomme = l => l.map(i => MOIS[i]).join(', '); for (const [k, n] of CH.slice(0, 4)) { const v = vus.filter(i => ch[i][k] == null); if (v.length) manque.push(`${n} : ${nomme(v)}`); } for (const [k, n] of ME) { const v = vus.filter(i => me[i][k] == null); if (v.length) manque.push(`${n} : ${nomme(v)}`); } }
  const tableau = (cles, src, nom) => `<form data-f="${nom}" data-annee="${a}"><div class="tscroll"><table class="grille"><thead><tr><th>Mois</th>${cles.map(([, n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>${MOIS.map((x, i) => `<tr><td>${x}</td>${cles.map(([k, n]) => `<td><input name="${k}-${i}" type="number" min="0" step="0.01" inputmode="decimal" aria-label="${n}, ${x}" value="${src[i][k] ?? ''}"></td>`).join('')}</tr>`).join('')}</tbody></table></div><button class="btn" style="margin-top:12px">Enregistrer</button></form>`;
  return enTete(c, onglets(ans.slice(0, 4).map(y => [y, y, `#/revenus?annee=${y}`]), a)) + `<div class="figs six">${chiffre(`Encaissé en ${a}`, euros(t), tAv ? `${euros(tAv)} en ${a - 1}` : 'remboursements déduits')}${chiffre(aCh ? 'Reste après charges' : 'Charges', aCh ? euros(arr(t - totCh)) : 'À remplir', aCh ? `${euros(totCh)} de charges connues` : '')}${chiffre(reste < 0 ? 'Au-dessus du seuil' : 'Avant le seuil de TVA', euros(Math.abs(reste)), `seuil de ${euros(SEUIL)}`, reste < 0 ? 'neg' : reste < SEUIL * .15 ? 'due' : '')}${l.length ? chiffre('Paiements reçus', entier(ventes.length), `${euros(arr(brut / (ventes.length || 1)))} en moyenne`) + chiffre('Clientes', entier(cli.length), `${fid} avec plusieurs paiements`) + chiffre('Remboursé', euros(rTot), `${remb.length} remboursement${remb.length > 1 ? 's' : ''}, ${(rTot / (brut || 1) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`) : ''}</div>
  <div><div class="jauge" role="img" aria-label="${Math.round(t / SEUIL * 100)} % du seuil de TVA"><i style="width:${Math.min(100, Math.max(0, t / SEUIL * 100))}%"></i></div><p class="muted small" style="margin:6px 0 0">${Math.round(t / SEUIL * 100)} % du seuil de TVA${proj ? `. À ce rythme, ${euros(Math.round(proj))} sur l'année` : ''}.${t > SEUIL_MAX ? ` <span class="neg">Seuil majoré de ${euros(SEUIL_MAX)} dépassé : vérifie la TVA sans attendre.</span>` : ''}</p></div>
  <section class="panel"><h2>Encaissé par mois</h2><span class="muted small"><i class="puce"></i>${a} <i class="puce av"></i>${a - 1}</span><div class="mbars duo-an" style="height:190px">${m.map((x, i) => `<a title="${MOIS[i]} : ${euros(x)} en ${a}, ${euros(av[i])} en ${a - 1}"><span><i style="height:${Math.max(0, Math.round(av[i] / max * 140))}px"></i><i class="cour" style="height:${Math.max(0, Math.round(x / max * 140))}px"></i></span>${MOIS[i]}</a>`).join('')}</div></section>
  ${l.length ? `<div class="deux"><section class="panel"><h2>Ce qui se vend</h2>${barres(grouper(ventes, famille), 'paiement')}</section><section class="panel"><h2>Moyens de paiement</h2>${barres(grouper(ventes, x => ({ STRIPE: 'Stripe', PAYPAL: 'PayPal', VIREMENT: 'Virement', 'EN LIGNE': 'En ligne, à préciser' })[x.paiement] || x.paiement), 'paiement')}<h2 style="margin-top:12px">Meilleures clientes</h2>${barres(cli.slice(0, 5).map(x => ({ ...x, nom: nomCli(x.nom) })), 'paiement', false)}</section></div>` : ''}
  <section class="panel"><h2>Ce qu'il te reste</h2>${aCh ? `<div class="tscroll"><table class="grille lire"><thead><tr><th>Mois</th><th>Encaissé</th>${CH.map(([, n]) => `<th>${n}</th>`).join('')}<th>Reste</th></tr></thead><tbody>${MOIS.map((x, i) => m[i] || chM(i) ? `<tr><td>${x}</td><td>${euros(m[i])}</td>${CH.map(([k]) => `<td class="muted">${ch[i][k] == null ? '' : euros(ch[i][k])}</td>`).join('')}<td><b class="${m[i] - chM(i) < 0 ? 'neg' : ''}">${euros(arr(m[i] - chM(i)))}</b></td></tr>` : '').join('')}<tr class="tot"><td>Total</td><td>${euros(t)}</td>${CH.map(([k]) => `<td>${euros(somCh(k))}</td>`).join('')}<td>${euros(arr(t - totCh))}</td></tr></tbody></table></div>` : '<span class="muted">Ajoute tes charges pour voir ce qu\'il te reste vraiment chaque mois.</span>'}<details class="fold"><summary>Modifier les charges</summary>${tableau(CH, ch, 'charges')}</details></section>
  <section class="panel"><h2>Publicité et audience</h2>${aMe || somCh('pub') ? `<div class="tscroll"><table class="grille lire"><thead><tr><th>Mois</th><th>Publicité</th><th>Nouveaux contacts</th><th>Coût par contact</th><th>Emails envoyés</th><th>Ouverts</th><th>Clics</th><th>Facebook</th><th>Instagram</th></tr></thead><tbody>${MOIS.map((x, i) => { const z = me[i], p = ch[i].pub; if (p == null && !ME.some(([k]) => z[k] != null)) return ''; const v = k => z[k] == null ? '' : entier(z[k]), pc = k => z[k] == null || !z.envois ? '' : `${(z[k] / z.envois * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`; return `<tr><td>${x}</td><td>${p == null ? '' : euros(p)}</td><td>${v('contacts')}</td><td>${p && z.contacts ? euros(arr(p / z.contacts)) : ''}</td><td>${v('envois')}</td><td>${pc('ouvertures')}</td><td>${pc('clics')}</td><td>${v('facebook')}</td><td>${v('instagram')}</td></tr>`; }).join('')}</tbody></table></div>` : '<span class="muted">Aucun chiffre pour cette année.</span>'}<details class="fold"><summary>Modifier l'audience</summary>${tableau(ME, me, 'mesures')}</details></section>
  ${manque.length ? `<details class="fold"><summary>Données manquantes (${manque.length})</summary><ul class="muted" style="margin:0;padding-left:18px">${manque.map(x => `<li>${x}</li>`).join('')}</ul></details>` : ''}
  ${l.length ? '' : `<details class="fold"><summary>Saisir les encaissements de ${a}</summary><form class="panel" data-f="revenus" data-annee="${a}"><div class="mois">${MOIS.map((x, i) => `<div class="field"><label for="m${i}">${x}</label><input id="m${i}" name="m${i}" type="number" min="0" step="0.01" inputmode="decimal" value="${E.revenus[a]?.mois?.[i] ?? ''}"></div>`).join('')}</div><div class="field" style="flex:none"><label for="note">Note</label><textarea id="note" name="note" maxlength="2000">${esc(E.revenus[a]?.note)}</textarea></div><button class="btn" style="align-self:flex-start">Enregistrer</button></form></details>`}
  <p class="muted small" style="margin:0">Un paiement en 3 fois compte pour 3 paiements. « Ce qui se vend » est calculé avant remboursement. Les contacts désinscrits restent comptés, les contacts supprimés non. Seuils de TVA : ${euros(SEUIL)} et ${euros(SEUIL_MAX)}, à revérifier chaque année sur impots.gouv.fr.</p>`;
}
let travail = '';
const signe = f => `${f.type === 'remboursement' ? 'Remboursement' : 'Facture'} ${esc(f.num)}`;
function filtreFactures(q) {
  const ans = [...new Set(E.factures.map(f => f.date.slice(0, 4)))].sort().reverse(), a = q.get('annee') || ans[0] || auj().slice(0, 4), m = q.get('mois') || '';
  const an = E.factures.filter(f => f.date.startsWith(a));
  return { ans, a, m, an, l: an.filter(f => !m || f.date.slice(5, 7) === m).sort((x, y) => y.date.localeCompare(x.date) || y.num.localeCompare(x.num, 'fr', { numeric: true })) };
}
function pageFactures(c, q) {
  const { ans, a, m, an, l } = filtreFactures(q), x = E.factures.find(f => f.id === q.get('i')), base = `#/factures?annee=${a}${m ? `&mois=${m}` : ''}`, rest = l.filter(f => !f.transmise).length;
  const n = an.filter(f => /^\d+$/.test(f.num) && f.type !== 'remboursement').map(f => +f.num).sort((p, s) => p - s), trous = []; for (let i = 1; i < n.length; i++) for (let k = n[i - 1] + 1; k < n[i] && trous.length < 40; k++) trous.push(k);
  return enTete(c, ans.length ? onglets(ans.map(y => [y, y, `#/factures?annee=${y}`]), a) : '') + `<section class="panel"><h2>Ajouter des factures</h2><span class="muted">Claude récupère les factures dans system.io et les range ici, une par une. Tu peux aussi ajouter toi-même une facture PDF, par exemple une facture manuelle.</span><input type="file" id="import-factures" multiple accept=".pdf,application/pdf" aria-label="Factures à ajouter"${travail ? ' disabled' : ''}><span id="msg-factures" role="status">${esc(travail)}</span></section>
  ${!E.factures.length ? vide("Aucune facture pour l'instant", 'Elles arrivent ici au fil des contrôles de Claude.') : `<div class="figs"><div><span class="muted">${m ? MOIS[m - 1] + ' ' + a : a}</span><strong>${euros(l.reduce((t, f) => t + f.montant, 0))}</strong><span class="muted">${l.length} document${l.length > 1 ? 's' : ''}</span></div><div><span class="muted">À transmettre</span><strong>${rest}</strong><span class="muted">${l.length - rest} déjà transmis</span></div></div>
  <div class="duo-filters"><nav aria-label="Mois"><a class="duo-chip" href="#/factures?annee=${a}"${m ? '' : ' aria-current="true"'}>Toute l'année</a>${MOIS.map((nom, i) => { const k = String(i + 1).padStart(2, '0'), nb = an.filter(f => f.date.slice(5, 7) === k).length; return nb ? `<a class="duo-chip" href="#/factures?annee=${a}&mois=${k}"${m === k ? ' aria-current="true"' : ''}>${nom} <span>${nb}</span></a>` : ''; }).join('')}</nav></div>
  <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn" data-a="zip"${travail ? ' disabled' : ''}>Télécharger ${m ? 'ce mois' : "l'année"} (ZIP)</button><button type="button" class="btn btn-line" data-a="csv">Liste (CSV)</button>${rest ? `<button type="button" class="btn btn-line" data-a="transmises">Marquer ${rest > 1 ? `les ${rest}` : 'la facture'} comme transmise${rest > 1 ? 's' : ''}</button>` : ''}</div>
  ${trous.length ? `<details class="fold"><summary>Numéros absents en ${a} (${trous.length}${trous.length === 40 ? ' ou plus' : ''})</summary><p class="muted">${trous.join(', ')}</p></details>` : ''}
  <div class="${x ? 'duo' : ''}"><section class="duo-list"><table class="duo-table"><thead><tr><th>Facture</th><th class="etat">État</th><th>Date</th><th>Montant</th></tr></thead><tbody>${l.map(f => `<tr aria-selected="${f.id === x?.id}"><td><a class="duo-cover" href="${base}&i=${f.id}"><span><b>${esc(f.client)}</b><span class="duo-sub">${signe(f)} · ${esc(f.offre)}</span></span></a></td><td class="etat ${f.transmise ? 'pos' : 'muted'}">${f.transmise ? 'Transmise' : 'À transmettre'}</td><td>${f.date.slice(8)}/${f.date.slice(5, 7)}</td><td class="${f.montant < 0 ? 'neg' : ''}">${euros(f.montant)}</td></tr>`).join('')}</tbody></table></section>
  ${x ? fiche(signe(x), base, `<div class="duo-h"><div><h2>${esc(x.client)}</h2><span class="muted">${signe(x)}</span></div><strong>${euros(x.montant)}</strong></div><dl class="duo-dl"><div><dt>Date</dt><dd>${dateCourte(x.date)}</dd></div><div><dt>Offre</dt><dd>${esc(x.offre)}</dd></div><div><dt>Classement</dt><dd>${esc(dossier(x))}</dd></div><div><dt>Transmise</dt><dd>${x.transmise ? `le ${dateCourte(x.transmise)}` : 'Non'}</dd></div></dl><button type="button" class="btn" style="justify-content:center" data-a="pdf" data-id="${x.id}">Télécharger le PDF</button><button type="button" class="btn btn-line" style="justify-content:center" data-a="transmise" data-id="${x.id}">${x.transmise ? 'Remettre à transmettre' : 'Marquer comme transmise'}</button>`) : ''}</div>`}`;
}
const telecharger = (contenu, nom, type) => { const u = URL.createObjectURL(new Blob([contenu], { type })), a = Object.assign(document.createElement('a'), { href: u, download: nom }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
const etape = m => { travail = m; if ($('#msg-factures')) $('#msg-factures').textContent = m; };
const parLots = async (l, n, f) => { for (let i = 0; i < l.length; i += n) await f(l.slice(i, i + n), i); };
const octetsPdf = async id => { const d = await F.getDoc(ref('factures_pdf', id)); if (!d.exists()) throw new Error('PDF absent : ' + id); return d.data().pdf.toUint8Array(); };
async function importerFactures(fichiers) {
  let bilan = '';
  try {
    etape('Lecture du fichier…');
    const l = await ouvrir(fichiers), deja = new Set(E.factures.map(f => f.id)), nouv = []; let vues = 0, ko = 0;
    for (const [i, x] of l.entries()) {
      if (i % 10 === 0) { etape(`Lecture des factures : ${i} sur ${l.length}`); await new Promise(r => setTimeout(r)); }
      try { const f = await analyser(x.octets, x.nom), id = cle(f).replace(/[^\w-]/g, ''); if (deja.has(id)) { vues++; continue; } deja.add(id); nouv.push([id, f, x.octets]); } catch (e) { console.error(e); ko++; }
    }
    await parLots(nouv, 100, async (lot, i) => { etape(`Classement : ${i} sur ${nouv.length}`); const b = F.writeBatch(db); lot.forEach(([id, f, o]) => { b.set(ref('factures_pdf', id), { pdf: F.Bytes.fromUint8Array(o) }); b.set(ref('factures', id), { ...f, transmise: '' }); }); await b.commit(); });
    bilan = l.length ? `${nouv.length} ajoutée${nouv.length > 1 ? 's' : ''}, ${vues} déjà présente${vues > 1 ? 's' : ''}${ko ? `, ${ko} illisible${ko > 1 ? 's' : ''}` : ''}.` : 'Aucun PDF trouvé dans ce fichier.';
  } catch (e) { console.error(e); bilan = "L'ajout s'est arrêté. Réessaie avec le même fichier : il reprendra où il en était."; }
  travail = ''; dessiner(); if ($('#msg-factures')) $('#msg-factures').textContent = bilan;
}
const marquer = (l, date) => agir(() => parLots(l, 400, async lot => { const b = F.writeBatch(db); lot.forEach(f => b.update(ref('factures', f.id), { transmise: date })); await b.commit(); }));

const parOrdre = (x, y) => x.date.localeCompare(y.date) || x.num.localeCompare(y.num, 'fr', { numeric: true });
const somme = l => Math.round(l.reduce((t, x) => t + x.montant, 0) * 100) / 100;
const jourFr = d => d.split('-').reverse().join('/');
const anneeRec = q => q.get('annee') || auj().slice(0, 4);
const champsRecette = x => `<div class="field"><label for="r-date">Date d'encaissement</label><input id="r-date" name="date" type="date" required value="${x?.date || auj()}"></div><div class="field"><label for="r-num">Numéro de facture</label><input id="r-num" name="num" required maxlength="40" value="${esc(x?.num)}"></div><div class="field"><label for="r-client">Client</label><input id="r-client" name="client" required maxlength="120" value="${esc(x?.client)}"></div><div class="field"><label for="r-offre">Prestation</label><input id="r-offre" name="offre" required maxlength="160" value="${esc(x?.offre)}"></div><div class="field"><label for="r-paiement">Mode de paiement</label><select id="r-paiement" name="paiement">${['VIREMENT', 'STRIPE', 'PAYPAL', 'EN LIGNE', 'CHÈQUE', 'ESPÈCES'].map(p => `<option${p === x?.paiement ? ' selected' : ''}>${p}</option>`).join('')}</select></div><div class="field"><label for="r-montant">Montant (négatif pour un remboursement)</label><input id="r-montant" name="montant" type="number" step="0.01" required value="${x?.montant ?? ''}"></div>`;
function pageRecettes(c, q) {
  const a = anneeRec(q), m = q.get('mois') || '', ans = [...new Set([auj().slice(0, 4), ...E.recettes.map(x => x.date.slice(0, 4))])].sort().reverse(), an = E.recettes.filter(x => x.date.startsWith(a)).sort(parOrdre), l = an.filter(x => !m || x.date.slice(5, 7) === m).reverse(), base = `#/recettes?annee=${a}${m ? `&mois=${m}` : ''}`, x = E.recettes.find(r => r.id === q.get('i')), t = somme(an);
  const mois = MOIS.map((nom, i) => { const k = String(i + 1).padStart(2, '0'), s = an.filter(r => r.date.slice(5, 7) === k); return { nom, k, n: s.length, t: somme(s), d: E.declare[`${a}-${k}`]?.montant }; });
  return enTete(c, onglets(ans.map(y => [y, y, `#/recettes?annee=${y}`]), a)) + `<div class="figs"><div><span class="muted">Encaissé en ${a}</span><strong>${euros(t)}</strong><span class="muted">remboursements déduits</span></div><div><span class="muted">${t > SEUIL ? 'Au-dessus du seuil' : 'Avant le seuil de TVA'}</span><strong class="${t > SEUIL ? 'neg' : ''}">${euros(Math.abs(Math.round((SEUIL - t) * 100) / 100))}</strong><span class="muted">seuil de ${euros(SEUIL)}</span></div><div><span class="muted">Remboursé</span><strong>${euros(Math.abs(somme(an.filter(r => r.montant < 0))))}</strong><span class="muted">${an.filter(r => r.montant < 0).length} remboursement(s)</span></div></div>
  <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn" data-a="livre">Version pour contrôle (PDF)</button><button type="button" class="btn btn-line" data-a="livrecsv">Tableau (CSV)</button></div>
  <details class="fold"${q.get('ajout') ? ' open' : ''}><summary>Ajouter une recette ou un remboursement</summary><form data-f="recette" class="panel">${champsRecette()}<button class="btn" style="align-self:flex-start">Ajouter</button></form></details>
  <details class="fold"><summary>Importer les ventes de system.io</summary><form data-f="ventes" class="panel"><div class="field"><label for="ventes">Contenu de la page Ventes, Transactions</label><textarea id="ventes" name="texte" rows="6" required></textarea></div><span class="muted">Copie toute la page et colle-la ici. Seules les nouvelles ventes et les nouveaux remboursements sont ajoutés.</span><button class="btn" style="align-self:flex-start">Importer</button></form></details><span id="msg-recettes" role="status"></span>
  <section class="panel"><h2>Déclarations Urssaf ${a}</h2><table class="duo-table"><thead><tr><th>Mois</th><th>Livre</th><th>Déclaré</th><th>Écart</th></tr></thead><tbody>${mois.filter(z => z.n || z.d != null).map(z => { const e = z.d == null ? null : Math.round((z.d - Math.round(z.t)) * 100) / 100; return `<tr><td>${z.nom}</td><td>${euros(z.t)}</td><td><form data-f="declare" data-mois="${a}-${z.k}" style="display:inline"><input name="montant" type="number" step="1" min="0" aria-label="Montant déclaré pour ${z.nom}" value="${z.d ?? ''}" placeholder="À faire" style="width:92px;text-align:right"></form></td><td class="${e ? 'neg' : 'muted'}">${e == null ? '' : e ? euros(e) : 'Aucun'}</td></tr>`; }).join('')}</tbody></table></section>
  <div class="duo-filters"><nav aria-label="Mois"><a class="duo-chip" href="#/recettes?annee=${a}"${m ? '' : ' aria-current="true"'}>Toute l'année</a>${mois.filter(z => z.n).map(z => `<a class="duo-chip" href="#/recettes?annee=${a}&mois=${z.k}"${m === z.k ? ' aria-current="true"' : ''}>${z.nom} <span>${z.n}</span></a>`).join('')}</nav></div>
  ${l.length ? `<div class="${x ? 'duo' : ''}"><section class="duo-list"><table class="duo-table"><thead><tr><th>Recette</th><th class="etat">Paiement</th><th>Date</th><th>Montant</th></tr></thead><tbody>${l.map(r => `<tr aria-selected="${r.id === x?.id}"><td><a class="duo-cover" href="${base}&i=${r.id}"><span><b>${esc(r.client)}</b><span class="duo-sub">${esc(r.num)} · ${esc(r.offre)}</span></span></a></td><td class="etat muted">${esc(r.paiement)}</td><td>${jourFr(r.date).slice(0, 5)}</td><td class="${r.montant < 0 ? 'neg' : ''}">${euros(r.montant)}</td></tr>`).join('')}</tbody></table></section>${x ? fiche(x.num, base, `<div class="duo-h"><div><h2>${esc(x.client)}</h2><span class="muted">${esc(x.num)}</span></div><strong>${euros(x.montant)}</strong></div><form data-f="recette" data-id="${x.id}" style="display:grid;gap:12px">${champsRecette(x)}<div class="field"><label for="r-motif">Motif de la correction</label><input id="r-motif" name="motif" required maxlength="200"></div><button class="btn">Corriger</button></form>${x.corrections?.length ? `<h3>Corrections</h3>${x.corrections.map(k => `<p class="muted small" style="margin:0">${jourFr(k.le)} : ${esc(k.motif)} (avant : ${esc(k.avant)})</p>`).join('')}` : ''}`) : ''}</div>` : vide('Aucune recette', 'Ajoute une recette ou importe les ventes de system.io.')}`;
}
/** Lit le texte copié de la page Transactions de system.io. */
function lireVentes(t) {
  const M = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'], out = [];
  for (const b of t.split(/(?=(?:Facture|Remboursement)\s+#\d+)/)) {
    const e = b.match(/^(Facture|Remboursement)\s+#(\d+)/), d = b.match(/(\d{1,2}) ([a-zéûA-Z]+)\.? (\d{4}), \d{1,2}:\d{2}/), p = b.match(/([+\-−])\s*([\d\s\u00a0\u202f]+,\d{2})\s*€/); if (!e || !d || !p) continue;
    const mi = M.findIndex(z => d[2].toLowerCase().startsWith(z)); if (mi < 0) continue;
    const milieu = b.slice(b.indexOf(d[0]) + d[0].length, b.indexOf(p[0])).split('\n').map(z => z.trim()).filter(Boolean), offre = b.slice(b.indexOf(p[0]) + p[0].length).split('\n').map(z => z.trim()).filter(Boolean)[0] || 'Prestation', v = Number(p[2].replace(/[^\d,]/g, '').replace(',', '.')), remb = e[1] !== 'Facture';
    out.push({ id: (remb ? 'R' : 'F') + e[2], produit: offre, num: remb ? `REMB-${e[2]}` : e[2], date: `${d[3]}-${String(mi + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}`, client: milieu.find(z => !z.includes('@')) || 'Client', offre: remb ? `Remboursement : ${offre}` : offre, paiement: 'EN LIGNE', montant: remb ? -v : v });
  }
  return out;
}
const livreHtml = a => {
  const l = E.recettes.filter(x => x.date.startsWith(a)).sort(parOrdre), g = [];
  for (let i = 0; i < 12; i++) { const k = String(i + 1).padStart(2, '0'), s = l.filter(x => x.date.slice(5, 7) === k); g.push(...s.map(x => `<tr><td>${jourFr(x.date)}</td><td>${esc(x.num)}</td><td>${esc(x.client)}</td><td>${esc(x.offre)}</td><td>${esc(x.paiement)}</td><td class="d">${euros2(x.montant)}</td></tr>`)); if (s.length) g.push(`<tr class="t"><td colspan="5">Total ${MOIS[i]} ${a}</td><td class="d">${euros2(somme(s))}</td></tr>`); if (i % 3 === 2) g.push(`<tr class="t"><td colspan="5">Total du trimestre ${(i + 1) / 3}</td><td class="d">${euros2(somme(l.filter(x => Math.ceil(+x.date.slice(5, 7) / 3) === (i + 1) / 3)))}</td></tr>`); }
  return `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Livre de recettes ${a}</title><style>@page{size:A4;margin:14mm}body{font:10pt Arial,sans-serif}h1{font-size:16pt;margin:0}table{width:100%;border-collapse:collapse;margin-top:10pt}th,td{border:1px solid #999;padding:3pt 4pt;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}.d{text-align:right;white-space:nowrap}.t{font-weight:bold;background:#eee}</style><h1>Livre de recettes ${a}</h1><p>Laure-Anne Poignot, micro-entreprise, profession libérale<br>Édité le ${jourFr(auj())}</p><table><thead><tr><th>Encaissé le</th><th>Facture</th><th>Client</th><th>Prestation</th><th>Paiement</th><th>Montant</th></tr></thead><tbody>${g.join('')}<tr class="t"><td colspan="5">Total ${a}</td><td class="d">${euros2(somme(l))}</td></tr></tbody></table></html>`;
};
const euros2 = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

const pageReglages = () => `${enTete({ name: 'Réglages', sub: 'Tes données et ton hub' })}<section class="panel"><h2>Copie de tes données</h2><span class="muted">Un fichier avec tout ce que contient le hub. Garde-le dans un endroit privé : il n'y a pas de sauvegarde automatique.</span><button type="button" class="btn" data-a="export" style="align-self:flex-start">Télécharger une copie</button></section>
  <section class="panel"><h2>Remettre une copie</h2><span class="muted">Les éléments du fichier s'ajoutent au hub et remplacent ceux qui portent le même identifiant.</span><input type="file" id="import" accept="application/json,.json" aria-label="Fichier de copie"><span id="msg-import" role="status"></span></section>
  <section class="panel"><h2>Sur ton téléphone</h2><span class="muted">Ouvre le hub dans le navigateur, puis choisis « Ajouter à l'écran d'accueil » dans son menu.</span></section><p class="muted small" style="margin:0">Connexion : ${esc(user?.email)}</p>`;

function menu(mini) {
  const { page } = route(), n = {}; aFaire().forEach(t => n[t.cat] = (n[t.cat] || 0) + 1);
  const rang = (s, nom, i, h, c, pin) => `<div class="hub-item" style="--c:${c}"><div class="hub-line"><a href="${h}" class="hub-row"${page === s ? ' aria-current="page"' : ''}${mini ? ` title="${esc(nom)}"` : ''}>${ico(i, 18, 'hub-icon')}<span class="hub-lbl">${esc(nom)}</span>${n[s] ? `<span class="hub-badge" aria-label="${n[s]} à faire">${n[s]}</span>` : ''}</a>${pin ? `<button type="button" class="hub-pin" data-a="epingler" data-id="${s}" aria-label="${E.pins.includes(s) ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${esc(nom)}"><svg class="ico" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"${E.pins.includes(s) ? ' style="fill:currentColor"' : ''}><path d="${ICONES.epingle}"/></svg></button>` : ''}</div></div>`;
  const li = c => `<li>${rang(c.slug, c.name, c.icon, `#/${c.slug}`, c.color, !c.top)}</li>`;
  const sec = (nom, l) => { if (!l.length) return ''; const f = fermes.includes(nom); return `<div class="hub-sec${f ? ' closed' : ''}"><button type="button" class="hub-sec-h" aria-expanded="${!f}" data-a="plier" data-id="${nom}"><span>${nom}</span>${ico('bas', 14, 'hub-chev')}</button>${f ? '' : `<ul>${l.map(li).join('')}</ul>`}</div>`; };
  return `<nav class="hub-nav${mini ? ' mini' : ''}" aria-label="Menu principal"><div class="hub-sec">${rang('accueil', 'Accueil', 'accueil', '#/', '#0b0d12')}<ul style="margin-top:2px">${categories.filter(c => c.top).map(li).join('')}</ul></div>${sec('Favoris', categories.filter(c => !c.top && E.pins.includes(c.slug)))}${GROUPS.map(g => sec(g, categories.filter(c => c.group === g && !c.top && !E.pins.includes(c.slug)))).join('')}<div class="hub-sec">${rang('reglages', 'Réglages', 'reglages', '#/reglages', '#0b0d12')}</div></nav>`;
}
function coque() {
  $('#app').innerHTML = `<header class="hub-top"><button type="button" class="hub-round" data-a="menu" aria-label="Déplier ou replier le menu">${ico('menu', 21)}</button><a href="#/" class="hub-logo" aria-label="Accueil">${logo(22)}</a>
  <div class="hub-search">${ico('chercher')}<input id="q" placeholder="Rechercher" aria-label="Rechercher" autocomplete="off"><kbd>Ctrl K</kbd><ul class="hub-hits" role="listbox" hidden></ul></div>
  <button type="button" class="nt-haut" data-a="ouvrir-noter" title="Noter (touche N)" aria-label="Noter">${ico('plus')}<span>Noter</span></button>
  <div class="hub-account"><button type="button" class="hub-avatar" data-a="compte" aria-label="Compte" aria-expanded="false">LA</button><div class="hub-menu" hidden><div class="hub-menu-who"><b>Laure-Anne</b><span>${esc(user.email)}</span></div><a href="#/reglages">${ico('reglages', 16)}Réglages</a><button type="button" data-a="sortir">${ico('sortie', 16)}Se déconnecter</button></div></div></header>
  <aside class="hub-panel" aria-label="Menu"></aside><div class="hub-drawer" hidden><aside aria-label="Menu"></aside></div><div class="hub-content"><main class="hub-main"><div class="container"></div></main></div>`;
}
function dessiner() {
  if (!user) return;
  enAttente = false;
  const { page, q } = route(), c = cat(page);
  $('#app').classList.toggle('panel-open', !replie);
  $('.hub-panel').innerHTML = menu(replie); $('.hub-drawer').hidden = !tiroir; $('.hub-drawer aside').innerHTML = tiroir ? menu(false) : '';
  $('.hub-main').style.setProperty('--c', c?.color || '#0b0d12');
  $('.hub-main .container').innerHTML = E.pret < 9 ? '<p class="muted">Chargement…</p>' : page === 'accueil' ? pageAccueil() : page === 'reglages' ? pageReglages() : page === 'communication' ? pageCom(c, q) : page === 'revenus' ? pageRevenus(c, q) : page === 'factures' ? pageFactures(c, q) : page === 'recettes' ? pageRecettes(c, q) : c ? pageItems(c, q) : vide("Cette page n'existe pas", '<a href="#/">Retour à l\'accueil</a>');
  document.title = `${c?.name || (page === 'reglages' ? 'Réglages' : 'Accueil')} · Laure-anne hub`;
}
/** Nouvelles données : on ne redessine pas pendant une saisie. */
const actualiser = () => { if (sale) enAttente = true; else dessiner(); };
const ouvrirNoter = () => { const { page } = route(); $('#noter').innerHTML = noter(cat(page)?.slug); $('#noter').showModal(); $('#noter input').focus(); };

let choix = 0, touches = [];
function chercher() {
  const q = norm($('#q').value.trim()), u = $('.hub-hits');
  const pages = [{ l: 'Accueil', h: '#/', i: 'accueil', s: '' }, ...categories.map(c => ({ l: c.name, h: `#/${c.slug}`, i: c.icon, s: c.top ? '' : c.group })), { l: 'Réglages', h: '#/reglages', i: 'reglages', s: '' }];
  touches = q ? [...pages.filter(p => norm(p.l + ' ' + p.s).includes(q)).slice(0, 4), ...(q.length > 1 ? [...E.items.filter(i => cat(i.cat) && norm(i.title + ' ' + (i.body || '')).includes(q)).map(i => ({ l: i.title, h: `#/${i.cat}?i=${i.id}`, i: cat(i.cat).icon, s: i.kind === 'note' ? 'Note' : 'Tâche' })), ...E.factures.filter(f => norm(`${f.num} ${f.client} ${f.offre}`).includes(q)).map(f => ({ l: `${f.num} ${f.client}`, h: `#/factures?annee=${f.date.slice(0, 4)}&i=${f.id}`, i: 'factures', s: 'Facture' })), ...E.com.filter(k => norm(k.titre + ' ' + (k.texte || '')).includes(q)).map(k => ({ l: k.titre, h: `#/communication?i=${k.id}`, i: 'communication', s: k.type }))].slice(0, 6) : [])] : pages.slice(0, 6);
  choix = Math.max(0, Math.min(choix, touches.length - 1));
  u.innerHTML = touches.map((t, i) => `<li role="option" aria-selected="${i === choix}" data-n="${i}">${ico(t.i, 16)}<span class="hub-lbl">${esc(t.l)}</span>${t.s ? `<span class="hub-hint">${esc(t.s)}</span>` : ''}</li>`).join('');
  u.hidden = !touches.length || document.activeElement !== $('#q');
}
const partir = t => { if (!t) return; $('#q').value = ''; $('#q').blur(); aller(t.h); };

const ACTIONS = {
  aller: b => aller(b.dataset.h),
  menu() { if (matchMedia('(max-width:767px)').matches) tiroir = !tiroir; else garder('hub_replie', replie = !replie); $('.hub-panel').innerHTML = menu(replie); $('#app').classList.toggle('panel-open', !replie); $('.hub-drawer').hidden = !tiroir; $('.hub-drawer aside').innerHTML = menu(false); },
  plier(b) { const n = b.dataset.id; garder('hub_fermes', fermes = fermes.includes(n) ? fermes.filter(x => x !== n) : [...fermes, n]); $('.hub-panel').innerHTML = menu(replie); $('.hub-drawer aside').innerHTML = menu(false); },
  epingler(b) { const s = b.dataset.id, l = E.pins.includes(s) ? E.pins.filter(x => x !== s) : [...E.pins, s]; agir(() => F.setDoc(ref('prefs', 'menu'), { pins: l })); },
  'ouvrir-noter': ouvrirNoter,
  compte(b) { const m = $('.hub-menu'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); },
  sortir: () => sortir(),
  genre(b) { const f = b.closest('form'), k = f.dataset.kind = b.dataset.k; f.querySelectorAll('[data-a=genre]').forEach(x => x.setAttribute('aria-pressed', x === b)); f.querySelector('.nt-date').hidden = k === 'note'; f.elements.title.placeholder = k === 'note' ? 'Noter une idée, une information…' : 'Noter une tâche…'; },
  cocher(b) { const i = E.items.find(x => x.id === b.dataset.id); b.setAttribute('aria-pressed', !i.done); sale = false; agir(() => F.updateDoc(ref('items', i.id), { done: !i.done, doneAt: i.done ? null : Date.now() })); },
  async 'suppr-item'(b) { const i = E.items.find(x => x.id === b.dataset.id); if (await agir(() => F.deleteDoc(ref('items', b.dataset.id)))) aller(`#/${route().page}${i?.kind === 'note' ? '?tab=notes' : ''}`); },
  async 'suppr-com'(b) { if (await agir(() => F.deleteDoc(ref('communication', b.dataset.id)))) aller('#/communication'); },
  async pdf(b) { const f = E.factures.find(x => x.id === b.dataset.id); b.disabled = true; try { telecharger(await octetsPdf(f.id), nomFichier(f), 'application/pdf'); } catch (e) { console.error(e); alerte("Ce PDF n'a pas pu être téléchargé."); } b.disabled = false; },
  transmise(b) { const f = E.factures.find(x => x.id === b.dataset.id); marquer([f], f.transmise ? '' : auj()); },
  transmises() { marquer(filtreFactures(route().q).l.filter(f => !f.transmise), auj()); },
  async zip() {
    const { l, a, m } = filtreFactures(route().q);
    try { const z = new (await charger())(); let n = 0; await parLots(l, 10, async lot => { etape(`Préparation : ${n} sur ${l.length}`); await Promise.all(lot.map(async f => z.file(`${dossier(f)}/${nomFichier(f)}`, await octetsPdf(f.id)))); n += lot.length; }); telecharger(await z.generateAsync({ type: 'blob' }), `factures-${a}${m ? '-' + m : ''}.zip`, 'application/zip'); }
    catch (e) { console.error(e); alerte("Le fichier n'a pas pu être préparé."); }
    etape(''); dessiner();
  },
  csv() { const { l, a, m } = filtreFactures(route().q), c = v => { const s = String(v ?? ''); return `"${(/^[=+@\t]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; }; telecharger('\ufeff' + [['Type', 'Numéro', 'Date', 'Client', 'Offre', 'Montant', 'Transmise le'], ...l.map(f => [f.type, f.num, f.date.split('-').reverse().join('/'), f.client, f.offre, f.montant.toFixed(2).replace('.', ','), f.transmise ? f.transmise.split('-').reverse().join('/') : ''])].map(x => x.map(c).join(';')).join('\r\n'), `factures-${a}${m ? '-' + m : ''}.csv`, 'text/csv'); },
  livre() { const w = open('', '_blank'); if (!w) return alerte('Autorise les fenêtres de ce site, puis réessaie.'); w.document.write(livreHtml(anneeRec(route().q))); w.document.close(); w.print(); },
  livrecsv() { const a = anneeRec(route().q), c = v => `"${(/^[=+@\t]/.test(v) ? "'" + v : String(v)).replace(/"/g, '""')}"`; telecharger('\ufeff' + [['Encaissé le', 'Facture', 'Client', 'Prestation', 'Paiement', 'Montant'], ...E.recettes.filter(x => x.date.startsWith(a)).sort(parOrdre).map(x => [jourFr(x.date), x.num, x.client, x.offre, x.paiement, x.montant.toFixed(2).replace('.', ',')])].map(x => x.map(c).join(';')).join('\r\n'), `livre-de-recettes-${a}.csv`, 'text/csv'); },
  export() { const u = URL.createObjectURL(new Blob([JSON.stringify({ items: E.items, factures: E.factures, recettes: E.recettes, declarations: Object.values(E.declare), charges: Object.values(E.charges), mesures: Object.values(E.mesures), communication: E.com, revenus: E.revenus }, null, 2)], { type: 'application/json' })), a = Object.assign(document.createElement('a'), { href: u, download: `copie-hub-${auj()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
};
const fini = () => { sale = false; dessiner(); };
const parMois = (col, cles) => async (f, d) => { const a = f.dataset.annee; if (await agir(async () => { const b = F.writeBatch(db); MOIS.forEach((_, i) => { const v = Object.fromEntries(cles.map(([k]) => [k, d[`${k}-${i}`]]).filter(([, x]) => x !== '' && x != null).map(([k, x]) => [k, Number(x)])); if (Object.keys(v).length || E[col][cleMois(a, i)]) b.set(ref(col, cleMois(a, i)), v); }); await b.commit(); })) fini(); };
const FORMS = {
  charges: (f, d) => parMois('charges', CH)(f, d),
  mesures: (f, d) => parMois('mesures', ME)(f, d),
  async recette(f, d) {
    const id = f.dataset.id, v = { date: d.date, num: d.num.trim(), client: d.client.trim(), offre: d.offre.trim(), paiement: d.paiement, montant: Number(d.montant) }, x = E.recettes.find(r => r.id === id);
    if (E.recettes.some(r => r.id !== id && r.num.toLowerCase() === v.num.toLowerCase())) return alerte('Ce numéro existe déjà dans le livre.');
    if (x) v.corrections = [...(x.corrections || []), { le: auj(), motif: d.motif.trim(), avant: `${jourFr(x.date)}, ${x.num}, ${x.client}, ${x.offre}, ${x.paiement}, ${euros2(x.montant)}` }];
    const cle = id || (/^\d+$/.test(v.num) ? 'F' + v.num : v.num.replace(/[^\w-]/g, '-'));
    await agir(() => F.setDoc(ref('recettes', cle), x ? { ...Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'id')), ...v } : v)) && fini();
  },
  async ventes(f, d) {
    const lu = lireVentes(d.texte), deja = new Set(E.recettes.map(x => x.id)), n = lu.filter(x => !deja.has(x.id));
    if (await agir(async () => { const b = F.writeBatch(db); n.forEach(({ id, ...x }) => b.set(ref('recettes', id), x)); if (n.length) await b.commit(); })) { fini(); $('#msg-recettes').textContent = lu.length ? `${lu.length} ligne(s) lue(s), ${n.length} ajoutée(s), dont ${n.filter(x => x.montant < 0).length} remboursement(s).` : "Aucune vente reconnue dans ce texte."; }
  },
  async declare(f, d) { await agir(() => d.montant === '' ? F.deleteDoc(ref('declarations', f.dataset.mois)) : F.setDoc(ref('declarations', f.dataset.mois), { montant: Number(d.montant), le: auj() })) && fini(); },
  async noter(f, d) {
    const title = d.title.trim(); if (!title) return; const kind = f.dataset.kind, e = f.querySelector('[role=status]');
    if (await agir(() => F.addDoc(F.collection(db, 'items'), { title, kind, cat: d.cat, body: '', due: kind === 'tache' ? d.due || '' : '', done: false, doneAt: null, createdAt: Date.now() }))) { sale = false; if (f.closest('dialog')) $('#noter').close(); dessiner(); const n = $('.hub-main .nt'); if (n && !f.closest('dialog')) { n.querySelector('[role=status]').textContent = "C'est noté."; n.elements.title.focus(); } } else e.textContent = '';
  },
  async item(f, d) { const n = f.dataset.kind === 'note'; if (await agir(() => F.updateDoc(ref('items', f.dataset.id), { title: d.title.trim(), body: d.body, cat: d.cat, due: n ? '' : d.due }))) aller(`#/${route().page === 'taches' ? 'taches' : d.cat}${n ? '?tab=notes' : ''}`); },
  async com(f, d) { const v = { titre: d.titre.trim(), date: d.date, type: d.type, etat: d.etat, texte: d.texte }; if (await agir(() => f.dataset.id ? F.setDoc(ref('communication', f.dataset.id), v) : F.addDoc(F.collection(db, 'communication'), v))) aller(`#/communication${d.etat === 'Fait' ? '?tab=fait' : ''}`); },
  async revenus(f, d) { const mois = MOIS.map((_, i) => d['m' + i] === '' ? null : Number(d['m' + i])); if (await agir(() => F.setDoc(ref('revenus', f.dataset.annee), { mois, note: d.note }))) { sale = false; dessiner(); const b = $('[data-f=revenus] .btn'); b.dataset.state = 'done'; b.textContent = 'Enregistré'; setTimeout(() => { delete b.dataset.state; b.textContent = 'Enregistrer'; }, 2000); } }
};
async function importer(f) {
  const m = $('#msg-import');
  try {
    const d = JSON.parse(await f.text()), l = [];
    for (const [c, t] of [['items', d.items], ['communication', d.communication], ['factures', d.factures], ['recettes', d.recettes], ['declarations', d.declarations], ['charges', d.charges], ['mesures', d.mesures]]) for (const { id, ...x } of t || []) l.push([id ? ref(c, id) : F.doc(F.collection(db, c)), x]);
    for (const [a, r] of Object.entries(d.revenus || {})) l.push([ref('revenus', a), r]);
    for (let i = 0; i < l.length; i += 400) { const lot = F.writeBatch(db); l.slice(i, i + 400).forEach(([r, x]) => lot.set(r, x)); await lot.commit(); }
    dessiner(); $('#msg-import').textContent = `${l.length} élément${l.length > 1 ? 's' : ''} importé${l.length > 1 ? 's' : ''}.`;
  } catch (e) { console.error(e); m.className = 'neg'; m.textContent = "Ce fichier n'a pas pu être importé."; }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b) ACTIONS[b.dataset.a]?.(b);
  if (!e.target.closest('.hub-account') && $('.hub-menu')) $('.hub-menu').hidden = true;
  if (e.target.classList.contains('hub-drawer')) { tiroir = false; e.target.hidden = true; }
  if (e.target.id === 'noter') $('#noter').close();
});
document.addEventListener('submit', e => { const f = e.target; if (!f.dataset.f) return; e.preventDefault(); if (f.dataset.busy) return; f.dataset.busy = 1; Promise.resolve(FORMS[f.dataset.f](f, Object.fromEntries(new FormData(f)))).finally(() => delete f.dataset.busy); });
document.addEventListener('input', e => { if (e.target.id === 'q') { choix = 0; chercher(); } else if (e.target.closest('.hub-main form')) sale = true; });
document.addEventListener('change', e => { if (e.target.id === 'import' && e.target.files[0]) importer(e.target.files[0]); if (e.target.id === 'import-factures' && e.target.files.length) importerFactures([...e.target.files]); });
document.addEventListener('focusin', e => { if (e.target.id === 'q') chercher(); });
document.addEventListener('focusout', e => { if (e.target.id === 'q') setTimeout(() => { const u = $('.hub-hits'); if (u) u.hidden = true; }, 120); });
document.addEventListener('mousedown', e => { const l = e.target.closest('.hub-hits li'); if (l) { e.preventDefault(); partir(touches[l.dataset.n]); } });
document.addEventListener('keydown', e => {
  if (!user) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#q').focus(); return; }
  if (e.target.id === 'q') { if (e.key === 'ArrowDown') { e.preventDefault(); choix++; chercher(); } else if (e.key === 'ArrowUp') { e.preventDefault(); choix--; chercher(); } else if (e.key === 'Enter') partir(touches[choix]); else if (e.key === 'Escape') { e.target.value = ''; e.target.blur(); } return; }
  if ($('dialog[open]')) return;
  if (e.key === 'Escape') { if (tiroir) ACTIONS.menu(); else $('.duo-x')?.click(); }
  if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); ouvrirNoter(); }
});
addEventListener('beforeunload', e => { if (travail) e.preventDefault(); });
addEventListener('hashchange', () => { sale = false; tiroir = false; const p = route(); dessiner(); if (!p.q.get('i')) scrollTo(0, 0); });

function fermer() { arrets.forEach(f => f()); arrets = []; user = null; Object.assign(E, { items: [], com: [], factures: [], recettes: [], declare: {}, charges: {}, mesures: {}, revenus: {}, pins: [], pret: 0 }); sale = false; if ($('#noter').open) $('#noter').close(); $('#noter').innerHTML = ''; $('#app').innerHTML = ''; $('#app').hidden = true; $('#connexion').hidden = false; document.title = 'Laure-anne hub'; }
async function demarrer() {
  $('#logo-connexion').innerHTML = logo(36);
  const [A, B, C] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${V}firebase-${m}.js`)));
  F = C; const app = A.initializeApp(firebaseConfig), auth = B.getAuth(app); db = C.getFirestore(app); auth.languageCode = 'fr'; sortir = () => B.signOut(auth);
  let message = '';
  B.onAuthStateChanged(auth, u => {
    if (u && u.email !== AUTORISE) { message = "Ce compte n'a pas accès au hub."; B.signOut(auth); return; }
    fermer(); $('#btn-connexion').disabled = false; $('#msg-connexion').textContent = message; message = '';
    if (!u) return;
    user = u; coque(); $('#connexion').hidden = true; $('#app').hidden = false; dessiner();
    const ko = e => { console.error(e); alerte("Les données n'ont pas pu être chargées."); }, liste = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
    const suivre = (c, f) => { let premier = true; return C.onSnapshot(C.collection(db, c), s => { f(s); if (premier) { premier = false; E.pret++; } actualiser(); }, ko); };
    arrets = [suivre('charges', s => E.charges = Object.fromEntries(liste(s).map(d => [d.id, d]))), suivre('mesures', s => E.mesures = Object.fromEntries(liste(s).map(d => [d.id, d]))), suivre('recettes', s => E.recettes = liste(s)), suivre('declarations', s => E.declare = Object.fromEntries(liste(s).map(d => [d.id, d]))), suivre('factures', s => E.factures = liste(s)), suivre('items', s => E.items = liste(s)), suivre('communication', s => E.com = liste(s)), suivre('revenus', s => E.revenus = Object.fromEntries(s.docs.map(d => [d.id, d.data()]))), suivre('prefs', s => E.pins = s.docs.find(d => d.id === 'menu')?.data().pins || [])];
  });
  $('#btn-connexion').onclick = async () => {
    const p = new B.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await B.signInWithPopup(auth, p); } catch (e) { console.error(e); if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) $('#msg-connexion').textContent = "La connexion n'a pas abouti. Autorise les fenêtres de ce site, puis réessaie."; }
  };
}
demarrer().catch(e => { console.error(e); $('#msg-connexion').textContent = 'Le hub ne répond pas. Recharge la page.'; });
