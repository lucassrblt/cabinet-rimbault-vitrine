// Traduit un bien de la base (réponse de l'API) dans la forme que lisent les pages.
// Une donnée absente est calculée ou masquée, et signalée dans « manques » : rien n'est inventé.
const NB = '\u00a0';
const nu = s => String(s ?? '').trim(), nombre = n => (n % 1 ? n.toFixed(2) : String(n)).replace('.', ','), m2 = n => `${nombre(n)}${NB}m²`;
const milliers = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '€';
const rang = n => n === 1 ? '1er' : `${n}e`, maj = s => s.charAt(0).toUpperCase() + s.slice(1), bas = s => s.charAt(0).toLowerCase() + s.slice(1);
const liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1);
const cle = s => nu(s).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
// L'API envoie des dates en « Z », un export SQL n'a pas de fuseau : sans cela, le 31 décembre devient le 30
const jour = d => d ? new Date(/(Z|[+-]\d\d:?\d\d)$/.test(d) ? d : `${d}Z`) : null;
const enLettres = (d, o) => jour(d).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...o });

const TYPES = { APPARTEMENT: 'Appartement', MAISON: 'Maison', VILLA: 'Villa', TERRAIN: 'Terrain', LOCAL_COMMERCIAL: 'Boutique', BUREAUX: 'Bureaux', IMMEUBLE: 'Immeuble', PARKING: 'Parking', CAVE: 'Cave', LOFT: 'Loft', ATELIER: 'Atelier', PROPRIETE: 'Propriété' };
const QUARTIERS = { bourguignons: 'Quartier des Bourguignons', agnettes: 'Quartier des Agnettes', impressionnistes: 'Quartier des Impressionnistes', 'gabriel peri': 'Quartier Gabriel Péri', moliere: 'Quartier Molière', voltaire: 'Quartier Voltaire', becon: 'Quartier Bécon', flachat: 'Quartier Flachat' };
const HABITABLES = ['APPARTEMENT', 'MAISON', 'VILLA', 'LOFT', 'PROPRIETE']; // balcon et terrasse y sont toujours dits, par oui ou par non
const EXPO = { NORD: 'Nord', SUD: 'Sud', EST: 'Est', OUEST: 'Ouest', NORD_EST: 'Nord-est', NORD_OUEST: 'Nord-ouest', SUD_EST: 'Sud-est', SUD_OUEST: 'Sud-ouest' };
const CUISINE = { SEPAREE: 'Indépendante', OUVERTE: 'Ouverte sur le séjour', AMERICAINE: 'Ouverte sur le séjour', EQUIPEE: 'Équipée', AMENAGEE: 'Aménagée', COIN_CUISINE: 'Coin cuisine' };
const ENERGIE = { GAZ: 'au gaz', ELECTRIQUE: 'électrique', FIOUL: 'au fioul', BOIS: 'au bois', POMPE_A_CHALEUR: 'par pompe à chaleur', GEOTHERMIE: 'par géothermie', SOLAIRE: 'solaire', CHAUFFAGE_URBAIN: 'urbain' };
const VUES = { SEJOUR: 'Le séjour', CUISINE: 'La cuisine', CHAMBRE: 'Une chambre', SALLE_DE_BAIN: 'La salle de bains', WC: 'Les toilettes', TERRASSE: 'La terrasse', BALCON: 'Le balcon', JARDIN: 'Le jardin', FACADE: 'La façade', VUE: 'La vue', PLAN: 'Le plan' };

const motQuartier = brut => cle(brut).replace(/-/g, ' ').replace(/^(quartier )?(des |les |de |du )?/, '');
export const quartier = brut => { const k = motQuartier(brut); return !k ? '' : QUARTIERS[k] || `Quartier ${nu(brut)}`; };

// Le texte de l'agence, sans son en-tête (titre, noms de rues) ni ce que la fiche affiche déjà (copropriété, charges, chauffage). Les mots ne changent pas, seules les capitales
const ACCENTS = { tres: 'très', luminosite: 'luminosité', degagee: 'dégagée', pieces: 'pièces', piece: 'pièce', immediat: 'immédiat', renove: 'rénové', equipee: 'équipée' };
export function texteAgence(brut) {
  const texte = nu(brut).replace(/\s+/g, ' '), parts = texte.split(/\s*[–-]\s+(?=["A-ZÀ-Ý])/), proche = parts.find(p => /^Proche /.test(p)) || '';
  const corps = parts.length > 1 ? parts.filter(p => p !== proche && p !== parts[0]).at(-1) || '' : parts[0];
  const calme = s => s.replace(/[A-ZÀ-Ý]{3,}/g, m => ACCENTS[m.toLowerCase()] || m.toLowerCase()).replace(/(\d)\s?m²/g, `$1${NB}m²`).replace(/\s*!/g, '.').replace(/"([^"]+)"/g, '$1').replace(/'/g, '’').trim();
  const phrases = corps.split(/(?<=[.!])\s+/).filter(p => p && !/^(Au sous-sol|En copropriété|Petite copropriété|Le montant moyen|Le syndicat|Chauffage)/i.test(p)).map(p => maj(calme(p)));
  return {
    t: phrases.join(' '), lieu: proche ? calme(proche).replace(/[.,]?$/, '.') : '',
    // Deux faits que l'agence écrit dans son annonce quand leur champ est vide
    quartier: QUARTIERS[motQuartier(parts.find(p => /^QUARTIER /.test(p)))] || '',
    procedure: maj(texte.match(/fait l.objet d.une procédure\s*:\s*([^.]+)\./)?.[1].trim() || ''),
  };
}

const typeDe = (b, c) => b.propertyType === 'APPARTEMENT' && c.rooms === 1 ? 'Studio' : TYPES[b.propertyType] || 'Bien';
const enAdresse = s => cle(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** L'adresse de la page d'un bien, sans la barre. */
export function adresseDe(b) {
  const c = b.characteristics || {}, n = b.propertyType === 'LOCAL_COMMERCIAL' ? 0 : c.rooms || 0;
  return enAdresse(`${typeDe(b, c)} ${nu(c.roomsLabel) || (n > 1 ? `${n} pièces` : '')} ${nu(b.reference).replace(/[^\da-z]/gi, '')}`);
}
const DEBUTS = ['Studio', 'Bien', ...Object.values(TYPES)].map(enAdresse);
/** Faux si aucun bien ne peut avoir cette adresse : inutile alors d'interroger l'API. */
export const adressePossible = id => /^[a-z0-9-]{3,120}$/.test(id) && DEBUTS.includes(id.split('-')[0]);

export function traduire(b) {
  const f = b.finance || {}, c = b.characteristics || {}, a = b.amenities || {}, e = b.energy || {}, o = b.copro || {}, manques = [], manque = m => manques.push(m);
  const loc = b.transactionType === 'LOCATION', local = b.propertyType === 'LOCAL_COMMERCIAL', type = typeDe(b, c), n = local ? 0 : c.rooms || 0;
  const images = (b.images || []).filter(i => /^https:\/\//.test(i.url)).sort((x, y) => !!y.isMain - !!x.isMain || x.order - y.order);
  const refus = !['VENTE', 'LOCATION'].includes(b.transactionType) ? 'type de transaction non prévu' : !f.price ? 'prix absent' : !c.surface ? 'surface absente' : !images.length ? 'aucune photo'
    : loc && (f.charges == null || f.depot == null) ? 'location sans charges ou sans dépôt de garantie' : loc && f.chargesType === 'FORFAIT' ? 'charges au forfait, pas encore prévu' : '';

  const agence = texteAgence(b.description), saisi = quartier(b.location?.neighborhood), q = saisi || agence.quartier;
  if (!saisi) manque(`quartier${q ? ' (repris du texte de l’annonce)' : ''}`);
  if (!nu(b.siteName)) manque('nom du bien'); if (!nu(b.sitePresentation)) manque('présentation'); if (!nu(b.locationHint)) manque('repère');
  const rdc = c.floorIsRezDeChaussee || c.floor === 0, etage = rdc ? 'Rez-de-chaussée' : c.floor ? `${rang(c.floor)} étage` : '', monte = a.hasElevator && !rdc ? ' avec ascenseur' : '';
  if (!etage && !['Maison', 'Terrain'].includes(type)) manque('étage');
  const annexes = [a.hasParking && 'parking', a.hasGarage && 'garage', a.hasBox && 'box', a.hasCellar && 'cave'].filter(Boolean), terrasse = a.hasTerrace || a.hasRoofTerrace, dehors = [terrasse && 'terrasse', a.hasBalcony && 'balcon', a.hasGarden && 'jardin', a.hasLoggia && 'loggia'].filter(Boolean), avec = [...dehors, ...annexes];
  const faits = [c.yearBuilt && `${type === 'Maison' ? 'Construction' : 'Immeuble'} de ${c.yearBuilt}`, etage && bas(etage) + monte].filter(Boolean).join(', ');
  const court = nu(b.shortDescription) || [faits && `${maj(faits)}.`, avec.length && `Avec ${liste(avec)}.`].filter(Boolean).join(' ');

  // Honoraires : obligatoires dans l'annonce si l'acquéreur les paie
  const charge = cle(f.honorairesCharge || f.honorairesType), acq = !loc && charge.includes('acquereur'), complet = f.honoraires > 0 && f.honorairesPct > 0; let honoraires;
  if (acq && !complet) { honoraires = 'Honoraires à la charge de l’acquéreur : montant à compléter.'; manque('montant et pourcentage des honoraires'); }
  if (!loc && !charge) { honoraires = 'Honoraires : à compléter.'; manque('qui paie les honoraires'); }

  // Énergie : l'année des prix est toujours fixée un 1er janvier ou un 31 décembre ; une autre date est sans doute celle du DPE
  const classe = x => /^[A-G]$/.test(x || '') ? x : '', date = jour(e.dateReferenceEnergie), juste = date && ['01-01', '12-31'].includes(date.toISOString().slice(5, 10));
  if (!classe(e.energyClass) && !local) manque('classe DPE'); if (!e.annualEnergyCostMin && !local) manque('dépenses d’énergie');
  if (e.annualEnergyCostMin && !juste) manque('année des prix de l’énergie');

  // « Parking et cave en sous-sol », ou « Parking dans la cour, cave en sous-sol » si les emplacements diffèrent
  const ou = { parking: nu(a.parkingType), cave: nu(a.cellarLocation) }, memes = new Set(annexes.map(x => ou[x] || '')).size < 2;
  const places = maj(memes ? [liste(annexes), bas(ou[annexes[0]] || '')].filter(Boolean).join(' ') : annexes.map(x => [x, bas(ou[x] || '')].filter(Boolean).join(' ')).join(', '));
  const services = maj(liste([a.hasGuardian && 'gardien', a.hasBikeStorage && 'local à vélos'].filter(Boolean)));
  const un = (nom, v) => v ? [[nom, String(v)]] : [], total = c.totalFloors ? ` sur ${c.totalFloors}` : '';
  const l = [
    ...(c.surfaceCarrez ? un('Surface loi Carrez', m2(c.surfaceCarrez)) : un('Surface', m2(c.surface || 0))),
    ...un('Étage', etage && (rdc ? etage : `${rang(c.floor)}${total}${monte && ',' + monte}`)), ...un('Niveaux', c.levelsCount > 1 && c.levelsCount),
    ...un('Séjour', c.surfaceSejour && m2(c.surfaceSejour)), ...un('Cuisine', [CUISINE[c.kitchenType], c.surfaceCuisine && m2(c.surfaceCuisine)].filter(Boolean).join(', ')),
    ...un(c.bedrooms > 1 ? 'Chambres' : 'Chambre', c.bedrooms), ...un(c.bathrooms > 1 ? 'Salles de bains' : 'Salle de bains', c.bathrooms), ...un(c.showerRooms > 1 ? 'Salles d’eau' : 'Salle d’eau', c.showerRooms), ...un(c.toiletsSeparate ? 'Toilettes séparées' : 'Toilettes', c.toilets),
    ...un('Exposition', EXPO[c.orientation]), ...(HABITABLES.includes(b.propertyType) ? [['Balcon', a.hasBalcony ? 'Oui' : 'Non'], ['Terrasse', terrasse ? 'Oui' : 'Non']] : []), ...un('Extérieur', maj(liste(dehors.filter(x => !HABITABLES.includes(b.propertyType) || !['balcon', 'terrasse'].includes(x))))), ...un('Chauffage', [{ INDIVIDUEL: 'Individuel', COLLECTIF: 'Collectif', MIXTE: 'Mixte' }[e.heatingType], ENERGIE[e.heatingEnergy]].filter(Boolean).join(' ')),
    ...un(annexes.length > 1 ? 'Annexes' : 'Annexe', places), ...un('En option', b.optionLabel && `${b.optionLabel}${b.optionPrice ? `, ${milliers(b.optionPrice)}` : ''}`), ...un('Travaux récents', nu(b.recentWorks)), ...un('Référence', b.reference),
  ];
  const procedure = !o.coprProcedure ? 'Aucune' : nu(o.coprProcedureDetails) || agence.procedure || 'Oui';
  const cp = loc ? [...un('Location', a.isFurnished ? 'Meublée' : 'Non meublée'), ...un('Disponible', b.availableFrom && enLettres(b.availableFrom, { day: 'numeric', month: 'long', year: 'numeric' }))] : [
    ...(local ? [...un('Loyer du locataire', f.currentRent && `${milliers(f.currentRent)} par mois`), ...un('Fin du bail', f.leaseEndDate && enLettres(f.leaseEndDate))] : []),
    ...un('Construction', c.yearBuilt), ...un('Murs', local && f.occupancyStatus === 'OCCUPE' && 'Occupés'),
    ...(o.isInCopro ? [...un('Lots principaux', o.coprLots), ...un('Charges courantes', o.coprCharges && `${milliers(o.coprCharges)} par an`), ...un('Services', services), ...un('Procédure en cours', procedure)] : []), ...un('Taxe foncière', f.taxeFonciere && `${milliers(f.taxeFonciere)} par an`)];
  if (o.isInCopro && !loc) { if (!o.coprLots) manque('nombre de lots'); if (!o.coprCharges) manque('charges de copropriété'); if (o.coprProcedure && !nu(o.coprProcedureDetails)) manque(`nature de la procédure${agence.procedure ? ' (reprise du texte de l’annonce)' : ''}`); if (!c.surfaceCarrez) manque('surface loi Carrez'); }
  if (!c.yearBuilt) manque('année de construction');
  const pieces = (b.rooms_details || []).filter(r => r.surface).sort((x, y) => x.order - y.order); if (pieces.length < 2 && n > 1) manque('surface de chaque pièce');

  const bien = Object.fromEntries(Object.entries({
    id: adresseDe(b), ref: nu(b.reference), surnom: nu(b.siteName), x: !!b.isExclusive, offre: { SOUS_COMPROMIS: 'Sous compromis', SOUS_OFFRE: 'Sous offre' }[b.status], loc, type, n, pieces: nu(c.roomsLabel),
    q, pres: nu(b.locationHint) || q || 'Asnières-sur-Seine', m: c.surface, p: loc && !f.chargesIncluses ? f.price + f.charges : f.price,
    ...(loc && { ch: f.charges, depot: f.depot, bail: f.tenantFees, lieux: f.inventoryFees }),
    net: acq && complet ? f.price - f.honoraires : 0, pct: acq && complet ? nombre(f.honorairesPct) : '', honoraires, court, t: nu(b.sitePresentation) || agence.t || court, lieu: nu(b.surroundings) || agence.lieu,
    f: b.highlights?.length ? b.highlights.slice(0, 3) : [etage && etage + monte, c.bedrooms && `${c.bedrooms} chambre${c.bedrooms > 1 ? 's' : ''}`].filter(Boolean),
    s: pieces.length > 1 ? pieces.map(r => [r.name, r.surface]) : [], l, c: cp,
    e: [classe(e.energyClass), e.energyValue ?? null, classe(e.gesClass), e.gesValue ?? null, e.annualEnergyCostMin ?? null, e.annualEnergyCostMax ?? null], an: juste ? date.getUTCFullYear() : 0,
  }).filter(([k, v]) => v || ['n', 'q', 'court', 't', 'lieu'].includes(k)));
  return { bien, manques, refus, photos: images.map(i => ({ url: i.url, largeur: i.width || 0, hauteur: i.height || 0, vue: nu(i.caption) || VUES[i.category] || '' })), ordre: b.homeOrder || 99, date: b.publishedAt || b.createdAt || '' };
}

/** Une vente pour « Nos dernières ventes » : quartier, bien, mois. */
export function vente(b) {
  if (!b.soldAt || !b.characteristics?.surface) return null;
  const { bien } = traduire(b);
  return [bien.q || 'Asnières', `${bien.type}${bien.n > 1 ? ` ${bien.n} pièces` : ''}, ${Math.round(bien.m)}${NB}m²`, enLettres(b.soldAt, { month: 'long', year: 'numeric' })];
}
