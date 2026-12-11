(() => {
 const low=matchMedia('(prefers-reduced-motion: reduce)');
 document.addEventListener('click',e=>{
   const b=e.target.closest?.('.wei-v9-motion-control');
   if(!b)return;
   const next=document.body.classList.toggle('wei-v9-motion-paused');
   b.setAttribute('aria-pressed',String(next));b.textContent=next?'恢復重點光效':'暫停重點光效';
 });
 if(low.matches||!('IntersectionObserver'in window))return;
 const candidates=[...document.querySelectorAll(document.body.classList.contains('wei-owner-page')?'main h1, main>section>h2, main>section>.section-heading>h2, main>section>.contact-copy>h2':'#wei-case-title')];
 let headingIndex=0;
 const timers=new Map(),top=75, bottomInset=()=>Math.round(innerHeight*.36);
 let observer;
 function inReadingZone(e) {
   const r=e.getBoundingClientRect();
   const visible=Math.max(0,Math.min(r.bottom,innerHeight-bottomInset())-Math.max(r.top,top));
   return r.height>0&&visible/r.height>=.87;
 }
 const onIntersect=entries=>{
   for(const entry of entries){
     const e=entry.target;
     if(timers.has(e)){clearTimeout(timers.get(e));timers.delete(e);}
     if(!entry.isIntersecting||entry.intersectionRatio<.87)continue;
     timers.set(e,setTimeout(()=>{
       timers.delete(e);
       if(low.matches||!inReadingZone(e))return;
       e.classList.add('wei-v94-playing');
       observer.unobserve(e);
     },130));
   }
 };
 const sync=()=>{
   observer?.disconnect();for(const t of timers.values())clearTimeout(t);timers.clear();
   observer=new IntersectionObserver(onIntersect,{threshold:[0,.87],rootMargin:`-${top}px 0px -${bottomInset()}px 0px`});
   for(const h of candidates)if(!h.classList.contains('wei-v94-playing'))observer.observe(h);
 };
 for(const h of candidates){
   if(h.closest('.profile-copy'))continue;
   const mode=h.matches('#wei-case-title,#feedback h2')?'gold':h.matches('h1')?'fade':['fade','edge'][++headingIndex%2];
   h.dataset.v94Heading=mode;
 }
 sync();window.addEventListener('resize',sync,{passive:true});
})();
