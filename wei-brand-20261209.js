document.addEventListener('DOMContentLoaded',()=>{
 const dock=document.querySelector('.wei-contact-dock');
 if(dock){
  for(const a of document.querySelectorAll('a[href*="lin.ee"]')){
   if(dock.contains(a))continue;
   const s=getComputedStyle(a);
   if(s.position==='fixed'&&s.bottom!=='auto'){a.hidden=true;a.style.display='none';}
  }
 }
 const c=document.querySelector('.wei-carousel');
 if(!c)return;
 const slides=[...c.querySelectorAll('.wei-slide')];
 let i=0,timer=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,startX=null, visible=true;
 const count=c.querySelector('.wei-count'), btn=c.querySelector('[data-pause]');
 function set(idx){i=(idx+slides.length)%slides.length; for(const [j,x] of slides.entries())x.hidden=j!==i; count.textContent=(i+1)+' / '+slides.length;}
 function tick(){clearTimeout(timer);if(!paused&&visible&&!document.hidden) timer=setTimeout(()=>{set(i+1);tick()},4800);}
 function state(){btn.textContent=paused?'播放':'暫停';btn.setAttribute('aria-label',paused?'播放自動輪播':'暫停自動輪播');tick();}
 c.querySelector('[data-prev]').addEventListener('click',()=>{set(i-1);tick();});
 c.querySelector('[data-next]').addEventListener('click',()=>{set(i+1);tick();});
 btn.addEventListener('click',()=>{paused=!paused;state();});
 c.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX},{passive:true});
 c.addEventListener('touchend',e=>{if(startX===null)return;const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>48){set(i+(dx<0?1:-1));tick()}startX=null},{passive:true});
 document.addEventListener('visibilitychange',tick);
 if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;tick()}).observe(c);
 state();
});
document.addEventListener('DOMContentLoaded',()=>{
 for(const box of document.querySelectorAll('[data-wei-compare]')){
  const slider=box.querySelector('input'),stage=box.querySelector('.wei-compare-stage');
  const move=()=>{stage.style.setProperty('--split',slider.value+'%');slider.setAttribute('aria-valuetext','原始拍攝 '+slider.value+'%；重新拍攝 '+(100-Number(slider.value))+'%')};
  slider.addEventListener('input',move);move();
 }
});
