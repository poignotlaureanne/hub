// Dessine les factures et les avoirs du hub en PDF (A4), au même modèle que celles de system.io.
const L = { R: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500], B: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556] };
const CP = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
/** Texte → codes WinAnsi ; les signes absents de cette table deviennent « ? ». */
const codes = s => [...String(s ?? '').normalize('NFC').replace(/[\u00a0\u202f]/g, ' ')].map(c => { const n = c.codePointAt(0), i = CP.indexOf(c); return i >= 0 ? 128 + i : n >= 32 && n < 256 ? n : 63; });
const large = (s, f, t) => codes(s).reduce((a, c) => a + (L[f][c - 32] || 0), 0) * t / 1000;
function couper(s, f, t, w) {
  const out = [];
  for (const p of String(s ?? '').split('\n')) { let l = ''; for (let m of p.split(' ')) { while (large(m, f, t) > w) { let k = m.length; while (k > 1 && large(m.slice(0, k), f, t) > w) k--; if (l) { out.push(l); l = ''; } out.push(m.slice(0, k)); m = m.slice(k); } if (l && large(l + ' ' + m, f, t) > w) { out.push(l); l = m; } else l = l ? l + ' ' + m : m; } out.push(l); }
  return out;
}
const eur = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const jour = d => d ? d.split('-').reverse().join('/') : '';
export const total = l => Math.round(l.reduce((t, x) => t + Math.round(x.q * x.pu * 100), 0)) / 100;
const MOYEN = { VIREMENT: 'virement bancaire', PAYPAL: 'PayPal', STRIPE: 'carte bancaire', 'CHÈQUE': 'chèque', 'ESPÈCES': 'espèces', 'EN LIGNE': 'paiement en ligne' };

export function dessinerFacture(f) {
  const avoir = f.type === 'remboursement', e = f.emetteur || {}, s = avoir ? -1 : 1, pages = []; let o, y;
  const BLEU = '.082 .447 .82', FONCE = '0 .271 .494', NOIR = '0 0 0', GRIS = '.35 .35 .35', X = 43, D = 552;
  const n = v => (+v).toFixed(2);
  const txt = (x, yy, t, { f: p = 'R', s: z = 9.5, c = NOIR, a = 'g' } = {}) => { const w = a === 'g' ? 0 : large(t, p, z) * (a === 'd' ? 1 : .5); o.push(`BT /${p} ${z} Tf ${c} rg ${n(x - w)} ${n(842 - yy)} Td <${codes(t).map(k => k.toString(16).padStart(2, '0')).join('')}> Tj ET`); };
  const trait = (x1, y1, x2, y2, c = '.6 .6 .6', w = .7) => o.push(`${c} RG ${w} w ${n(x1)} ${n(842 - y1)} m ${n(x2)} ${n(842 - y2)} l S`);
  const plein = (x, yy, w, h, c) => o.push(`${c} rg ${n(x)} ${n(842 - yy - h)} ${n(w)} ${n(h)} re f`);
  const C = [X, 268, 332, 390, 454, 512, D]; // colonnes
  const page = () => { pages.push(o = []); txt(X, 42, (e.nom || '').toUpperCase(), { f: 'B', s: 15, c: BLEU }); txt(D, 42, avoir ? "FACTURE D'AVOIR" : 'FACTURE', { s: 15, a: 'd' }); trait(0, 62, 595, 62, BLEU, 1.4); y = 62; };
  const entete = () => { plein(X, y, D - X, 34, FONCE); const b = { f: 'B', s: 8.5, c: '1 1 1' }; txt(X + 5, y + 20, 'Description', b); [['Prix unitaire'], ['Quantité'], ['Prix total HT'], ['Prix total', 'TTC'], ['Taux', 'TVA']].forEach((t, i) => t.forEach((u, k) => txt(C[i + 2] - 5, y + (t.length > 1 ? 15 + k * 11 : 20), u, { ...b, a: 'd' }))); y += 34; };
  page();
  y = 100; txt(X, y, 'À :', { c: GRIS }); y += 15; txt(X, y, f.client, { f: 'B', s: 11 });
  const dest = [...(f.adresse || '').split('\n'), ...(f.pro && f.siren ? ['SIREN : ' + f.siren] : [])].filter(Boolean).flatMap(l => couper(l, 'R', 10, 260)); for (const l of dest) { y += 14; txt(X, y, l, { s: 10 }); }
  const infos = [['Date :', jour(f.date)], [avoir ? "Numéro d'avoir :" : 'Numéro de facture :', f.num], ...(avoir && f.de ? [['Facture annulée :', f.de + (f.deLe ? ' du ' + jour(f.deLe) : '')]] : []), ...(!avoir && !f.payee && f.echeance ? [['À régler avant le :', jour(f.echeance)]] : [])];
  infos.forEach(([a, b], i) => { txt(332, 115 + i * 15, a, { c: GRIS }); txt(D, 115 + i * 15, b, { f: 'B', a: 'd' }); });
  y = Math.max(y, 115 + infos.length * 15) + 34; entete();
  for (const l of f.lignes) {
    const d = couper(l.d, 'R', 9.5, C[1] - X - 10), h = 12 + d.length * 12.5; if (y + h > 640) { page(); y = 90; entete(); }
    d.forEach((t, i) => txt(X + 5, y + 16 + i * 12.5, t)); const t = Math.round(l.q * l.pu * 100) / 100;
    [eur(s * l.pu), String(l.q).replace('.', ','), eur(s * t), eur(s * t), '0 %'].forEach((v, i) => txt(C[i + 2] - 5, y + 16, v, { a: 'd' }));
    y += h; trait(X, y, D, y);
  }
  const t = eur(s * total(f.lignes));
  for (const [a, b, g] of [['Sous-total (hors taxes)', t], ['Taxe totale', eur(0)], [avoir ? (f.rembourser === false ? 'Montant annulé (TTC)' : 'Montant remboursé (TTC)') : 'Montant total (TTC)', t, 1]]) { y += 22; txt(X + 5, y - 7, a, { f: g ? 'B' : 'R', s: g ? 10.5 : 9.5 }); txt(D - 5, y - 7, b, { f: g ? 'B' : 'R', s: g ? 10.5 : 9.5, a: 'd' }); trait(X, y, D, y, g ? '0 0 0' : undefined); }
  y += 16; txt(X, y, f.mention || e.mention || '', { s: 8 });
  y += 26; const moyen = MOYEN[f.paiement] || 'virement bancaire';
  if (avoir) txt(X, y, f.payee ? `Remboursé le ${jour(f.payee)} par ${moyen}.` : f.rembourser === false ? 'Cet avoir annule la facture indiquée ci-dessus.' : `Remboursement par ${moyen}.`, { f: 'B' });
  else if (f.payee) txt(X, y, `Facture réglée le ${jour(f.payee)} par ${moyen}.`, { f: 'B' });
  else { txt(X, y, `Règlement par ${moyen}${f.echeance ? ` avant le ${jour(f.echeance)}` : ''}.`, { f: 'B' }); if (f.paiement === 'VIREMENT' && e.iban) for (const l of [`Titulaire : ${e.titulaire || e.nom}`, `IBAN : ${e.iban}`, ...(e.bic ? [`BIC : ${e.bic}`] : []), `Référence à indiquer : ${f.num}`]) { y += 14; txt(X, y, l); } }
  for (const l of couper(f.note || '', 'R', 9, D - X)) if (l) { y += 14; txt(X, y, l, { s: 9, c: GRIS }); }
  if (f.pro && !avoir) for (const l of couper("En cas de retard de paiement : pénalités au taux de trois fois l'intérêt légal et indemnité forfaitaire de 40 € pour frais de recouvrement.", 'R', 8, D - X)) { y += 12; txt(X, y, l, { s: 8, c: GRIS }); }
  const pied = [...(e.adresse || '').split('\n'), e.siret ? `SIRET : ${e.siret}` : '', ...(e.pied || '').split('\n')].filter(Boolean).flatMap(l => couper(l, 'R', 8, 440));
  pages.forEach((p, i) => { o = p; let z = 806 - pied.length * 11.5; txt(297.5, z, (e.nom || '').toUpperCase(), { f: 'B', s: 10, c: BLEU, a: 'c' }); z += 13; txt(297.5, z, 'Entrepreneur individuel (EI)', { f: 'B', s: 8, a: 'c' }); for (const l of pied) { z += 11.5; txt(297.5, z, l, { s: 8, a: 'c' }); } if (pages.length > 1) txt(D, 830, `Page ${i + 1} sur ${pages.length}`, { s: 8, c: GRIS, a: 'd' }); });
  // Assemblage du fichier (que des caractères simples : le texte est écrit en hexadécimal)
  const hex = v => `<FEFF${[...v].map(c => c.codePointAt(0) < 65536 ? c.codePointAt(0).toString(16).padStart(4, '0') : '003f').join('')}>`;
  const ob = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Kids[${pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}]/Count ${pages.length}>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', `<</Title${hex(`${avoir ? 'Avoir' : 'Facture'} ${f.num}`)}/Author${hex(e.nom || '')}>>`];
  pages.forEach((p, i) => { const c = p.join('\n'); ob.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</R 3 0 R/B 4 0 R>>>>/Contents ${7 + i * 2} 0 R>>`, `<</Length ${c.length}>>\nstream\n${c}\nendstream`); });
  let r = '%PDF-1.4\n'; const pos = ob.map((x, i) => { const k = r.length; r += `${i + 1} 0 obj\n${x}\nendobj\n`; return k; }), x = r.length;
  r += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${pos.map(k => `${String(k).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${ob.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`;
  return Uint8Array.from(r, c => c.charCodeAt(0));
}
