// Lecture et classement des factures system.io, entièrement dans le navigateur.
const SANS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
/** Même classement que le Drive : 2026/septembre 2026/facture n 1087 Prénom Nom 23-09-2026.pdf */
export const dossier = f => `${f.date.slice(0, 4)}/${SANS[Number(f.date.slice(5, 7)) - 1]} ${f.date.slice(0, 4)}`;
export const nomFichier = f => `${f.type === 'remboursement' ? (/^AVOIR/.test(f.num) ? 'avoir' : 'remboursement') : 'facture'} n ${f.num} ${f.client} ${f.date.split('-').reverse().join('-')}.pdf`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/ +/g, ' ');

let pdfjs;
async function lignes(octets) {
  if (!pdfjs) { pdfjs = await import('./lib/pdf.min.js'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf.worker.min.js', import.meta.url).href; }
  const doc = await pdfjs.getDocument({ data: octets.slice(), isEvalSupported: false }).promise, out = [];
  try {
    for (let p = 1; p <= doc.numPages; p++) {
      const { items } = await (await doc.getPage(p)).getTextContent(), r = [];
      for (const i of items) { if (!i.str.trim()) continue; const y = i.transform[5]; let l = r.find(x => Math.abs(x.y - y) < 3); if (!l) r.push(l = { y, t: [] }); l.t.push({ x: i.transform[4], s: i.str.trim() }); }
      out.push(...r.sort((a, b) => b.y - a.y).map(l => l.t.sort((a, b) => a.x - b.x).map(t => t.s).join(' ').replace(/[\s\u00a0\u202f]+/g, ' ')));
    }
  } finally { await doc.destroy(); }
  return out;
}
const nombre = s => Number(s.replace(/[^\d,.-]/g, '').replace(',', '.'));
export async function analyser(octets, fichier = '') {
  const l = await lignes(octets), t = l.join('\n');
  const num = t.match(/AVOIR-\d{4}-\d+/)?.[0] || t.match(/Num[ée]ro (?:de|du|d')\s?[^\n:]*:\s*#?\s*([\w-]+)/i)?.[1], d = t.match(/Date\s*:\s*(\d{2})\/(\d{2})\/(\d{4})/), m = t.match(/Montant total[^\n]*?(-?\s?[\d\s.]*\d,\d{2})\s*€/i) || t.match(/Total[^\n]*?(-?\s?[\d\s.]*\d,\d{2})\s*€/i);
  if (!num || !d || !m) throw new Error(`Facture illisible : ${fichier}`);
  const i = l.findIndex(x => /^À\s*:/.test(x)), li = l.findIndex(x => /Date\s*:\s*\d{2}\//.test(x));
  let client = (i < 0 ? '' : l[i]?.replace(/^À\s*:\s*/, '').replace(/Date\s*:.*$/, '') || '').trim() || (i < 0 ? '' : l[i + 1] || '').replace(/(Date|Num[ée]ro)\s.*$/, '').replace(/Date\s*:.*$/, '').trim() || (l[li] || '').replace(/Date\s*:.*$/, '').trim();
  const avoir = /^AVOIR-/.test(num);
  const offre = l.find(x => (x.match(/€/g) || []).length >= 2 && /%/.test(x))?.replace(/\s*-?\s?\d[\d\s.]*,\d{2}\s*€.*$/, '').trim() || '';
  const remb = /remboursement|avoir|credit note/i.test(l.slice(0, 4).join(' ') + fichier), v = avoir ? Math.max(...[...t.matchAll(/(\d[\d ]*,\d{2})\s*€/g)].map(x => nombre(x[1].replace(/\s/g, '')))) : nombre(m[1].replace(/\s/g, ''));
  const bas = l.findIndex((x, k) => k > i && /^(Description|Taux|Prix (unitaire|total))\b/i.test(x)), adresse = i < 0 || bas < 0 ? '' : l.slice(i, bas).map(x => x.replace(/^À\s*:\s*/, '').replace(/\s*(Date\s*:|Num[ée]ro (de|du|d')).*$/, '').trim()).filter(x => x && x !== client).join('\n');
  return { num, type: remb ? 'remboursement' : 'facture', date: `${d[3]}-${d[2]}-${d[1]}`, client: client || 'Client', adresse, offre: avoir ? `Remboursement de la facture ${t.match(/facture n\s*(\d+)/i)?.[1] || ''}`.trim() : offre, montant: remb ? -Math.abs(v) : v };
}
export const cle = f => (f.type === 'remboursement' ? 'R' : '') + f.num + (/^AVOIR-/.test(f.num) ? `-${f.date}` : ''); // deux avoirs peuvent porter le même numéro
export async function charger() { if (!window.JSZip) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = './lib/jszip.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s); }); return window.JSZip; }
/** Fichiers choisis (PDF ou ZIP) → liste de { nom, octets } */
export async function ouvrir(fichiers) {
  const out = [];
  for (const f of fichiers) {
    if (/\.zip$/i.test(f.name)) { const z = await (await charger()).loadAsync(f); for (const e of Object.values(z.files)) if (!e.dir && /\.pdf$/i.test(e.name) && !/__MACOSX/.test(e.name)) out.push({ nom: e.name, octets: await e.async('uint8array') }); }
    else if (/\.pdf$/i.test(f.name)) out.push({ nom: f.name, octets: new Uint8Array(await f.arrayBuffer()) });
  }
  return out;
}
