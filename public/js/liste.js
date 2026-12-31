{
const grille = $('#tout');
// Le trait part d'une cheminée, descend entre les deux colonnes en dévoilant les photos, puis rejoint le bloc grenat par des marches
const main = $('main'), chemin = $('.fil .p'), fin = $('.fin'), fond = $('.fond'), tete = $('header');
let table = [], total = 0, debut = 0, axe = 0, xFin = 0, vise = 0, vu = 0, photos = [];
function trace() {
  lenis?.resize();
  const L = main.offsetWidth, petit = innerWidth <= 860, R = petit ? 39 : 60, o = main.getBoundingClientRect(), haut = el => el.getBoundingClientRect().top - o.top, pts = [];
  const long = () => { chemin.setAttribute('d', angles(pts, R)); return chemin.getTotalLength(); };
  const f = haut(fin), libre = f - haut(grille) - grille.offsetHeight, y = haut(grille) + (petit ? 24 : 40); axe = petit ? 13 : L / 2;
  pts.push([-20, y]); if (!petit) pts.push(...cheminee(axe - R - 40, y, 1)); pts.push([axe, y], [axe, y + 2 * R]); debut = long(); pts.pop();
  photos = [...grille.querySelectorAll('.ph')].map(el => { const a = debut + haut(el) - y - 2 * R; return {el, img: el.querySelector('img'), a, b: a + el.offsetHeight * .8}; });
  const d = descente(axe, L, f, libre, petit); xFin = d.X; pts.push(...d.pts); total = long();
  table = []; const H = hauteurs(chemin, total, 1000); for (let i = 0, t = 0; i <= 1000; i++) { t = Math.max(H[i], t); table.push(t); }
  chemin.style.strokeDasharray = total; vu = Math.min(vu, total);
}
function dessine() {
  chemin.style.strokeDashoffset = total - vu;
  for (const s of photos) { s.q = Math.max(s.q || 0, doux(borne((vu - s.a) / (s.b - s.a)))); s.el.style.clipPath = s.q > .999 ? '' : `inset(0 0 ${(1 - s.q) * 100}% 0 round 36px)`; s.img.style.transform = `scale(${mix(1.14, 1, s.q)})`; }
}
let avant = 0;
function maj(change) {
  if (change) trace();
  tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY;
  if (calme) { vise = vu = total; dessine(); return; }
  const y = -main.getBoundingClientRect().top + innerHeight * .85; let i = 0; while (i < 1000 && table[i] < y) i++;
  vise = Math.max(debut, total * i / 1000); if (change) dessine();
  const r = fin.getBoundingClientRect(), f = doux(borne((innerHeight * .9 - r.top) / (innerHeight * .55))); fond.style.clipPath = `circle(${f * Math.hypot(innerWidth, r.height)}px at ${xFin}px 0)`; $('.contact').style.opacity = borne((f - .12) * 4);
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
