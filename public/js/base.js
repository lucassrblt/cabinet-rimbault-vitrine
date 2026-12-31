// Commun à toutes les pages
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('calme');
if (calme) document.documentElement.classList.add('calme');
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// Avancement d'un bloc collant : 0 quand il arrive en haut, 1 quand il repart
const avance = el => { const r = el.getBoundingClientRect(); return borne(-r.top / Math.max(1, r.height - innerHeight)); };
// Passage d'un bloc dans l'écran : 0 quand il entre par le bas, 1 quand il sort par le haut
const passage = el => { const r = el.getBoundingClientRect(); return borne((innerHeight - r.top) / (innerHeight + r.height)); };
let lenis = null;
const elan = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
if (!calme && window.Lenis) {
  lenis = new Lenis({lerp: .09});
  // Un lien vers la même page : départ et arrivée en douceur, un peu plus longs si la section est loin
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[href^="#"]:not(.saut)'), but = a && document.getElementById(a.hash.slice(1));
    if (!but || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
    ev.preventDefault(); const d = Math.abs(but.getBoundingClientRect().top);
    history.pushState({sauts: (history.state?.sauts || 0) + 1}, '', a.hash); // étapes ajoutées à l'historique, comptées pour « Tous nos biens »
    lenis.scrollTo(but, {offset: parseFloat(getComputedStyle(but).paddingTop) < 60 ? -90 : 0, duration: borne(.9 + d / 3600, .9, 2.4), easing: elan,
      onComplete: () => { but.setAttribute('tabindex', '-1'); but.focus({preventScroll: true}); }});
  });
}
// « Accueil » depuis l'accueil : retour en haut, sans recharger la page
document.addEventListener('click', ev => {
  if (location.pathname !== '/' || !ev.target.closest('a[href="/"]') || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button) return;
  ev.preventDefault(); if (location.hash) history.pushState({sauts: (history.state?.sauts || 0) + 1}, '', location.pathname + location.search);
  const haut = $('#contenu'), fini = () => { haut.setAttribute('tabindex', '-1'); haut.focus({preventScroll: true}); };
  if (lenis) lenis.scrollTo(0, {duration: borne(.9 + scrollY / 3600, .9, 2.4), easing: elan, onComplete: fini});
  else { scrollTo({top: 0, behavior: calme ? 'instant' : 'smooth'}); fini(); }
});
function suivre(fn) {
  let y = -1, l = 0, h = 0;
  const pas = t => {
    lenis?.raf(t);
    if (scrollY !== y || innerWidth !== l || innerHeight !== h) { const t = innerWidth !== l || innerHeight !== h; y = scrollY; l = innerWidth; h = innerHeight; fn(t); }
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
  addEventListener('load', () => fn(true)); document.fonts?.ready.then(() => fn(true));
}

// Partagé par toutes les pages : menu du téléphone et contrôle des demandes
function menuMobile() {
  // Menu ouvert : la page derrière ne reçoit plus ni le doigt ni le clavier
  const menu = $('#menu'), ouvre = $('.ouvre'), derriere = $$('main, .barre, .saut'), bascule = o => { derriere.forEach(el => el.inert = o); menu.classList.toggle('ouvert', o); ouvre.setAttribute('aria-expanded', o); ouvre.textContent = o ? 'Fermer' : 'Menu';
    document.documentElement.classList.toggle('fige', o); o ? lenis?.stop() : lenis?.start(); };
  ouvre.onclick = () => { const o = !menu.classList.contains('ouvert'); bascule(o); if (o) menu.querySelector('a').focus({preventScroll: true}); };
  matchMedia('(min-width:861px)').addEventListener('change', ev => { if (ev.matches && menu.classList.contains('ouvert')) bascule(false); }); // tablette tournée
  menu.onclick = ev => { if (ev.target.closest('a')) bascule(false); };
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && menu.classList.contains('ouvert')) { bascule(false); ouvre.focus(); } });
}
// Contrôle, envoi et confirmation d'une demande
function formulaire() {
  const form = $('form'), etat = form.querySelector('.etat'), bouton = form.querySelector('.envoi .btn'), dit = bouton.textContent;
  const joignable = v => /^\S+@\S+\.\S{2,}$/.test(v) || (/^[+\d\s.()-]+$/.test(v) && v.replace(/\D/g, '').length >= 10), rempli = v => v;
  const champs = [['[name=adresse][required]', rempli, 'Indiquez l’adresse du bien.'], ['[name=type]', () => form.querySelector('[name=type]:checked'), 'Choisissez le type de bien.'], ['[name=nom]', rempli, 'Indiquez votre nom.'], ['[name=joindre]', joignable, 'Indiquez un téléphone (10 chiffres) ou un e-mail valide.']]
    .map(([s, bon, mot]) => ({el: form.querySelector(s), bon, mot})).filter(c => c.el);
  const juste = c => c.bon(c.el.value.trim());
  const montre = (c, faux) => { c.cible.setAttribute('aria-invalid', faux); c.m.textContent = faux ? c.mot : ''; };
  // Chaque message se place sous son champ et disparaît à la correction
  champs.forEach(c => {
    const groupe = c.el.type === 'radio' && c.el.closest('fieldset'); c.cible = groupe || c.el;
    c.m = document.createElement('span'); c.m.className = 'faute'; c.m.id = 'faute-' + c.el.name; groupe ? groupe.append(c.m) : c.el.after(c.m); c.cible.setAttribute('aria-describedby', c.m.id);
    c.cible.addEventListener('input', () => { if (c.m.textContent && juste(c)) montre(c, false); });
  });
  form.onsubmit = ev => {
    ev.preventDefault(); if (bouton.disabled) return;
    champs.forEach(c => montre(c, !juste(c))); etat.textContent = '';
    const premier = champs.find(c => !juste(c)); if (premier) { premier.el.focus(); return; }
    bouton.disabled = true; bouton.textContent = 'Envoi en cours…';
    // Ce que contient le formulaire part vers src/pages/api/demande.ts ; la confirmation n'apparaît que si l'API de l'agence l'a enregistré
    const envoi = JSON.stringify({...Object.fromEntries(new FormData(form)), page: location.pathname});
    fetch('/api/demande', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: envoi, signal: AbortSignal.timeout(12000)}).then(r => r.ok && r.json()).then(r => r?.ok === true, () => false).then(parti => {
      bouton.disabled = false; bouton.textContent = dit;
      if (!parti) { etat.textContent = 'Votre demande n’est pas partie. Réessayez, ou appelez-nous au 01 73 64 56 10.'; bouton.focus(); return; }
      const merci = document.createElement('div'); merci.className = 'merci'; merci.tabIndex = -1; merci.setAttribute('role', 'status');
      merci.innerHTML = '<h3>Votre demande est envoyée</h3><p>Nous vous répondons sous 48 h ouvrées, à ce contact&nbsp;: <b></b></p><button class="btn trait" type="button">Écrire une autre demande</button>';
      merci.querySelector('b').textContent = form.querySelector('[name=joindre]').value.trim();
      merci.querySelector('button').onclick = () => { merci.remove(); form.hidden = false; form.querySelectorAll('textarea').forEach(t => t.value = ''); (form.querySelector('textarea') || champs[0].el).focus(); };
      form.hidden = true; form.after(merci); merci.focus({preventScroll: true});
      // La page a raccourci : on attend sa nouvelle hauteur avant de vérifier que la confirmation est bien visible
      setTimeout(() => { lenis?.resize(); const r = merci.getBoundingClientRect(); if (r.top < 100 || r.bottom > innerHeight) lenis ? lenis.scrollTo(merci, {offset: -140}) : merci.scrollIntoView({block: 'center'}); }, 120);
    });
  };
}

// Ligne brisée aux angles arrondis. Un point peut fixer son propre rayon : [x, y, r]
function angles(pts, rayon) {
  pts = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1); // deux points confondus casseraient l'arrondi
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], n = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const k = Math.min(b[2] ?? rayon, n(a, b) / 2, n(b, c) / 2), v = q => { const l = n(b, q) || 1; return [b[0] + (q[0] - b[0]) / l * k, b[1] + (q[1] - b[1]) / l * k]; };
    d += `L${v(a)}Q${b[0]},${b[1]} ${v(c)}`;
  }
  return d + `L${pts.at(-1)[0]},${pts.at(-1)[1]}`;
}
// Détails du trait fin : une cheminée au-dessus d'une photo, des marches pour descendre d'un niveau
const cheminee = (x, y, sens, petit) => { const l = petit ? 10 : 15, h = petit ? 18 : 28, k = petit ? 2.5 : 4; return [[x - sens * l, y, k], [x - sens * l, y - h, k], [x + sens * l, y - h, k], [x + sens * l, y, k]]; };
const marches = (x, y, dx, dy, n, k) => Array.from({length: n}, (_, i) => [[x + dx * i, y + dy * i, k], [x + dx * i, y + dy * (i + 1), k]]).flat();
// Fin du tracé : depuis x, des marches vont vers le centre et rejoignent le bloc grenat en X. f = haut du bloc, libre = blanc au-dessus de lui
function descente(x, L, f, libre, petit) {
  const n = 4, sens = x > L / 2 ? -1 : 1, dx = sens * (petit ? 18 : 32), dy = Math.min(petit ? 14 : 24, libre * .1), h = f - libre * .72, X = petit ? L / 2 : x + sens * 210;
  return {X, pts: [[x, h], ...marches(X - dx * (n - 1), h, dx, dy, n, petit ? 2.5 : 4), [X, f + 2]]};
}
// Hauteur du tracé en n + 1 points réguliers, calculée d'après ses droites et ses arrondis.
// getPointAtLength donne la même chose, mais bloque l'accueil plus de deux secondes
function hauteurs(chemin, total, n) {
  const pts = []; let x = 0, y = 0, l = 0;
  const va = (a, b) => { l += Math.hypot(a - x, b - y); x = a; y = b; pts.push([l, y]); };
  for (const [, c, v] of chemin.getAttribute('d').matchAll(/([MLQ])([^MLQ]*)/g)) {
    const k = v.trim().split(/[\s,]+/).map(Number);
    if (c === 'M') { [x, y] = k; pts.push([0, y]); } else if (c === 'L') va(k[0], k[1]);
    else { const [a, b] = [x, y]; for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; va(u * u * a + 2 * u * t * k[0] + t * t * k[2], u * u * b + 2 * u * t * k[1] + t * t * k[3]); } }
  }
  const r = []; for (let i = 0, j = 1; i <= n; i++) { const but = l * i / n; while (j < pts.length - 1 && pts[j][0] < but) j++; const [p, q] = [pts[j - 1], pts[j]], e = q[0] - p[0]; r.push(e ? mix(p[1], q[1], borne((but - p[0]) / e)) : q[1]); }
  return r;
}

// Un prix en euros, avec des espaces entre les milliers
const euros = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€';
