{
// Barème du 16 janvier 2026 : prix maximal de la tranche, forfait en euros ou taux en %
const TRANCHES = [[53000, 4000], [100000, 5000], [250000, 5, 1], [700000, 4.5, 1], [Infinity, 3.5, 1]];
const regle = $('#prix');
function calcule() {
  const p = +regle.value, i = TRANCHES.findIndex(t => p <= t[0]), [, v, taux] = TRANCHES[i];
  $('#dit').textContent = euros(p); regle.style.setProperty('--v', (p - regle.min) / (regle.max - regle.min) * 100 + '%'); regle.setAttribute('aria-valuetext', euros(p));
  $('#part').innerHTML = taux ? `Nos honoraires, au maximum <b>${euros(Math.round(p * v / 100))}</b>` : `Nos honoraires, au forfait <b>${euros(v)}</b>`;
  $$('#tranches div').forEach((d, k) => d.classList.toggle('ici', k === i));
}
regle.oninput = calcule; calcule();

// Le trait ne sert ici qu'aux étapes : il entre sous leur titre et s'arrête à la signature
const main = $('main'), chemin = $('.fil .p'), details = $('#details'), tete = $('header'), ligne = $('.ligne');
let table = [], total = 0, arrets = [], vise = 0, vu = 0;
function trace() {
  lenis?.resize();
  const L = main.offsetWidth, petit = innerWidth <= 860, axe = petit ? 13 : L / 2, o = main.getBoundingClientRect(), pts = [];
  const haut = el => el.getBoundingClientRect().top - o.top, long = () => { chemin.setAttribute('d', angles(pts, 60)); return chemin.getTotalLength(); };
  const titres = [...ligne.querySelectorAll('li h3')], liste = haut(ligne.querySelector('ol'));
  pts.push(...(petit ? [[axe, liste - 20]] : [[-20, liste - 70], [axe, liste - 70]]));
  details.innerHTML = '';
  arrets = titres.map((h, i) => { const y = haut(h) + h.offsetHeight / 2; pts.push([axe, y]); const a = long(); if (i < titres.length - 1) pts.pop(); const n = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); n.setAttribute('class', 'arret'); n.setAttribute('cx', axe); n.setAttribute('cy', y); details.append(n); return {n, a}; });
  total = long(); table = []; const pas = total / 600; for (let i = 0, t = 0; i <= 600; i++) { t = Math.max(chemin.getPointAtLength(pas * i).y, t + pas * .12); table.push(t); }
  chemin.style.strokeDasharray = total; vu = Math.min(vu, total);
}
function dessine() {
  chemin.style.strokeDashoffset = total - vu; chemin.style.opacity = vu < 2 ? 0 : 1;
  arrets.forEach(o => o.n.classList.toggle('vu', vu >= o.a - 4));
}
let avant = 0;
function maj(change) {
  if (change) trace();
  tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY;
  if (calme) { vise = vu = total; dessine(); return; }
  const y = -main.getBoundingClientRect().top + innerHeight * .7; let i = 0; while (i < 600 && table[i] < y) i++;
  vise = total * i / 600; if (change) dessine();
}
suivre(maj);
let haut = 0; new ResizeObserver(() => { if (main.offsetHeight !== haut) { haut = main.offsetHeight; maj(true); } }).observe(main);
if (!calme) { let tp = 0, t0 = 0; (function anime(t = 0) {
  const dt = Math.min(.1, (t - tp) / 1000); tp = t; if (total && !t0) t0 = t;
  if (total && t - t0 < 600 && scrollY > innerHeight && vise - vu > 300) vu = vise - 60; // arrivée au milieu de la page : le tracé est déjà là
  if (Math.abs(vise - vu) > .5) { vu += (vise - vu) * (1 - Math.exp(-dt * 4.5)); dessine(); }
  requestAnimationFrame(anime);
})(); }
menuMobile(); formulaire();
}
