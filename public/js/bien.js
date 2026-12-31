{
const main = $('main'), chemin = $('.fil .p'), details = $('#details'), fin = $('.fin'), fond = $('.fond'), tete = $('header'), barre = $('.barre');
const cadre = $('[data-cadre]'), img = cadre.querySelector('img'), boiteE = $('.echelle');
let table = [], total = 0, debut = 0, dets = [], xFin = 0, q = 0, vise = 0, vu = 0;
function trace() {
  const L = main.offsetWidth, petit = innerWidth <= 860, e = petit ? 13 : 24, R = petit ? 39 : 60, coin = petit ? 18 : 40, g = parseFloat(getComputedStyle(cadre.parentElement).paddingLeft) - e, pts = []; // un seul bord de page, celui du cadre de la photo
  const long = () => { chemin.setAttribute('d', angles(pts, R)); return chemin.getTotalLength(); };
  const boite = el => { const o = main.getBoundingClientRect(), r = el.getBoundingClientRect(); return {g: r.left - o.left, d: r.right - o.left, h: r.top - o.top, b: r.bottom - o.top}; };
  details.innerHTML = ''; dets = [];
  // Les pièces : des carrés de surface proportionnelle, sur une rangée ou deux au téléphone
  const rangs = B.s.length ? (petit ? [B.s.slice(0, 2), B.s.slice(2)] : [B.s]) : [], cote = v => Math.sqrt(v), ec = petit ? 14 : 30;
  const larg = L - 2 * (petit ? 28 : g + 40), u = Math.min(petit ? 60 : 74, ...rangs.map(r => (larg - ec * (r.length - 1)) / r.reduce((s, p) => s + cote(p[1]), 0)));
  const hauts = rangs.map(r => Math.max(...r.map(p => cote(p[1]))) * u);
  if (rangs.length) boiteE.style.height = hauts.reduce((a, b) => a + b, 0) + (rangs.length - 1) * 46 + 'px';
  lenis?.resize();
  // Une seule photo, sans surfaces de pièces : le trait longe la photo et descend tout droit, sans revenir sur ses pas
  const r = boite(cadre), cg = g, cd = Math.min(r.d + e, L - g), droit = !rangs.length && B.ph.length < 2;
  pts.push([-20, r.h - e], [cd, r.h - e], [cd, r.b + e]); if (!droit) pts.push([cg, r.b + e]); debut = long(); if (droit) pts.pop();
  let x = rangs.length ? g : droit ? cd : L - g;
  if (rangs.length) {
    let y = boite(boiteE).h;
    rangs.forEach((rg, k) => {
      y += hauts[k] + (k ? 46 : 0); const sens = k % 2 ? -1 : 1, tot = rg.reduce((a, p) => a + cote(p[1]) * u, 0) + ec * (rg.length - 1);
      let px = sens > 0 ? (petit ? 28 : g + 40) : L - 28; if (petit) px += sens * (larg - tot) / 2;
      pts.push([sens > 0 ? g : L - g, y, coin]);
      rg.forEach(([nom, v]) => {
        const c = cote(v) * u; pts.push([px, y, 3], [px, y - c, 14], [px + sens * c, y - c, 14], [px + sens * c, y, 3]);
        const b = long(); [[nom, -4, ''], [v.toLocaleString('fr-FR', {minimumFractionDigits: v % 1 ? 2 : 0}) + ' m²', petit ? 15 : 21, 's']].forEach(([t, dy, k2]) => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'text'); n.textContent = t; n.setAttribute('x', px + sens * c / 2); n.setAttribute('y', y - c / 2 + dy); n.setAttribute('class', k2); details.append(n); dets.push({n, b}); });
        px += sens * (c + ec);
      });
      x = sens > 0 ? L - g : g; pts.push([x, y, coin]);
    });
  } else if (!droit) { const s = boite($('.resume')); pts.push([cg, s.h + e], [x, s.h + e]); }
  const f = boite(fin); xFin = x; pts.push([x, f.h + 2]); total = long(); // cheminée et marches : seulement sur l'accueil et Nos biens
  table = []; const pas = total / 1000, H = hauteurs(chemin, total, 1000); for (let i = 0, t = 0; i <= 1000; i++) { t = Math.max(H[i], t + pas * .03); table.push(t); }
  chemin.style.strokeDasharray = total;
}
function dessine() {
  chemin.style.strokeDashoffset = total - vu;
  q = Math.max(q, doux(borne(vu / (debut * .8)))); cadre.style.clipPath = q > .999 ? '' : `inset(0 0 ${(1 - q) * 100}% 0 round 36px)`; img.style.transform = `scale(${mix(1.14, 1, q)})`;
  dets.forEach(o => o.n.classList.toggle('vu', vu >= o.b - 4));
}
let avant = 0;
function maj(change) {
  if (change) trace();
  tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY;
  const r = fin.getBoundingClientRect(); barre.classList.toggle('range', r.top < innerHeight * .9);
  if (calme) { vise = vu = total; dessine(); return; }
  const y = -main.getBoundingClientRect().top + innerHeight * .8; let i = 0; while (i < 1000 && table[i] < y) i++;
  vise = Math.max(debut, total * i / 1000);
  const f = doux(borne((innerHeight * .9 - r.top) / (innerHeight * .55))); fond.style.clipPath = `circle(${f * Math.hypot(innerWidth, r.height)}px at ${xFin}px 0)`; $('.contact').style.opacity = borne((f - .12) * 4);
}
suivre(maj);
let haut = 0; new ResizeObserver(() => { if (main.offsetHeight !== haut) { haut = main.offsetHeight; maj(true); } }).observe(main);
if (!calme) { let tp = 0, t0 = 0; (function anime(t = 0) {
  const dt = Math.min(.1, (t - tp) / 1000); tp = t; if (total && !t0) t0 = t;
  if (total && t - t0 < 600 && scrollY > innerHeight && vise - vu > 300) vu = vise - 60; // arrivée au milieu de la page : le tracé est déjà là
  if (Math.abs(vise - vu) > .5) { const v = (vise - vu) * (1 - Math.exp(-dt * 4.5)); vu += t - t0 < 2200 ? Math.min(v, dt * 2600) : v; dessine(); }
  requestAnimationFrame(anime);
})(); }

// Photos en grand
const dia = $('dialog'); let n = 0;
const montre = k => { n = (k + B.ph.length) % B.ph.length; dia.querySelector('img').src = B.ph[n]; dia.querySelector('img').alt = B.vues[n]; dia.querySelector('span').textContent = `${n + 1} sur ${B.ph.length}`; };
$$('[data-vue]').forEach(b => b.onclick = () => { montre(+b.dataset.vue); dia.showModal(); lenis?.stop(); document.documentElement.classList.add('fige'); });
dia.onclose = () => { document.documentElement.classList.remove('fige'); lenis?.start(); }; dia.querySelector('.ferme').onclick = () => dia.close();
dia.querySelectorAll('[data-pas]').forEach(b => b.onclick = () => montre(n + +b.dataset.pas));
dia.onclick = ev => { if (ev.target === dia || ev.target.tagName === 'IMG' && horsImage(ev)) dia.close(); };
// L'image est ajustée dans son cadre : un clic à côté d'elle ferme, comme on s'y attend
const horsImage = ev => { const i = ev.target, r = i.getBoundingClientRect(), m = 24, w = r.width - 2 * m, h = r.height - 2 * m, k = Math.min(w / i.naturalWidth, h / i.naturalHeight); return Math.abs(ev.clientX - r.left - r.width / 2) > i.naturalWidth * k / 2 || Math.abs(ev.clientY - r.top - r.height / 2) > i.naturalHeight * k / 2; };
if (B.ph.length < 2) dia.querySelectorAll('[data-pas]').forEach(b => b.hidden = true);
let x0 = null; dia.ontouchstart = ev => { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; };
dia.ontouchend = ev => { const dx = x0 === null ? 0 : ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) montre(n + (dx < 0 ? 1 : -1)); x0 = null; };
dia.onkeydown = ev => { if (ev.key === 'ArrowLeft') montre(n - 1); if (ev.key === 'ArrowRight') montre(n + 1); };

// « Tous nos biens » ramène au bien quitté quand on vient de la liste
$('.retour').addEventListener('click', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.shiftKey || !document.referrer || history.length < 2) return;
  const d = new URL(document.referrer); if (d.origin === location.origin && /\/biens(\.html)?$/.test(d.pathname)) {
    const sauts = history.state?.sauts || 0; if (location.hash && !sauts) return; // sans défilement doux, le nombre d'étapes est inconnu : le lien ouvre la liste
    ev.preventDefault(); history.go(-1 - sauts); }
});
menuMobile(); formulaire();
}
