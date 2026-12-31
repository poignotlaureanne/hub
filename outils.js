// Recherche, filtre et tri des listes, appliqués à ce qui est affiché. Un réglage par page, gardé tant que le hub est ouvert.
const reglages = new Map();
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
/** Valeur de tri d'une cellule : date, nombre ou texte. */
function valeur(td) {
  if (!td) return { t: 'texte', v: '' };
  if (td.dataset.v != null) return { t: td.dataset.t || 'date', v: td.dataset.v };
  const s = (td.querySelector('b') || td).textContent.trim();
  let m = s.match(/^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/); if (m) return { t: 'date', v: `${m[3] || ''}${m[2]}${m[1]}` };
  const i = MOIS.findIndex(x => norm(s) && (norm(x) === norm(s) || (s.endsWith('.') && norm(x).startsWith(norm(s).slice(0, -1))))); if (i >= 0) return { t: 'mois', v: i };
  if (/^-?[\d\s\u202f\u00a0]+(,\d+)?\s*(€|%)?$/.test(s)) return { t: 'nombre', v: Number(s.replace(/[^\d,-]/g, '').replace(',', '.')) };
  return { t: 'texte', v: norm(s) };
}
const LIBELLES = { date: ['plus récent d\'abord', 'plus ancien d\'abord'], nombre: ['du plus grand au plus petit', 'du plus petit au plus grand'], texte: ['de Z à A', 'de A à Z'], mois: ['de décembre à janvier', 'de janvier à décembre'] };
const comparer = (a, b) => typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'fr', { numeric: true });

export function outiller(racine, cle) {
  racine.querySelectorAll('table').forEach((t, n) => {
    if (t.querySelector('input') || !t.tHead || !t.tBodies[0]) return;
    const corps = t.tBodies[0], lignes = [...corps.rows].filter(r => !r.classList.contains('tot')), total = corps.querySelector('.tot'), ths = [...t.tHead.rows[0].cells];
    if (lignes.length < 2) return;
    const k = `${cle}#${n}`, r = reglages.get(k) || { texte: '', filtre: '', col: null, sens: 1 }; reglages.set(k, r);
    const types = ths.map((_, i) => { const x = lignes.map(l => valeur(l.cells[i])).filter(v => v.v !== ''); return x.length ? x.every(v => v.t === x[0].t) ? x[0].t : 'texte' : 'texte'; });
    const origine = new Map(lignes.map((l, i) => [l, i])), grande = lignes.length > 12 || t.classList.contains('duo-table');
    const ie = ths.findIndex(h => h.classList.contains('etat')), etats = ie < 0 ? [] : [...new Set(lignes.map(l => l.cells[ie].textContent.trim()))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'fr'));
    let barre, bilan;
    const im = types.lastIndexOf('nombre');
    const appliquer = () => {
      const mots = norm(r.texte).split(/\s+/).filter(Boolean); let nb = 0, somme = 0;
      lignes.forEach(l => { const s = norm(l.textContent), ok = mots.every(m => s.includes(m)) && (!r.filtre || l.cells[ie]?.textContent.trim() === r.filtre); l.hidden = !ok; if (ok) { nb++; if (im >= 0) somme += Number(valeur(l.cells[im]).v) || 0; } });
      const ordre = [...lignes].sort((a, b) => { if (r.col == null) return origine.get(a) - origine.get(b); const x = valeur(a.cells[r.col]), y = valeur(b.cells[r.col]); if (x.v === '' || y.v === '') return x.v === y.v ? 0 : x.v === '' ? 1 : -1; return comparer(x.v, y.v) * r.sens || origine.get(a) - origine.get(b); });
      corps.append(...ordre, ...(total ? [total] : [])); const filtre = mots.length || r.filtre; if (total) total.hidden = !!filtre;
      ths.forEach((h, i) => h.setAttribute('aria-sort', r.col === i ? r.sens > 0 ? 'ascending' : 'descending' : 'none'));
      if (barre) { const s = barre.querySelector('.tri'); s.value = r.col == null ? '' : `${r.col}:${r.sens}`; bilan.textContent = !filtre ? '' : nb ? `${nb} résultat${nb > 1 ? 's' : ''}${im >= 0 && t.dataset.somme !== 'non' && /€/.test(lignes[0].cells[im].textContent) ? `, ${(Math.round(somme * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €` : ''}` : 'Aucun résultat'; }
    };
    if (grande) {
      barre = document.createElement('div'); barre.className = 'outils';
      barre.innerHTML = `<input type="search" class="duo-find" id="cherche-${n}" placeholder="${esc(t.dataset.cherche || 'Rechercher un nom, une formation…')}" aria-label="Rechercher dans la liste" value="${esc(r.texte)}">${etats.length > 1 ? `<select class="filtre" aria-label="Filtrer"><option value="">${esc(ths[ie].textContent)} : tout</option>${etats.map(e => `<option${e === r.filtre ? ' selected' : ''}>${esc(e)}</option>`).join('')}</select>` : ''}<select class="tri" aria-label="Trier"><option value="">Tri habituel</option>${ths.map((h, i) => i === ie ? '' : [-1, 1].sort((a, b) => types[i] === 'texte' || types[i] === 'mois' ? b - a : a - b).map(s => `<option value="${i}:${s}">${esc(h.textContent)} : ${LIBELLES[types[i]][s < 0 ? 0 : 1]}</option>`).join('')).join('')}</select><span class="muted small" role="status"></span>`;
      bilan = barre.querySelector('[role=status]'); (t.closest('.tscroll') || t).before(barre); if (t.closest('#res-dash')) barre.querySelector('input').remove();
      barre.querySelector('input')?.addEventListener('input', e => { r.texte = e.target.value; appliquer(); });
      barre.querySelector('.filtre')?.addEventListener('change', e => { r.filtre = e.target.value; appliquer(); });
      barre.querySelector('.tri').addEventListener('change', e => { const [c, s] = e.target.value.split(':'); r.col = e.target.value ? Number(c) : null; r.sens = Number(s) || 1; appliquer(); });
      if (r.filtre && !etats.includes(r.filtre)) r.filtre = '';
    }
    ths.forEach((h, i) => { h.innerHTML = `<button type="button" class="th">${h.innerHTML}</button>`; h.firstChild.addEventListener('click', () => { const debut = types[i] === 'texte' || types[i] === 'mois' ? 1 : -1; if (r.col !== i) { r.col = i; r.sens = debut; } else if (r.sens === debut) r.sens = -debut; else { r.col = null; r.sens = 1; } appliquer(); }); });
    appliquer();
  });
  const listes = [...racine.querySelectorAll('ul.its')], li = listes.flatMap(u => [...u.children]);
  if (li.length > 1) {
    const k = `${cle}#its`, r = reglages.get(k) || { texte: '', tri: '' }; reglages.set(k, r);
    const barre = document.createElement('div'); barre.className = 'outils';
    barre.innerHTML = `<input type="search" class="duo-find" id="cherche-its" placeholder="Rechercher dans la liste" aria-label="Rechercher dans la liste" value="${esc(r.texte)}"><select class="tri" aria-label="Trier"><option value="">Tri habituel</option><option value="t:1">Titre : de A à Z</option><option value="t:-1">Titre : de Z à A</option><option value="c:-1">Ajout : plus récent d'abord</option><option value="c:1">Ajout : plus ancien d'abord</option>${li.some(x => x.dataset.d) ? '<option value="d:1">Échéance : la plus proche d\'abord</option><option value="d:-1">Échéance : la plus lointaine d\'abord</option>' : ''}</select><span class="muted small" role="status"></span>`;
    listes[0].before(barre); const place = new Map(li.map((x, i) => [x, i]));
    const appliquer = () => { const mots = norm(r.texte).split(/\s+/).filter(Boolean); let nb = 0; li.forEach(x => { x.hidden = !mots.every(m => norm(x.textContent).includes(m)); if (!x.hidden) nb++; }); const [c, s] = r.tri.split(':'); listes.forEach(u => u.append(...[...u.children].sort((a, b) => { if (!c) return place.get(a) - place.get(b); const x = a.dataset[c] || '', y = b.dataset[c] || ''; if (!x || !y) return x === y ? 0 : x ? -1 : 1; return comparer(x, y) * s; }))); if (mots.length) listes.forEach(u => { const d = u.closest('details'); if (d) d.open = true; }); barre.querySelector('.tri').value = r.tri; barre.querySelector('[role=status]').textContent = mots.length ? nb ? `${nb} résultat${nb > 1 ? 's' : ''}` : 'Aucun résultat' : ''; };
    barre.querySelector('input').addEventListener('input', e => { r.texte = e.target.value; appliquer(); });
    barre.querySelector('select').addEventListener('change', e => { r.tri = e.target.value; appliquer(); });
    appliquer();
  }
}
