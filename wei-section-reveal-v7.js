(() => {
 const brand=document.querySelector('.wei-home-brand');
 if(brand&&document.querySelector('.home-page')){
   brand.addEventListener('click',e=>{
     if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||location.hash)return;
     const target=new URL(brand.href);
     if(target.pathname===location.pathname&&!location.search){
       e.preventDefault();if('scrollRestoration' in history)history.scrollRestoration='manual';scrollTo(0,0);location.reload();
     }
   });
 }
 const menuButton=document.querySelector('.menu-button'), menu=document.querySelector('#wei-mobile-menu');
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu&&!menu.hidden){menuButton?.click();menuButton?.focus();}
 });
 if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const proofSelector='.profile-proof-one,.wei-owner-page .proof-one,.wei-owner-page #records .record-card';
 const targets=document.querySelectorAll(proofSelector+', .wei-owner-page #packaging .packaging-heading');
 const io=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(!isIntersecting)continue;
     if (target.matches('.profile-proof-one')&&target.closest('.wei-launching')) {
       const host=target.closest('.profile-section');
       const show=new MutationObserver(()=>{if(!host.classList.contains('wei-launching')){target.classList.add('wei-v7-proof');show.disconnect();}});
       show.observe(host,{attributes:true,attributeFilter:['class']});
     }else target.classList.add(target.matches(proofSelector)?'wei-v7-proof':'wei-v7-reveal');
     io.unobserve(target);
   }
 },{threshold:.34});
 for(const t of targets)io.observe(t);
})();
