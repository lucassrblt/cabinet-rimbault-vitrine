{
// L'adresse ouvre la suite du formulaire
const form = $('form'), lieu = $('#adresse'), suite = $('#suite');
const taille = () => { lieu.style.height = 'auto'; lieu.style.height = lieu.scrollHeight + 'px'; };
lieu.addEventListener('input', () => { if (lieu.value.includes('\n')) lieu.value = lieu.value.replace(/\n+/g, ' '); taille(); }); addEventListener('resize', taille); document.fonts?.ready.then(taille);
const ouvre = () => {
  if (!lieu.value.trim()) { lieu.setAttribute('aria-invalid', true); $('#faute-adresse').textContent = 'Indiquez l’adresse du bien.'; lieu.focus(); return; }
  form.classList.add('ouvert'); suite.inert = false; $('legend').focus({preventScroll: true});
  setTimeout(() => { const r = form.getBoundingClientRect(); if (r.bottom > innerHeight) { const y = Math.min(r.bottom - innerHeight + 30, r.top - 100); lenis ? lenis.scrollTo(scrollY + y) : scrollBy(0, y); } }, calme ? 0 : 820);
};
$('#continuer').onclick = ouvre;
lieu.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (!form.classList.contains('ouvert')) ouvre(); } });
const tete = $('header'); let avant = 0;
suivre(() => { tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY; });
menuMobile(); formulaire();
}
