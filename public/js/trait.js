{
const main = $('main'), chemin = $('#fil .p'), details = $('#details'), fond = $('.fond'), fin = $('.fin'), tete = $('header');
const entree = $('.plan .entree'), murs = $('.plan .murs'), detPlan = $$('.plan .det, .plan text');
let table = [], total = 0, stations = [], dets = [], debut = 0;

/* La rue : le trait longe le sol, chaque façade se dessine à son passage.
   Chaque élément occupe une largeur l ; tout est exprimé en unités u. */
const fen = (xs, ys, w = 28, h = 34) => ys.flatMap(y => xs.map(x => `M${x} ${y + h}V${y}H${x + w}V${y + h}ZM${x + w / 2} ${y}V${y + h}`));
const RUE = {
  arbre: {l: 74},
  maison: {l: 150, p: [[8, 0, 3], [8, -104, 3], [75, -160, 5], [96, -143, 2], [96, -172, 2], [114, -172, 2], [114, -128, 2], [142, -104, 3], [142, 0, 3]],
    d: ['M34 0V-46H62V0', 'M88 -26V-62H118V-26ZM103 -26V-62', 'M60 -84V-116H90V-84ZM75 -84V-116']},
  immeuble: {l: 190, p: [[8, 0, 8], [8, -210, 8], [30, -262, 15], [52, -262, 5], [52, -286, 5], [76, -286, 5], [76, -262, 5], [160, -262, 15], [182, -210, 8], [182, 0, 8]],
    d: [...fen([28, 80, 132], [-196, -150, -106]), ...[-162, -116, -72].map(y => [28, 80, 132].map(x => `M${x - 5} ${y}H${x + 33}`).join('')), 'M44 -224V-250H64V-224M126 -224V-250H146V-224', 'M80 0V-44H110V0', 'M28 -14V-44H58V-14ZM132 -14V-44H162V-14Z']},
  boutique: {l: 270, p: [[8, 0, 8], [8, -168, 8], [40, -218, 15], [186, -218, 5], [186, -244, 5], [214, -244, 5], [214, -218, 5], [230, -218, 15], [262, -168, 8], [262, 0, 8]],
    d: [...fen([42, 121, 200], [-154], 28, 36), 'M20 -12V-62H100V-12ZM60 -62V-12', 'M170 -12V-62H250V-12ZM210 -62V-12'], plein: ['M8 -108H262V-76H8Z', 'M119 0V-62H151V0Z'], texte: [135, -85]}
};
function rue(r, L, petit, bord) {
  const suite = petit ? ['arbre', 'boutique', 'maison'] : ['maison', 'arbre', 'immeuble', 'boutique', 'immeuble', 'arbre', 'maison'];
  const larg = suite.reduce((s, k) => s + RUE[k].l, 0), marge = bord + (petit ? 14 : 30), u = Math.min((L - 2 * marge) / larg, (r.b - r.h) / 292);
  const ds = [], ecart = (L - 2 * marge - larg * u) / (suite.length + 1); let x = marge + ecart;
  const abs = d => d.match(/[MHVZ][^MHVZ]*/g).map(c => { const n = c.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number); return c[0] === 'M' ? `M${x + n[0] * u} ${r.b + n[1] * u}` : c[0] === 'H' ? `H${x + n[0] * u}` : c[0] === 'V' ? `V${r.b + n[0] * u}` : 'Z'; }).join('');
  for (const k of suite) {
    const e = RUE[k], fin = x + e.l * u;
    if (k === 'arbre') { const a = x + 37 * u, b = r.b - 92 * u, q = 36 * u; ds.push({d: `M${a} ${r.b}V${b + q}`, x: a, c: 'd mur'}, {d: `M${a} ${b + q}A${q} ${q} 0 1 1 ${a + .01} ${b + q}`, x: a + q, c: 'd mur'}); }
    else {
      ds.push({d: angles(e.p.map(([a, b, c]) => [x + a * u, r.b + b * u, c * u]), 0), x: x + 8 * u, c: 'd mur'});
      e.d.forEach(d => ds.push({d: abs(d), x: fin, c: 'd'}));
      e.plein?.forEach(d => ds.push({d: abs(d), x: fin, c: 'd plein'}));
      if (e.texte) ds.push({t: '117', x: fin, a: x + e.texte[0] * u, b: r.b + e.texte[1] * u});
    }
    x = fin + ecart;
  }
  return ds;
}
const long = (pts, r) => { chemin.setAttribute('d', angles(pts, r)); return chemin.getTotalLength(); };

function trace() {
  lenis?.resize(); // la hauteur défilable suit toujours le contenu
  const base = main.getBoundingClientRect(), L = main.offsetWidth, petit = innerWidth <= 860, e = petit ? 13 : 24, R = petit ? 39 : 60, bord = parseFloat(getComputedStyle($('.rue')).paddingLeft) - e, pts = []; // angles parallèles à ceux des photos ; un seul bord de page, celui des cadres
  const boite = el => { const r = el.getBoundingClientRect(), m = +(el.dataset.marge || 0) / (petit ? 2 : 1); return {g: r.left - base.left, d: r.right - base.left, h: r.top - base.top - m, b: r.bottom - base.top + m}; };
  const vus = new Map(stations.map(s => [s.el, s.q])); stations = []; details.innerHTML = ''; dets = [];
  $$('[data-fil]').forEach((el, i) => {
    const r = boite(el), s = el.dataset.fil, prec = pts.at(-1);
    if (s === 'rue') {
      const g = bord, haut = boite($('.rue')).h, ds = rue(r, L, petit, bord), coin = petit ? 18 : 40;
      pts.push([prec[0], haut - (petit ? 34 : 60)], [g, haut - (petit ? 34 : 60)], [g, r.b, coin]);
      const a = long(pts, R); pts.push([L - g, r.b, coin]);
      const b = long(pts, R); dets = ds.map(o => {
        const n = document.createElementNS('http://www.w3.org/2000/svg', o.t ? 'text' : 'path');
        if (o.t) { n.textContent = o.t; n.setAttribute('x', o.a); n.setAttribute('y', o.b); } else { n.setAttribute('d', o.d); n.setAttribute('pathLength', 1); n.setAttribute('class', o.c); }
        details.append(n); return {n, x: o.x, a, b};
      });
      return;
    }
    if (s === 'droit') { // la ligne descend entre les deux colonnes et dévoile chaque photo à son passage
      const y0 = Math.max(r.h, prec[1]) + 2 * R; pts.push([prec[0], y0]); const l = long(pts, R); pts.pop();
      el.querySelectorAll('.ph').forEach(f => { const c = boite(f), a = l + c.h - y0; stations.push({el: f, img: f.querySelector('img'), a, b: a + (c.b - c.h) * .8, q: vus.get(f) || 0}); });
      return;
    }
    if (s === 'bord') { // la ligne longe le contenu par la marge de droite
      const x = L - bord; pts.push([prec[0], r.h], [x, r.h], [x, r.b]); return;
    }
    const cote = x => borne(x, petit ? 13 : 24, L - (petit ? 13 : 24)), loin = cote(s === 'd' ? r.d + e : r.g - e), pres = cote(s === 'd' ? r.g - e : r.d + e);
    const h = i && Math.abs(prec[1] - r.h + e) < R ? prec[1] : r.h - e; // deux cadres voisins partagent la même ligne
    if ('marches' in el.dataset && !petit) { // des marches remplacent la courbe entre deux biens
      const [x, y] = pts.pop(), n = h - y > 130 ? 5 : 4, dx = 32 * Math.sign(loin - x); pts.push(...marches(x - dx * (n - 1) / 2, y, dx, (h - y) / n, n, 4));
    } else pts.push([i ? prec[0] : -20, h]);
    if (el.dataset.cheminee) pts.push(...cheminee(mix(prec[0], loin, +el.dataset.cheminee), h, Math.sign(loin - prec[0]), petit));
    const a = i ? long([...pts, [loin, h]], R) : 0;
    pts.push([loin, h], [loin, r.b + e], [pres, r.b + e]);
    const b = long(pts, R); if (!i) debut = b;
    if (el.classList.contains('ph')) stations.push({el, img: el.querySelector('img'), a: a - (i ? Math.abs(loin - pres) : 0), b: mix(a, b, .8), q: vus.get(el) || 0});
  });
  const f = boite(fin), y = f.h - (petit ? 60 : 110), X = petit ? L / 2 : boite($('.plan')).g + (boite($('.plan')).d - boite($('.plan')).g) * 300 / 640;
  fin.dataset.x = X;
  if (petit) { const x = pts.at(-1)[0], dx = 18 * Math.sign(X - x), h = f.h - 106; pts.push([x, h], ...marches(X - dx * 3, h, dx, 14, 4, 2.5), [X, f.h + 2]); } // au téléphone, les marches descendent vers le bloc grenat
  else pts.push([pts.at(-1)[0], y], [X, y], [X, f.h + 2]);
  total = long(pts, R);
  // Position de défilement associée à chaque point : 1 px de page pour 14 px de trait au plus
  table = []; const pas = total / 1200, H = hauteurs(chemin, total, 1200);
  for (let i = 0, t = 0; i <= 1200; i++) { t = Math.max(H[i], t + pas * .07); table.push(t); }
  chemin.style.strokeDasharray = total;
}

let vise = 0, vu = 0, vuPlan = 0, visePlan = 0;
function dessine() {
  chemin.style.strokeDashoffset = total - vu;
  const p = chemin.getPointAtLength(vu);
  for (const s of stations) {
    s.q = Math.max(s.q, doux(borne((vu - s.a) / (s.b - s.a)))); // une photo révélée le reste
    s.el.style.clipPath = s.q > .999 ? '' : `inset(0 0 ${(1 - s.q) * 100}% 0 round 36px)`; s.img.style.transform = `scale(${mix(1.18, 1, s.q)})`;
  }
  for (const o of dets) o.n.classList.toggle('vu', vu >= o.b || vu > o.a && p.x >= o.x - 4);
}
function dessinePlan() { entree.style.strokeDashoffset = 1 - borne(vuPlan * 5); murs.style.strokeDashoffset = 1 - borne((vuPlan - .2) / .8); detPlan.forEach((d, i) => d.classList.toggle('vu', vuPlan > .45 + i * .035)); }
let avant = 0;
function maj(change) {
  if (change) trace();
  tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY;
  if (calme) { vise = vu = total; vuPlan = 1; dessine(); dessinePlan(); return; }
  const y = -main.getBoundingClientRect().top + innerHeight * .8;
  let i = 0; while (i < 1200 && table[i] < y) i++;
  vise = Math.max(debut, total * i / 1200);
  const r = fin.getBoundingClientRect(), q = doux(borne((innerHeight * .85 - r.top) / (innerHeight * .6)));
  fond.style.clipPath = `circle(${q * Math.hypot(innerWidth, r.height)}px at ${fin.dataset.x}px 0)`;
  $('.vente').style.opacity = borne((q - .12) * 4);
  const pl = $('.plan').getBoundingClientRect(); visePlan = q < .5 ? 0 : borne((innerHeight * .95 - pl.top) / Math.min(pl.height * 1.25, innerHeight * .8));
  if (scrollY > document.documentElement.scrollHeight - innerHeight - 4) visePlan = 1;
}
suivre(maj);
// Quand la hauteur de la page change, le trait et le défilement se recalent
let haut = 0;
new ResizeObserver(() => { if (main.offsetHeight !== haut) { haut = main.offsetHeight; maj(true); } }).observe(main);
// Un bouton de demande mène au formulaire, déjà rempli selon le contexte
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-projet]'); if (!a) return;
  $(`[name=projet][value=${a.dataset.projet}]`).checked = true; adresse();
  if (!message.value.trim() || message.value === auto) message.value = auto = textes[a.dataset.projet] = a.dataset.message || ''; // on n'efface jamais un texte saisi
});
const message = $('[name=message]'); let auto = '';
const textes = {bailleur: 'Je souhaite mettre mon bien en location.'}; // message proposé pour chaque projet
function adresse() { $('#adresse').hidden = !/vendre|bailleur/.test($('[name=projet]:checked').value); }
$$('[name=projet]').forEach(r => r.onchange = () => { adresse(); if (!message.value.trim() || message.value === auto) message.value = auto = textes[r.value] || ''; });
// Le trait rattrape en douceur la position de défilement : sans cette boucle, il s'affiche d'un coup
if (!calme) { let tp = 0, t0 = 0; (function anime(t = 0) {
  const dt = Math.min(.1, (t - tp) / 1000); tp = t; if (total && !t0) t0 = t;
  if (total && t - t0 < 600 && scrollY > innerHeight && vise - vu > 300) vu = vise - 60; // arrivée au milieu de la page : le tracé est déjà là
  if (Math.abs(vise - vu) > .5) { const v = (vise - vu) * (1 - Math.exp(-dt * 4.5)); vu += t - t0 < 2200 ? Math.min(v, dt * 1900) : v; dessine(); }
  if (Math.abs(visePlan - vuPlan) > .001) { vuPlan += (visePlan - vuPlan) * (1 - Math.exp(-dt * 3)); if (visePlan === 1 && vuPlan > .995) vuPlan = 1; dessinePlan(); }
  requestAnimationFrame(anime);
})(); }
menuMobile(); formulaire();
}
