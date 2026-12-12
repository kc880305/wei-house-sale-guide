(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.querySelector('.profile-section');
  const name = root?.querySelector('.wei-intro strong');
  const role = root?.querySelector('.wei-intro small');
  const photo = root?.querySelector('.profile-photo img');
  const cards = Array.from(root?.querySelectorAll('.choice-card') || []);
  const rail = document.querySelector('.wei-filmrail');
  const toggle = document.querySelector('.wei-film-toggle');
  const track = rail?.querySelector('.wei-filmtrack');
  const group = track?.querySelector('.wei-filmgroup');
  if (rail && toggle && track && group && !reduced.matches) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      if (!rail.classList.contains('wei-film-paused')) {
        const offset = Math.max(0, rail.getBoundingClientRect().left - track.getBoundingClientRect().left);
        rail.classList.add('wei-film-paused');
        rail.scrollLeft = Math.round(offset);
      } else {
        const run = group.getBoundingClientRect().width;
        const offset = run ? ((rail.scrollLeft % run) + run) % run : 0;
        track.style.setProperty('--wei-film-delay', (-49 * (run ? offset/run : 0))+'s');
        rail.scrollLeft = 0;
        rail.classList.remove('wei-film-paused');
      }
      const paused = rail.classList.contains('wei-film-paused');
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? '繼續播放' : '暫停播放';
    });
  }
  if (!root || !name || !role || !photo || reduced.matches || window.scrollY > 5 ||
      location.hash || !Element.prototype.animate) return;
  const desktop = matchMedia('(min-width:961px)');
  const sold = group?.querySelector('.wei-latest-sale img');
  const introKey = 'wei-qinqin12-dock-v3';
  let seen = false;
  try { seen = sessionStorage.getItem(introKey) === 'yes'; } catch (_) {}
  const celebrationEndsAt = Date.parse('2026-12-18T17:23:00+08:00');
  // A regular site-link navigation should replay the feature intro, even in a tab that already played it.
  const fromSiteLink = (() => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type !== 'navigate') return false;
    if (new URLSearchParams(location.search).get('from') === 'brand') return true;
    if (!document.referrer) return false;
    try {
      const from = new URL(document.referrer);
      const home = new URL('./', location.href);
      return from.origin === home.origin && ['', 'index.html', 'owner.html', 'buyer.html']
        .some(page => from.pathname === new URL(page, home).pathname);
    } catch (_) { return false; }
  })();
  if (sold && Date.now() < celebrationEndsAt && (!seen || fromSiteLink) && !new URLSearchParams(location.search).has('skip-intro')) {
    rail.classList.add('wei-film-awaiting-intro');
    const events = new AbortController();
    let pane, timer;
    function finish() {
      events.abort();
      clearTimeout(timer);
      pane?.remove();
      rail.classList.remove('wei-film-awaiting-intro', 'wei-film-docking');
    }
    function fallback() { const allowed = !events.signal.aborted && !pane; finish(); if (allowed && desktop.matches) launchOriginal(); }
    const listen = { capture: true, once: true, signal: events.signal };
    for (const event of ['pointerdown','keydown','scroll','resize','pagehide']) addEventListener(event, finish, listen);
    reduced.addEventListener('change', finish, {once:true, signal:events.signal});
    timer = setTimeout(fallback, 3400);
    const opening = new Image();
    opening.src = 'sold-qinqin12-poster.jpg';
    opening.alt = '';
    const ready = img => img.decode ? img.decode() : Promise.resolve();
    Promise.all([ready(sold),ready(opening)]).then(() => new Promise(resolve => requestAnimationFrame(resolve))).then(() => {
      if (events.signal.aborted) return;
      const target = sold.getBoundingClientRect();
      if (!target.width || !target.height || !opening.naturalWidth || document.hidden || target.top >= innerHeight) return fallback();
      const ratio = opening.naturalWidth / opening.naturalHeight;
      const w = Math.min(295,innerWidth*.69,innerHeight*.52*ratio), h=w/ratio;
      const startX=(innerWidth-w)/2, startY=(innerHeight-h)/2+16;
      const from={left:startX+'px',top:startY+'px',width:w+'px',height:h+'px'};
      const to={left:target.left+'px',top:target.top+'px',width:target.width+'px',height:target.height+'px'};
      pane=document.createElement('aside');pane.className='wei-sale-dock';pane.setAttribute('aria-hidden','true');pane.inert=true;
      const veil=document.createElement('div');veil.className='wei-sale-dock-veil';
      const picture=document.createElement('div');picture.className='wei-sale-flight';Object.assign(picture.style,from);
      const arriving=sold.cloneNode(false);arriving.alt='';arriving.loading='eager';arriving.className='wei-sale-arrival';
      opening.className='wei-sale-opening';picture.append(opening,arriving);
      const label=document.createElement('strong');label.setAttribute('aria-hidden','true');
      for (const glyph of ['賀','成','交']) {
        const span=document.createElement('span');span.textContent=glyph;label.append(span);
      }
      label.style.top=Math.max(10,startY-58)+'px';
      pane.append(veil,picture,label);document.body.append(pane);
      rail.classList.add('wei-film-docking');
      if(desktop.matches){clearTimeout(timer);timer=setTimeout(finish,3000);}
      try { sessionStorage.setItem(introKey,'yes'); } catch (_) {}
      const options={duration:2550,fill:'both'};
      veil.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.55},{opacity:0,offset:.94},{opacity:0}],options);
      label.animate([{opacity:1},{opacity:1,offset:.57},{opacity:0,offset:.78},{opacity:0}],options);
      [...label.children].forEach((span,i)=>span.animate([
        {opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}
      ],{duration:190,delay:530+i*180,fill:'both',easing:'ease-out'}));
      opening.animate([{opacity:1},{opacity:1,offset:.90},{opacity:0}],options);
      arriving.animate([{opacity:0},{opacity:0,offset:.90},{opacity:1}],options);
      const move=picture.animate([
        {...from,opacity:0},{...from,opacity:1,offset:.15},
        {...from,opacity:1,offset:.56,easing:'cubic-bezier(.25,.65,.25,1)'},
        {...to,opacity:1,borderRadius:'0px',offset:1}
      ],options);
      move.finished.then(finish,finish);
    }).catch(fallback);
    return;
  }
  launchOriginal();
  function launchOriginal(){
  let cleanup = () => {};
  let cancelled = false;
  const abort = () => { cancelled = true; cleanup(); };
  addEventListener('pointerdown', abort, {capture:true, once:true});
  addEventListener('keydown', abort, {capture:true, once:true});
  addEventListener('scroll', abort, {passive:true, once:true});
  const start = async () => {
    try { if (typeof photo.decode === 'function') await Promise.race([photo.decode(),new Promise((_,reject)=>setTimeout(reject,420))]); }
    catch (_) { return; }
    if (cancelled || window.scrollY > 5 || !photo.naturalWidth || document.hidden) return;
    const box = root.getBoundingClientRect(), pr = photo.getBoundingClientRect();
    const nr = name.getBoundingClientRect(), rr = role.getBoundingClientRect();
    if (Math.min(pr.width,nr.width,rr.width,box.height) <= 0 || box.top > innerHeight * (desktop.matches?.82:.3)) return;
    const pane = document.createElement('div');
    pane.className = 'wei-launch-pane';
    pane.setAttribute('aria-hidden','true');
    pane.inert = true;
    pane.style.top = Math.max(0,box.top)+'px';
    const height = Math.min(box.height, innerHeight-Math.max(0,box.top));
    pane.style.height = height+'px';
    const veil = document.createElement('div');
    veil.className = 'wei-launch-veil';
    pane.appendChild(veil);
    const el = (from,rect,className,isPhoto) => {
      const copy = from.cloneNode(true), src = getComputedStyle(from);
      copy.removeAttribute('id'); copy.className = className;
      Object.assign(copy.style,{width:rect.width+'px',height:rect.height+'px',left:rect.x+'px',top:rect.y-Math.max(0,box.top)+'px',font:src.font,letterSpacing:src.letterSpacing,color:src.color,objectFit:src.objectFit,objectPosition:src.objectPosition});
      if (isPhoto) copy.alt = '';
      pane.appendChild(copy); return copy;
    };
    const roleCopy=el(role,rr,'wei-launch-word',false), nameCopy=el(name,nr,'wei-launch-word',false), photoCopy=el(photo,pr,'wei-launch-portrait',true);
    const small = innerWidth < 700, center = innerWidth/2;
    const y = Math.max(105,Math.min(height*.43,320)) + Math.max(0,box.top);
    const trans = (r,x,cy,scale) => `translate(${x-(r.x+r.width/2)}px,${cy-(r.y+r.height/2)}px) scale(${scale})`;
    const fit = (target,actual) => Math.min(1.75,target/actual);
    const rolescale = fit(innerWidth*.67,rr.width*1.0), namescale = fit(innerWidth*.60,nr.width*1.0);
    const photoScale = Math.min(small?.95:1.2,(small?innerWidth*.58:innerWidth*.34)/pr.width,height*.55/pr.height);
    const photoY = y+(small?72:26);
    const nameY = y + (small?-42:20);
    const titleX = small ? center : center-innerWidth*.13;
    const titleY = y + (small?-90:-36);
    document.body.appendChild(pane);
    root.classList.add('wei-launching');
    cleanup = () => {
      for (const a of pane.getAnimations({subtree:true})) a.cancel();
      pane.remove(); root.classList.remove('wei-launching');
      removeEventListener('pointerdown',abort,true);removeEventListener('keydown',abort,true);removeEventListener('scroll',abort);
    };
    const nstart = trans(nr,titleX,nameY,namescale), rstart=trans(rr,center,titleY,rolescale), pstart=trans(pr,small?center:center+innerWidth*.15,photoY,photoScale);
    const duration=2030,ease='cubic-bezier(.24,.68,.24,1)';
    const opts={duration,easing:'linear',fill:'both'}, move=.61, dock=.96;
    roleCopy.animate([{opacity:0,transform:rstart},{opacity:1,transform:rstart,offset:.20},{opacity:1,transform:rstart,offset:move,easing:ease},{opacity:1,transform:'none',offset:dock},{opacity:0,transform:'none'}],opts);
    nameCopy.animate([{opacity:0,clipPath:'inset(0 0 100% 0)',transform:nstart},{opacity:1,clipPath:'inset(0 0 100% 0)',transform:nstart,offset:.22},{opacity:1,clipPath:'inset(0)',transform:nstart,offset:.44},{opacity:1,clipPath:'inset(0)',transform:nstart,offset:move,easing:ease},{opacity:1,clipPath:'inset(0)',transform:'none',offset:dock},{opacity:0,clipPath:'inset(0)',transform:'none'}],opts);
    photoCopy.animate([{opacity:0,transform:pstart+' scale(.90)'},{opacity:0,transform:pstart+' scale(.90)',offset:.22,easing:ease},{opacity:1,transform:pstart,offset:.44},{opacity:1,transform:pstart,offset:move,easing:ease},{opacity:1,transform:'none',offset:dock},{opacity:0,transform:'none'}],opts);
    const phase=veil.animate([{opacity:1},{opacity:1,offset:.57},{opacity:0,offset:.93},{opacity:0}],opts);
    phase.finished.then(() => {
      cleanup();
      cards.forEach((card,i)=>card.animate([{transform:'translateY(5px)',opacity:.86},{transform:'none',opacity:1}],{duration:270,delay:i*48,easing:ease}));
    }).catch(()=>{});
    setTimeout(cleanup,duration+120);
  };
  requestAnimationFrame(start);
  }
})();
