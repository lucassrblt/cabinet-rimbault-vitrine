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

// Bande de photos : le défilement est celui du navigateur, les boutons et le repère s'y ajoutent
const bande = $('.bande'); if (bande) {
  const vues = [...bande.children], outils = $('.defile'), repere = outils.querySelector('p'), boutons = [...outils.querySelectorAll('button')];
  let but = null, fini = 0, dit = '';
  const bout = () => bande.scrollWidth - bande.clientWidth;
  const va = v => { but = Math.min(v.offsetLeft, bout()); bande.scrollTo({left: but, behavior: calme ? 'instant' : 'smooth'}); };
  const place = () => {
    const x = bande.scrollLeft, l = bande.clientWidth, max = bout(), tient = max < 3; outils.hidden = tient; bande.classList.toggle('pilote', !tient); if (tient) return;
    const la = vues.map((v, i) => Math.min(v.offsetLeft + v.offsetWidth, x + l) - Math.max(v.offsetLeft, x) > v.offsetWidth * .6 ? i + 2 : 0).filter(Boolean), a = la[0], b = la.at(-1);
    const mot = a === b ? `<b>Photo </b>${a} sur ${B.ph.length}` : `<b>Photos </b>${a} à ${b} sur ${B.ph.length}`; if (a && mot !== dit) repere.innerHTML = dit = mot;
    boutons[0].setAttribute('aria-disabled', x < 3); boutons[1].setAttribute('aria-disabled', x > max - 3);
  };
  boutons.forEach(b => b.onclick = () => {
    if (b.getAttribute('aria-disabled') === 'true') return;
    const x = but ?? bande.scrollLeft, l = bande.clientWidth; let v;
    if (+b.dataset.sens > 0) v = vues.find(v => v.offsetLeft > x + 3 && v.offsetLeft + v.offsetWidth > x + l) || vues.at(-1); // la première qui n'est pas entière
    else { const k = Math.max(0, vues.findLastIndex(v => v.offsetLeft < x - 3)), d = vues[k].offsetLeft + vues[k].offsetWidth; v = vues.find((v, i) => i === k || d - v.offsetLeft <= l); }
    va(v);
  });
  // Au clavier, la photo choisie se montre en entier
  bande.addEventListener('focusin', ev => { const v = ev.target.closest('li'), x = bande.scrollLeft; if (v && ev.target.matches(':focus-visible') && (v.offsetLeft < x || v.offsetLeft + v.offsetWidth > x + bande.clientWidth)) va(v); });
  bande.addEventListener('scroll', () => {
    clearTimeout(fini); fini = setTimeout(() => { but = null; }, 150); place();
    const loin = bande.scrollLeft + 2 * bande.clientWidth; vues.forEach(v => { if (v.offsetLeft < loin) v.querySelector('img').loading = 'eager'; }); // les suivantes se préparent dès qu'on défile
  }, {passive: true});
  // Un geste horizontal appartient à la bande ; un geste vertical continue de faire défiler la page
  bande.addEventListener('wheel', ev => { if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) ev.stopPropagation(); }, {passive: true});
  new ResizeObserver(place).observe(bande); place();
}

// Photos en grand
const dia = $('dialog'); let n = 0;
const grande = dia.querySelector('img'), tour = k => (k + B.ph.length) % B.ph.length, pretes = {};
const montre = k => {
  n = tour(k); grande.src = B.ph[n]; grande.alt = B.vues[n]; dia.querySelector('span').textContent = `${n + 1} sur ${B.ph.length}`;
  [n + 1, n - 1].map(tour).forEach(v => { if (v !== n && !pretes[v]) { pretes[v] = new Image(); pretes[v].src = B.ph[v]; } }); // les voisines sont déjà là quand on avance
};
$$('[data-vue]').forEach(b => b.onclick = () => { montre(+b.dataset.vue); dia.showModal(); lenis?.stop(); document.documentElement.classList.add('fige'); });
dia.onclose = () => { document.documentElement.classList.remove('fige'); lenis?.start(); }; dia.querySelector('.ferme').onclick = () => dia.close();
dia.querySelectorAll('[data-pas]').forEach(b => b.onclick = () => montre(n + +b.dataset.pas));
dia.onclick = ev => { if (ev.target === dia || ev.target.tagName === 'IMG' && horsImage(ev)) dia.close(); };
// L'image est ajustée dans son cadre : un clic à côté d'elle ferme, comme on s'y attend
const horsImage = ev => { const i = ev.target, r = i.getBoundingClientRect(), m = 24, w = r.width - 2 * m, h = r.height - 2 * m, k = Math.min(w / i.naturalWidth, h / i.naturalHeight); return Math.abs(ev.clientX - r.left - r.width / 2) > i.naturalWidth * k / 2 || Math.abs(ev.clientY - r.top - r.height / 2) > i.naturalHeight * k / 2; };
if (B.ph.length < 2) dia.querySelectorAll('[data-pas]').forEach(b => b.hidden = true);
// La photo suit le doigt, puis la suivante arrive du même côté. Pincer pour agrandir reste possible
let x0 = null, y0 = 0, dx = 0; const lache = () => { x0 = null; dx = 0; grande.style.translate = ''; };
const arrive = (de, o) => { if (!calme) grande.animate([{translate: de + 'px 0', opacity: o}, {translate: '0 0', opacity: 1}], {duration: 280, easing: 'cubic-bezier(.2,.7,.1,1)'}); };
dia.addEventListener('touchstart', ev => { lache(); if (ev.touches.length === 1 && B.ph.length > 1 && !(window.visualViewport?.scale > 1.01)) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; } }, {passive: true});
dia.addEventListener('touchmove', ev => { if (x0 === null) return; const x = ev.touches[0].clientX - x0; if (!dx && Math.abs(x) <= Math.max(8, Math.abs(ev.touches[0].clientY - y0))) return; ev.preventDefault(); dx = x; grande.style.translate = dx + 'px 0'; }, {passive: false});
dia.addEventListener('touchend', () => { const d = dx; lache(); if (Math.abs(d) > 50) { montre(n + (d < 0 ? 1 : -1)); arrive(d < 0 ? 90 : -90, 0); } else if (d) arrive(d, 1); });
dia.addEventListener('touchcancel', lache);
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
