// Les largeurs dans lesquelles une photo est servie. Une photo n'est jamais agrandie.
export const largeurs = l => [...new Set([480, 800, 1200, 1800].filter(x => x < l).concat(Math.min(l, 1800)))];
