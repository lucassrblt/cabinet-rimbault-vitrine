export const SITE = 'https://cabinet-rimbault.fr';

// Données structurées : ce que Google lit sur l'agence
const horaires = (dayOfWeek: string[], closes: string) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek, opens: '09:00', closes });
export const AGENCE = {
  '@type': 'RealEstateAgent', '@id': `${SITE}/#agence`, name: 'Cabinet Rimbault', url: `${SITE}/`, telephone: '+33173645610', foundingDate: '2009', image: `${SITE}/photos/devanture-ia-noir-et-blanc-large-1800.webp`,
  address: { '@type': 'PostalAddress', streetAddress: '117 boulevard Voltaire', postalCode: '92600', addressLocality: 'Asnières-sur-Seine', addressCountry: 'FR' },
  areaServed: { '@type': 'City', name: 'Asnières-sur-Seine' },
  openingHoursSpecification: [horaires(['Tuesday', 'Wednesday', 'Thursday', 'Friday'], '19:00'), horaires(['Saturday'], '18:00')],
};
export const filAriane = (...etapes: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: [['Accueil', '/'], ...etapes].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) });
