(() => {
 const low = matchMedia('(prefers-reduced-motion:reduce)');
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('.wei-v9-motion-control');
  if(!button)return;
  const paused=document.body.classList.toggle('wei-v9-motion-paused');
  button.setAttribute('aria-pressed',String(paused));
  button.textContent=paused?'恢復重點光效':'暫停重點光效';
 });
 const reveal=()=>{
  if(!('IntersectionObserver' in window)||low.matches)return;
  const seen=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    target.classList.add('wei-section-enter-v9');seen.unobserve(target);
   }
  },{threshold:.25});
  const headings=document.querySelectorAll('main h1, main>section>h2, main>section>.section-heading>h2, main>section>.contact-copy>h2, main>section>.profile-top>.intro>h2');
  for(const h of headings)if(!h.closest('.profile-copy'))seen.observe(h);
 };
 if(document.querySelector('main>.hero .questions')&&!document.body.dataset.weiStrategyReady)document.addEventListener('wei-strategy-ready',reveal,{once:true});else reveal();
})();
