{
const tete = $('header'); let avant = 0;
suivre(() => { tete.classList.toggle('range', scrollY > avant && scrollY > 120); if (Math.abs(scrollY - avant) > 2) avant = scrollY; });
menuMobile();
}
