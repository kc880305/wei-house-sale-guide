(() => {
 const mode=document.currentScript.dataset.weiView;
 const q=(s,r=document)=>r.querySelector(s);
 const qa=(s,r=document)=>[...r.querySelectorAll(s)];
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
 const url='https://lin.ee/toOOFOn';
 const caseBadge=()=>Date.now()<Date.parse('2026-12-18T17:23:00+08:00')?'最新成交':'賀成交';
 function photoZoom(img){
  if(!img||img.closest('button,a')||img.dataset.weiZoom)return;
  img.dataset.weiZoom='yes';
  const b=el('button','review-zoom');b.type='button';b.setAttribute('aria-label','放大查看'+img.alt);
  img.before(b);b.append(img);
  b.onclick=()=>{
   const d=el('dialog','review-photo-dialog'), x=el('button','review-close','關閉照片'), i=img.cloneNode(false);
   x.type='button'; i.loading='eager';d.append(x,i);document.body.append(d);
   x.onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close();});
   d.addEventListener('close',()=>{d.remove();b.focus({preventScroll:true});},{once:true});
   d.showModal();x.focus();
  };
 }
 if(mode==='home'){
  const rail=q('.wei-cases'), layout=q('.profile-layout');if(!rail||!layout)return;
  const slot=el('div','review-home-slot'), anchor=el('span','review-home-anchor');rail.before(anchor);
  const title=q('.wei-intro',layout), visual=q('.profile-visual',layout), choose=q('#choose',layout), visualHome=el('span','review-home-anchor');
  if(!title||!visual||!choose)return;
  visual.before(visualHome);title.after(slot);
  const media=matchMedia('(max-width:760px)'), desktop=matchMedia('(min-width:961px)');
  const profile=layout.closest('#profile');
  const move=()=>{
   if(media.matches){slot.append(rail);choose.before(visual);}
   else {
    if(desktop.matches&&profile)profile.before(rail);
    else anchor.after(rail);
    visualHome.after(visual);
   }
  };
  media.addEventListener('change',move);desktop.addEventListener('change',move);move();
  return;
 }
})();
