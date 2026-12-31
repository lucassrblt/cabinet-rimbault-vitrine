// Passages entre les pages. À placer dans <head>, sans defer, après les feuilles de style.
// Si ce fichier ne se charge pas, le site marche comme avant : aucune page n'est masquée depuis le HTML ou le CSS.
{
const html = document.documentElement, calme = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('calme');
const natif = 'onpagereveal' in window && 'CSSViewTransitionRule' in window && !html.hasAttribute('data-repli');
const boite = {lit: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, met: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }};
const memePage = u => u.origin === location.origin && u.pathname === location.pathname;

/* 1. Première image juste : on attend la fin du HTML et des scripts, 900 ms au plus, plutôt que de montrer une page à moitié faite */
const attente = document.createElement('link');
attente.rel = 'expect'; attente.href = '#fin-de-page'; attente.setAttribute('blocking', 'render'); document.head.append(attente);
setTimeout(() => attente.remove(), 900);
if (document.fonts) { document.fonts.load('500 17px "Red Hat Display"'); document.fonts.load('700 60px "Red Hat Display"'); }

/* 2. Arrivée : ancre bien placée et en-tête visible jusqu'au premier défilement */
html.classList.add('arrivee');
let bouge = false, repos = null;
const libere = () => { if (!bouge) { bouge = true; html.classList.remove('arrivee'); } };
const cible = () => { try { return location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch { return null; } };
// Même règle que base.js pour les grandes sections ; sinon le titre se place juste sous l'en-tête
function cale() {
  const but = cible(); if (!but || bouge) return;
  const pad = parseFloat(getComputedStyle(but).paddingTop) || 0, tete = document.querySelector('header')?.offsetHeight || 80;
  but.style.scrollMarginTop = Math.max(-90, tete + 24 - pad - 90) + 'px';
  but.scrollIntoView({behavior: 'instant', block: 'start'});
}
for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, () => { repos = scrollY; }, {passive: true, capture: true});
addEventListener('scroll', () => { if (repos !== null && Math.abs(scrollY - repos) > 6) libere(); }, {passive: true});
const vientDuRetour = () => performance.getEntriesByType('navigation')[0]?.type === 'back_forward' || performance.getEntriesByType('navigation')[0]?.type === 'reload';
document.addEventListener('DOMContentLoaded', () => {
  if (!vientDuRetour()) { cale(); document.fonts?.ready.then(() => { if (repos === null) cale(); }); addEventListener('load', () => { if (repos === null) cale(); }); }
  // Un lien vers une section de la page ouverte défile en douceur au lieu de sauter
  document.querySelectorAll('a[href*="#"]').forEach(a => { if (!a.getAttribute('href').startsWith('#') && memePage(a) && document.getElementById(a.hash.slice(1))) a.setAttribute('href', a.hash); });
  // Les photos encore en route apparaissent en fondu
  if (!calme) document.querySelectorAll('.ph img').forEach(i => { if (i.complete) return; i.classList.add('attend'); const vu = () => i.classList.remove('attend'); i.addEventListener('load', vu); i.addEventListener('error', vu); });
  reactions();
});

/* 3. Sens du passage : au retour, le mouvement s'inverse */
const nettoie = () => { delete html.dataset.sens; delete html.dataset.ici; };
addEventListener('pageswap', ev => { if (calme || !natif) ev.viewTransition?.skipTransition(); });
addEventListener('pagereveal', ev => {
  const vt = ev.viewTransition; if (!vt) { arrive(); return; } // Safari rend une page de son cache sans passage : le fondu de repli prend le relais
  boite.met('entre', 0);
  if (calme || !natif) { vt.skipTransition(); return; }
  const a = window.navigation?.activation;
  if (a?.navigationType === 'traverse' && a.from && a.entry.index < a.from.index) html.dataset.sens = 'retour';
  suit(vt);
});
// Un clic pendant le passage n'est jamais perdu : le passage s'arrête et le clic atteint la page
let encours = null, saute = false;
function suit(vt) { encours = vt; const fini = () => { if (encours === vt) encours = null; nettoie(); }; vt.finished.then(fini, fini); }
addEventListener('pointerdown', () => { saute = !!encours; encours?.skipTransition(); }, true);
addEventListener('click', ev => {
  if (!saute || !ev.isTrusted) return; saute = false; if (ev.target !== html) return;
  const el = document.elementFromPoint(ev.clientX, ev.clientY); if (!el || el === html) return;
  ev.stopImmediatePropagation(); el.closest('input,textarea')?.focus();
  el.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, view: window, detail: 1, clientX: ev.clientX, clientY: ev.clientY, metaKey: ev.metaKey, ctrlKey: ev.ctrlKey, shiftKey: ev.shiftKey, altKey: ev.altKey}));
}, true);

/* 4. Le clic : pris en compte tout de suite, sans jamais retenir le navigateur */
let parti = 0;
const revient = () => { clearTimeout(parti); html.classList.remove('part', 'part-menu'); document.querySelectorAll('[data-part]').forEach(a => a.removeAttribute('data-part')); };
const change = (a, ev) => a && !a.hasAttribute('download') && (!a.target || a.target === '_self') && /^https?:$/.test(a.protocol) && a.origin === location.origin && !(memePage(a) && a.search === location.search && a.hash)
  && !(memePage(a) && a.getAttribute('href') === '/') // « Accueil » depuis l'accueil remonte en haut (base.js)
  && !(ev && (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey));
document.addEventListener('click', ev => {
  const a = ev.target.closest?.('a[href]'); if (!change(a, ev)) return;
  if (a.closest('.menu.ouvert')) { ev.stopPropagation(); html.classList.add('part-menu'); } // le menu du téléphone reste ouvert : la page suivante arrive par-dessus
  // « Tous nos biens » : retour à la liste d'où l'on vient, même après une demande de visite ou une autre fiche
  if (a.matches('.retour') && window.navigation?.entries) {
    const l = navigation.entries(), ici = navigation.currentEntry.index, liste = u => /\/biens(\.html)?$/.test(new URL(u).pathname), chemin = u => new URL(u).pathname;
    let k = ici - 1; while (k >= 0 && !liste(l[k].url) && document.body.dataset.bien !== undefined && FICHES().includes(chemin(l[k].url).split('/').pop())) k--;
    if (k >= 0 && liste(l[k].url)) { ev.preventDefault(); ev.stopPropagation(); navigation.traverseTo(l[k].key); }
  }
  a.dataset.part = '';
  boite.met('entre', Date.now()); if (!natif && !calme) html.classList.add('part');
  clearTimeout(parti); parti = setTimeout(revient, 4000); // si la page ne vient pas, tout redevient normal
}, true);
const FICHES = () => typeof FICHES_EN_LIGNE === 'undefined' ? [] : FICHES_EN_LIGNE;
// La page visée est demandée dès que l'on s'approche du lien
const vues = new Set();
const devance = ev => { const a = ev.target.closest?.('a[href]'); if (!change(a) || memePage(a)) return; const u = a.href.split('#')[0]; if (vues.has(u) || navigator.connection?.saveData) return; vues.add(u); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.append(l); };
for (const t of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(t, devance, {passive: true});

/* 5. Repli : le contenu se pose, par une classe qui se retire d'elle-même */
const pose = () => { html.classList.add('entre'); setTimeout(() => html.classList.remove('entre'), 2200); };
// Seulement après un clic dans le site : le geste « retour » du téléphone a déjà sa propre animation
function arrive() { if (!calme && Date.now() - (boite.lit('entre') || 0) < 6000) pose(); boite.met('entre', 0); }
if (!natif) arrive();
addEventListener('pageshow', ev => { if (!ev.persisted) return; revient(); bouge = false; repos = null; html.classList.add('arrivee'); if (!('onpagereveal' in window)) arrive(); });
addEventListener('pagehide', () => { revient(); if (document.querySelector('.menu.ouvert')) document.querySelector('.ouvre').click(); });

/* 6. Retour arrière entre deux sections d'une même page : fondu plutôt que saut */
window.navigation?.addEventListener('navigate', ev => {
  if (calme || !natif || ev.navigationType !== 'traverse' || !ev.destination.sameDocument || !ev.canIntercept || !document.startViewTransition) return;
  ev.intercept({scroll: 'manual', focusReset: 'manual', handler: async () => {
    if (ev.destination.index < navigation.currentEntry.index) html.dataset.sens = 'retour';
    html.dataset.ici = ''; const vt = document.startViewTransition(() => ev.scroll()); suit(vt); await vt.updateCallbackDone;
  }});
});

/* 7. Réactions dans la page */
function reactions() {
  const form = document.querySelector('form'), bouton = form?.querySelector('.envoi .btn');
  if (bouton) {
    form.addEventListener('submit', () => { bouton.style.minWidth = bouton.offsetWidth + 'px'; }, true); // « Envoi en cours… » ne rétrécit pas le bouton
    new MutationObserver(() => form.classList.toggle('revient', !form.hidden)).observe(form, {attributes: true, attributeFilter: ['hidden']});
  }
  const lien = typeof lenis !== 'undefined' && lenis;
  if (!lien && !calme) document.addEventListener('click', ev => { // sans Lenis, le navigateur défile en douceur lui-même
    const a = ev.target.closest('a[href^="#"]:not(.saut)'), but = a && document.getElementById(a.hash.slice(1)); if (!but || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
    ev.preventDefault(); history.pushState({sauts: (history.state?.sauts || 0) + 1}, '', a.hash); but.scrollIntoView({behavior: 'smooth'}); but.setAttribute('tabindex', '-1'); but.focus({preventScroll: true});
  });
  // Visionneuse : la photo suivante glisse du côté où l'on va, l'ancienne s'efface dessous
  const dia = document.querySelector('dialog'), img = dia?.querySelector('img'); if (!img || calme) return;
  let n = 0;
  new MutationObserver(m => {
    const avant = m[0].oldValue, mots = dia.querySelector('span').textContent.split(' sur ').map(Number), [k, tot] = mots, sens = k - n === 1 || n === tot && k === 1 && tot > 2 ? 1 : -1, ouvert = dia.open; n = k;
    if (!ouvert || !avant || avant === img.getAttribute('src')) return;
    const vieux = img.cloneNode(); vieux.src = avant; vieux.alt = ''; vieux.style.pointerEvents = 'none'; vieux.setAttribute('aria-hidden', 'true'); img.after(vieux);
    vieux.animate([{opacity: 1}, {opacity: 0}], {duration: 200, easing: 'ease-out', fill: 'forwards'}).finished.finally(() => vieux.remove());
    img.animate([{opacity: 0, translate: `${sens * 28}px 0`}, {opacity: 1, translate: '0 0'}], {duration: 420, easing: 'cubic-bezier(.2,.7,.1,1)'});
  }).observe(img, {attributes: true, attributeOldValue: true, attributeFilter: ['src']});
  document.querySelector('.vues')?.addEventListener('pointerover', () => B.ph.forEach(p => { new Image().src = p; }), {once: true});
}
}
