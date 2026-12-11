(() => {
 const mobile = matchMedia('(max-width:760px)');
 const reduced = matchMedia('(prefers-reduced-motion:reduce)');
 const row = document.querySelector('#records .record-row');
 if (!row) return;
 const cards = Array.from(row.querySelectorAll('.record-card'));
 let active, timer;
 function settle() {
   if (!mobile.matches || !cards.length) return;
   const edge = row.getBoundingClientRect().left;
   const nearest = cards.reduce((best, item) => Math.abs(item.getBoundingClientRect().left - edge) < Math.abs(best.getBoundingClientRect().left - edge) ? item : best);
   if (nearest === active) return;
   active?.removeAttribute('data-v9-active');
   active?.classList.remove('wei-v9-snap');
   nearest.setAttribute('data-v9-active','');
   if (active && !reduced.matches) nearest.classList.add('wei-v9-snap');
   active = nearest;
 }
 function sync(){
   if (!mobile.matches) {
     clearTimeout(timer);
     active?.removeAttribute('data-v9-active');
     active?.classList.remove('wei-v9-snap');
     active=undefined;
     return;
   }
   settle();

 }
 row.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(settle,140)},{passive:true});
 row.addEventListener('scrollend',()=>{clearTimeout(timer);settle()},{passive:true});
 mobile.addEventListener('change',sync);
 reduced.addEventListener('change',sync);
 sync();
})();
