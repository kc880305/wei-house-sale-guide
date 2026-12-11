(() => {
 const mode=document.currentScript.dataset.weiView;
 const q=(s,r=document)=>r.querySelector(s);
 const qa=(s,r=document)=>[...r.querySelectorAll(s)];
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
 const url='https://lin.ee/toOOFOn';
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
 function contact(root,full){
  if(!root)return;
  const srcCopy=q('.contact-copy',root), srcCard=q('.contactcard,.contact-card',root);
  if(!srcCopy||!srcCard)return;
  const title=el('h2','review-contact-heading','先聊聊，不急著決定');
  const read=n=>n?.textContent.trim()||'';
  const srcDetail=q('.contact-detail',srcCopy);
  const copy=el('div','review-contact-body');
  const sub=el('p','review-contact-sub',read(q('.contact-subtitle',srcCopy)));
  const publicText=()=>qa(':scope > span.wei-v9-desktop-copy, :scope > span:not([class])',srcDetail).map(read).join('');
  const detail=el('p','review-contact-detail',full?read(srcDetail):publicText());
  const action=el('a','review-contact-link',full?'加入官方 LINE，聊聊我家怎麼賣':'請俊緯看看我家怎麼賣');action.href=full?url:'#owner-claim';
  copy.append(title,sub,detail,action);
  const card=el('div','review-contact-person');
  const portrait=el('div','review-contact-portrait');
  const img=q('img',srcCard);if(img){img.className='';portrait.append(img);}
  const role=el('p','review-person-role','高雄房產顧問');
  const name=el('h3','review-person-name','劉俊緯');
  const brokerage=el('div','review-person-broker');
  for(const tag of ['b','span','small']){
    const n=q('div>'+tag,srcCard);if(n)brokerage.append(el(tag,'',read(n)));
  }
  const identity=el('div','review-person-identity');identity.append(role,name);
  const srcPhone=q('a[href^="tel:"]',srcCard);
  card.append(portrait,identity,brokerage);
  if(srcPhone){
   const phone=el('a','review-person-tel');phone.href=srcPhone.getAttribute('href');
   phone.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5A18 18 0 0 1 3.6 5.7 2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 2.1l-1.2 1.2a15 15 0 0 0 5.5 5.5l1.2-1.2a2 2 0 0 1 2.1-.6l2.3.4a2 2 0 0 1 1.7 2Z"/></svg>';
   phone.setAttribute('aria-label','撥打電話 '+read(srcPhone));
   phone.append(el('span','review-phone-number',read(srcPhone)));
   card.append(phone);
  }
  root.replaceChildren(copy,card);root.className='review-contact-v3';
 }
 function highlightRail(rail){
  if(!rail)return;
  const cards=qa(':scope>article',rail);if(!cards.length)return;
  let timer,active=0;
  rail.addEventListener('scroll',()=>{
   clearTimeout(timer);
   timer=setTimeout(()=>{
    const r=rail.getBoundingClientRect(), x=r.left;
    const n=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left-x)<Math.abs(cards[best].getBoundingClientRect().left-x)?i:best,0);
    if(n===active)return;
    active=n;
    cards.forEach(c=>c.classList.remove('review-snap-flash'));
    const card=cards[n];requestAnimationFrame(()=>card.classList.add('review-snap-flash'));
   },104);
  },{passive:true});
 }
 function compare(root,full){
  if(!root)return;
  root.classList.add('review-compare');
  const caps=qa('figure figcaption',root);
  if(caps[0])caps[0].innerHTML='<span class="review-before-caption">同業銷售半年仍未成交</span>';
  if(caps[1])caps[1].innerHTML='<span>'+ (full?'透由俊緯重新包裝':'透由俊緯專業包裝') +'</span><span class="review-after-result">從委託到成交只花 <strong class="review-days">47 天</strong></span>';
 }
 function feedback(){
  qa('#feedback .feedback-board>article img').forEach(img=>{img.loading='eager';photoZoom(img);});
 }
 function owner(){
  const show=q('.journey-showing'), summary=q('#method'), records=q('#records'), packaging=q('#packaging'), situations=q('#situations'), flow=q('#top');
  if(show&&packaging&&situations&&records){
   flow.after(show,packaging,situations,records);
   q('h2',show).textContent='如何一天內創造多組帶看';
   q('.section-heading p',show)?.remove();
   q('figcaption',show).innerHTML='<span class="review-zoom-hint">點擊照片放大查看</span><strong>創造市場熱度</strong><span>完整做法收錄於成交策略</span>';
   photoZoom(q('img',show));
  }
  const maincta=q('#top .primary-button');if(maincta){
   maincta.href='#owner-claim';maincta.textContent='領取完整成交策略';
   const cases=q('#top .hero-actions a[href="#records"]'); if(cases)maincta.before(cases);
  }
  qa('nav a[href="#method"]').forEach(a=>{a.href='#owner-claim';a.textContent='領取完整成交策略';});
  summary?.remove();
  const items=qa('#situations article');
  const additions=[['先掌握價格、','流程與準備方向，','再決定下一步。'],['遇到詢問少、','帶看少或回報不清楚，','先找出原因。'],['先了解房子的','市場位置與可能價格。'],['先比較不同銷售方式，','再選適合自己的做法。']];
  if(items.length===4)items.forEach((card,i)=>{const p=q('p:last-of-type',card);if(p)p.replaceChildren(...additions[i].flatMap((part,n)=>n?[el('wbr'),el('span','review-read-phrase',part)]:[el('span','review-read-phrase',part)]));});
  if(records){
   const intro=q('.section-heading p',records);if(intro)intro.innerHTML='以下為 <strong class="review-partial">部分</strong> 成交案例';
   qa('a[href="#owner-claim"]',records).forEach(a=>a.textContent='領取完整成交策略');
   qa('.wei-record-caption p',records).forEach(p=>{const n=p.textContent.match(/(\d+)\s*天/);if(n)p.innerHTML='委託到成交 <strong class="review-days">'+n[1]+' 天</strong>';});
  }
  compare(q('#packaging .wei-paired-photos'),false);
  q('#owner-claim .claim-kicker')?.remove();
  qa('#owner-claim span,#owner-claim small,#owner-claim p').filter(x=>x.textContent.trim()==='屋主限定｜手機驗收').forEach(e=>e.remove());
  feedback();
  contact(q('#contact'),false);
 }
 if(mode==='owner')owner();
})();
