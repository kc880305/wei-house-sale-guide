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
    if (Math.min(pr.width,nr.width,rr.width,box.height) <= 0 || box.top > innerHeight * .3) return;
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
})();
