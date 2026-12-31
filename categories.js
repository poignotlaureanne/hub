// Identité et catégories du hub. Une entrée ici = une ligne dans le menu et une page.
// Ne pas renommer un slug une fois des données saisies.
export const HUB = { name: 'laure-anne', letter: 'L', color: '#0b0d12' };
export const GROUPS = ['Pro', 'Perso'];
export const categories = [
  { slug: 'revenus', name: 'Dashboard', icon: 'revenus', color: '#1D3A8A', sub: 'Ventes, charges, Urssaf, clientes et audience', group: 'Pro', top: true },
  { slug: 'taches', name: 'Tâches', icon: 'taches', color: '#17704A', sub: 'Tout ce qui est à faire, pro et perso', group: 'Perso', top: true },
  { slug: 'communication', name: 'Communication', icon: 'communication', color: '#8B1E3F', sub: 'Newsletters, pubs, publications et webinaires', group: 'Pro' },
  { slug: 'recettes', name: 'Livre de recettes', icon: 'recettes', color: '#7A4B12', sub: 'Tes encaissements, tes remboursements et tes déclarations', group: 'Pro' },
  { slug: 'factures', name: 'Factures', icon: 'factures', color: '#0F5E78', sub: 'Classées par mois, prêtes à transmettre', group: 'Pro' },
  { slug: 'formations', name: 'Formations', icon: 'formations', color: '#4338CA', sub: 'Programmes, prix et pages de vente', group: 'Pro' },
  { slug: 'eleves', name: 'Élèves', icon: 'eleves', color: '#0E7C66', sub: 'Groupes, inscriptions et suivi', group: 'Pro' },
  { slug: 'administratif', name: 'Administratif', icon: 'administratif', color: '#3B5B7A', sub: 'Factures, déclarations et échéances', group: 'Pro' },
  { slug: 'maison', name: 'Maison', icon: 'maison', color: '#9A5B13', sub: 'Travaux, entretien et achats', group: 'Perso' },
  { slug: 'loisirs', name: 'Loisirs', icon: 'loisirs', color: '#7A2E8C', sub: 'Sorties, voyages et envies', group: 'Perso' }
];
