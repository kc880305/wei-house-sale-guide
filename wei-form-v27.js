"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
if($("#scene")){
 let all=[],properties=[],index=0,dispose=null,category='all';
 const filter=()=>all.filter(p=>category==='all'||(category==='under'?p.price<1000:p.price>=1000));
 function renderProperty(){
  const p=properties[index]; if(dispose){dispose();dispose=null} $("#room").replaceChildren();$("#tourListing").hidden=!p;
  $("#catalogStatus").textContent=p?'': '目前此預算區間沒有上架的互動賞屋物件，可透過官方 LINE 詢問最新資訊。'; if(!p)return;
  const draw=WeiLighting.mount({container:$("#room"),slider:$("#timeRange"),label:$("#sceneTime"),phase:$("#sceneName"),paths:p.paths||[],original:p.original,originalButton:$("#originalPhoto"),lightSide:p.lightSide||'left'});
  dispose=draw.dispose;const title=$("#propertyTitle");title.replaceChildren();const parts=p.title.split("｜");parts.forEach((part,i)=>{const w=document.createElement("wei-phrase");w.className="property-title-part";w.textContent=part+(i<parts.length-1?"｜":"");title.append(w)});$("#propertyPrice").textContent=p.price.toLocaleString('zh-TW')+' 萬';
  $("#propertyCount").textContent=(index+1)+" / "+properties.length;$("#propertyPrev").disabled=properties.length<2;$("#propertyNext").disabled=properties.length<2;
  const message=inquiry();$("#propertyLine").href='https://line.me/R/oaMessage/%40197turnf/?'+encodeURIComponent(message);
 }
 function inquiry(){const p=properties[index];return p?'俊緯您好，我想了解官網互動賞屋的【'+p.title+'｜'+p.price+'萬】完整資料。':''}
 function switchProperty(dir){if(properties.length<2)return;index=(index+dir+properties.length)%properties.length;renderProperty();}
 $("#propertyPrev").addEventListener("click",()=>switchProperty(-1));$("#propertyNext").addEventListener("click",()=>switchProperty(1));
 // Only the photo claims a clearly horizontal gesture; vertical scrolling and pinch zoom stay native.
 const scene=$("#scene");let swipe=null,lastSceneSwipe=-Infinity;
 scene.addEventListener("touchstart",e=>{if(e.touches.length!==1){swipe=null;return}const t=e.touches[0];swipe={id:t.identifier,x:t.clientX,y:t.clientY,axis:null}},{passive:true});
 scene.addEventListener("touchmove",e=>{if(!swipe||e.touches.length!==1){swipe=null;return}const t=Array.from(e.touches).find(a=>a.identifier===swipe.id);if(!t)return;const dx=t.clientX-swipe.x,dy=t.clientY-swipe.y;if(!swipe.axis&&Math.max(Math.abs(dx),Math.abs(dy))>12){if(Math.abs(dx)>Math.abs(dy)*1.25)swipe.axis="x";else if(Math.abs(dy)>Math.abs(dx)*1.15)swipe.axis="y"}if(swipe.axis==="x"&&e.cancelable)e.preventDefault()},{passive:false});
 scene.addEventListener("touchend",e=>{if(!swipe)return;const t=Array.from(e.changedTouches).find(a=>a.identifier===swipe.id);if(t&&swipe.axis==="x"){lastSceneSwipe=Date.now();const dx=t.clientX-swipe.x,dy=t.clientY-swipe.y;if(Math.abs(dx)>=60&&Math.abs(dx)>Math.abs(dy)*1.25)switchProperty(dx<0?1:-1);if(modal.open)updateModalNav()}swipe=null},{passive:true});
 scene.addEventListener("touchcancel",()=>{swipe=null},{passive:true});
 // The mobile lightbox moves the live viewer rather than duplicating it, preserving exact
 // property, light interpolation, original-photo toggle and current slider state.
 const viewer=scene.closest(".scene-wrap"), controls=viewer.querySelector(".time-controls"), compare=$("#originalPhoto");
 const modal=document.createElement("dialog");modal.className="tour-lightbox";modal.setAttribute("aria-label","放大互動賞屋");
 modal.innerHTML='<div class="tour-modal-bar"><b>互動賞屋</b><button type="button" class="tour-modal-close" aria-label="關閉放大賞屋">×</button></div><div class="tour-modal-view"></div><div class="tour-modal-nav" hidden><button type="button" aria-label="上一個物件">‹</button><span></span><button type="button" aria-label="下一個物件">›</button></div><p class="tour-modal-note">採光為情境模擬，非實測，請以現場為準。</p>';
 viewer.append(modal);const modalView=modal.querySelector(".tour-modal-view"), modalNav=modal.querySelector(".tour-modal-nav"), mobile=matchMedia("(max-width:760px)");
 function updateModalNav(){modalNav.hidden=properties.length<2;modalNav.querySelector("span").textContent=(index+1)+" / "+properties.length}
 function openModal(){if(!mobile.matches||modal.open||Date.now()-lastSceneSwipe<450||!properties[index])return;
  const focus=scene;modalView.append(scene,controls,compare);updateModalNav();modal.showModal();modal.querySelector(".tour-modal-close").focus({preventScroll:true});
 }
 function restoreModal(){viewer.insertBefore(scene,modal);viewer.insertBefore(controls,modal);viewer.insertBefore(compare,modal);viewer.insertBefore(scene,viewer.firstChild);viewer.insertBefore(controls,scene.nextSibling);viewer.insertBefore(compare,controls.nextSibling);if(mobile.matches)scene.focus({preventScroll:true})}
 modal.addEventListener("close",restoreModal);modal.querySelector(".tour-modal-close").addEventListener("click",()=>modal.close());
 modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
 modalNav.querySelector("button:first-child").addEventListener("click",()=>{switchProperty(-1);updateModalNav()});
 modalNav.querySelector("button:last-child").addEventListener("click",()=>{switchProperty(1);updateModalNav()});
 scene.setAttribute("tabindex","0");scene.setAttribute("aria-label","點擊放大互動賞屋");scene.addEventListener("click",openModal);
 scene.addEventListener("keydown",e=>{if(mobile.matches&&!modal.open&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openModal()}});
 mobile.addEventListener?.("change",()=>{if(!mobile.matches&&modal.open)modal.close()});

 $("#copyProperty").addEventListener("click",async()=>{const msg=inquiry();if(!msg)return;try{await navigator.clipboard.writeText(msg);$("#copyPropertyStatus").textContent="已複製，開啟官方 LINE 後貼上送出即可。";}catch{$("#copyPropertyStatus").textContent=msg;}});
 $$("[data-budget]").forEach(b=>b.addEventListener('click',()=>{category=b.dataset.budget;$$('[data-budget]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));properties=filter();index=0;renderProperty()}));
 $$("[data-line-key]").forEach(a=>{const key=a.dataset.lineKey;a.href='https://line.me/R/oaMessage/%40197turnf/?'+encodeURIComponent(key);a.target='_blank';a.rel='noopener';a.addEventListener('click',e=>{if(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){e.preventDefault();navigator.clipboard?.writeText(key).then(()=>$("#budgetLineStatus").textContent='已複製「'+key+'」，請在官方 LINE 貼上並送出。').catch(()=>$("#budgetLineStatus").textContent='請在官方 LINE 輸入「'+key+'」。');window.open('https://lin.ee/toOOFOn','_blank','noopener')}})});
 $("#tourListing").hidden=true;$("#catalogStatus").textContent='正在載入上架物件…';
 fetch('https://wei-house-visit-guide.k-chen-p.chatgpt.site/api/properties',{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(d=>{all=(d.properties||[]).map(p=>({...p,original:new URL(p.original,'https://wei-house-visit-guide.k-chen-p.chatgpt.site').href,paths:(p.paths||[]).map(path=>new URL(path,'https://wei-house-visit-guide.k-chen-p.chatgpt.site').href)}));properties=filter();renderProperty()}).catch(()=>{$("#catalogStatus").textContent='目前無法讀取物件，請透過官方 LINE 詢問。';});
}
if($("#bookingForm")){
 const isOwner=document.body.dataset.page==="owner";
 const form=$("#bookingForm"), role=$("#bookRole"), fields=$("#basicFields");
 const districts="新興 前金 苓雅 鹽埕 鼓山 旗津 前鎮 三民 左營 楠梓 小港 鳳山 鳥松 仁武 大社 大樹 大寮 林園 岡山 路竹 橋頭 梓官 彌陀 永安 燕巢 田寮 阿蓮 湖內 茄萣 旗山 美濃 內門 杉林 甲仙 六龜 桃源 那瑪夏 茂林".split(" ").map(x=>x+"區");
 const options=districts.map(x=>'<option>'+x+'</option>').join("");
 const input=(id,label,type="text",extra="")=>'<div><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" '+extra+'></div>';
 const selectedRegions=new Set();
 const rankBase=["預算","地點與交通","屋齡","室內坪數與格局","採光與景觀","車位","生活機能"];
 let ranks=rankBase.slice(),rankTouched=false;
 function renderRanks(){
  const list=$("#rankList");if(!list)return;
  list.innerHTML=ranks.map((p,i)=>'<li draggable="true" data-rank="'+p+'"><span class="rank-number">'+(i+1)+'</span><span class="rank-name">'+p+'</span><span class="rank-buttons"><button type="button" data-move="-1" aria-label="'+p+'往上" '+(i===0?'disabled':'')+'>↑</button><button type="button" data-move="1" aria-label="'+p+'往下" '+(i===ranks.length-1?'disabled':'')+'>↓</button></span></li>').join("");
 }
 function reorder(i,j){if(i<0||j<0||i>=ranks.length||j>=ranks.length||i===j)return;const p=ranks.splice(i,1)[0];ranks.splice(j,0,p);rankTouched=true;renderRanks();$("#matchSummary").textContent="已更新優先順序，可繼續調整。"}
 if($("#rankList")){
  renderRanks();let dragIndex=-1;
  $("#rankList").addEventListener("click",e=>{const b=e.target.closest("[data-move]");if(!b)return;const i=ranks.indexOf(b.closest("li").dataset.rank);reorder(i,i+Number(b.dataset.move))});
  $("#rankList").addEventListener("dragstart",e=>{const li=e.target.closest("li");if(li){dragIndex=ranks.indexOf(li.dataset.rank);e.dataTransfer.setData("text/plain",li.dataset.rank);e.dataTransfer.effectAllowed="move"}});
  $("#rankList").addEventListener("dragover",e=>{if(e.target.closest("li"))e.preventDefault()});
  $("#rankList").addEventListener("drop",e=>{const li=e.target.closest("li");if(li){e.preventDefault();reorder(dragIndex,ranks.indexOf(li.dataset.rank));dragIndex=-1}});
  $("#rankConfirm").addEventListener("click",()=>{rankTouched=true;$("#matchSummary").textContent="已確認目前優先順序。"});
  $("#rankReset").addEventListener("click",()=>{ranks=rankBase.slice();rankTouched=false;renderRanks();$("#matchSummary").textContent="將最重視的條件排在前面。拖曳或使用上下按鈕調整。"});
 }
 function renderRegions(){
  const box=$("#regionChoices");if(!box)return;
  box.innerHTML=districts.map(x=>'<button type="button" class="district-chip" data-district="'+x+'" aria-pressed="'+selectedRegions.has(x)+'" '+(selectedRegions.size>=3&&!selectedRegions.has(x)?'disabled':'')+'>'+x+'</button>').join("");
  $("#regionStatus").textContent="已選 "+selectedRegions.size+"／3 區"+(selectedRegions.size?"："+[...selectedRegions].join("、"):"");
 }
 function updateBooking(){
  const v=role.value,other=v==="其他諮詢";
  $("#needLabel").textContent=(v==="比較銷售方式"?"想比較的事項":other?"想了解的問題":"補充需求")+"";
  if(isOwner){
   $("#addressFields").hidden=other;$$("#addressFields input,#addressFields select").forEach(e=>e.disabled=other);
   fields.innerHTML=v==="已有委託／銷售遇到問題"?input("saleDuration","已銷售多久"):v==="出租諮詢"?input("expectedRent","預期月租金（元）","number",'min="0" step="1"'):v==="比較銷售方式"?'<fieldset class="choice-field"><legend>目前考慮的銷售方式</legend><div class="radio-line"><label><input type="radio" name="saleMethod" value="自售">自售</label><label><input type="radio" name="saleMethod" value="委託仲介">委託仲介</label><label><input type="radio" name="saleMethod" value="尚未決定">尚未決定</label></div></fieldset><div id="saleCompare" hidden><label>想了解的比較重點</label><div class="compare-checks"></div></div>':"";
   if($("#saleCompare"))$$("[name=saleMethod]").forEach(b=>b.addEventListener("change",()=>{const picks=b.value==="自售"?["曝光與帶看","議價與交易安全","自行出售與委託成本"]:b.value==="委託仲介"?["委託方式","專業行銷","服務與費用"]:["自售與委託差異","行銷與帶看","交易流程"];$("#saleCompare").hidden=false;$("#saleCompare .compare-checks").innerHTML=picks.map(p=>'<label><input type="checkbox" name="compare" value="'+p+'">'+p+'</label>').join("")}));
  }else{
   $("#matchPrefs").hidden=other;
   fields.innerHTML=other?"":'<div><label for="districtToggle">希望區域（最多3區）</label><details class="district-picker"><summary id="districtToggle">選擇高雄市行政區</summary><div id="regionChoices" class="district-choices"></div></details><p id="regionStatus" class="fine" aria-live="polite"></p></div><div><label>'+(v==="租屋"?"月租預算（元）":"總價預算（萬元）")+'</label><div class="budget-range"><input id="budgetMin" aria-label="預算下限" type="number" min="0" step="1"><span>至</span><input id="budgetMax" aria-label="預算上限" type="number" min="0" step="1"></div></div>';
   if(!other){renderRegions();$("#regionChoices").addEventListener("click",e=>{const b=e.target.closest("[data-district]");if(!b)return;const x=b.dataset.district;if(selectedRegions.has(x))selectedRegions.delete(x);else if(selectedRegions.size<3)selectedRegions.add(x);renderRegions()});
    for(const id of ["budgetMin","budgetMax"])$("#"+id).addEventListener("input",()=>$("#budgetMax").setCustomValidity(""));
   }
  }
  fields.hidden=!fields.innerHTML;
 }
 if(isOwner){
  function renderOwnerDistrict(){
   const selected=$("#ownerDistrict").value;
   $("#ownerDistrictChoices").innerHTML=districts.map(x=>'<button type="button" class="district-chip" data-owner-district="'+x+'" aria-pressed="'+(x===selected)+'">'+x+'</button>').join("");
   $("#ownerDistrictStatus").textContent=selected?"已選："+selected:"";
   $("#ownerDistrictToggle").textContent=selected||"選擇高雄市行政區";
  }
  renderOwnerDistrict();
  const normalize=v=>v.normalize("NFKC").replace(/\s+/g,"").replace(/臺/g,"台");
  // Only match an explicitly recorded complete house number; never guess from street or neighbouring numbers.
  const communities=[["前鎮區光華二路15號","三發晶沙"],["前鎮區光華二路1號","三發晶沙"],["新興區七賢一路302號","亨利王"],["三民區民族一路218號","鑫空樹"],["鳳山區北昌三街33號","棋琴19重奏"],["鳳山區北昌三街39號","棋琴19重奏"]];
  // Keep the chosen city/district separate from the autofill-able street field.
  const cityPattern=/^(高雄市|臺北市|台北市|新北市|桃園市|臺中市|台中市|臺南市|台南市|基隆市|新竹市|嘉義市|新竹縣|苗栗縣|彰化縣|南投縣|雲林縣|嘉義縣|屏東縣|宜蘭縣|花蓮縣|臺東縣|台東縣|澎湖縣|金門縣|連江縣)/;
  function parseAddress(value){
   let suffix=value.normalize("NFKC").trim(),city="",foundDistrict="";
   const cityMatch=suffix.match(cityPattern);
   if(cityMatch){city=cityMatch[0];suffix=suffix.slice(city.length).trim();}
   if(!city||city==="高雄市"){
    foundDistrict=districts.find(x=>suffix.startsWith(x))||"";
    if(foundDistrict)suffix=suffix.slice(foundDistrict.length).trim();
   }
   return {city,foundDistrict,suffix};
  }
  function addressFromFields(){
   const raw=$("#ownerAddress").value.trim(),district=$("#ownerDistrict").value,parsed=parseAddress(raw);
   if(!parsed.suffix)return "";
   return "高雄市"+district+parsed.suffix;
  }
  let autoCommunity="",suggestionName="",confirmedSuggestion="";
  $("#communitySuggestionButton").addEventListener("click",()=>{if(suggestionName){$("#ownerCommunity").value=suggestionName;confirmedSuggestion=suggestionName;autoCommunity=suggestionName;$("#communitySuggestion").hidden=true;$("#addressStatus").textContent="已選用："+suggestionName+"，請確認社區名稱。";}});
  $("#ownerDistrictChoices").addEventListener("click",e=>{
   const b=e.target.closest("[data-owner-district]");if(!b)return;
   const address=$("#ownerAddress"),parsed=parseAddress(address.value);
   // A pasted different district remains visible until the user selects the matching district or edits the street.
   $("#ownerDistrict").value=b.dataset.ownerDistrict;
   if((!parsed.city||parsed.city==="高雄市")&&(!parsed.foundDistrict||parsed.foundDistrict===b.dataset.ownerDistrict))address.value=parsed.suffix;
   renderOwnerDistrict();locate();$("#ownerDistrictToggle").parentElement.open=false;
  });
  function locate(){
   const address=$("#ownerAddress"),district=$("#ownerDistrict"),parsed=parseAddress(address.value);
   if(!district.value&&parsed.foundDistrict&&(!parsed.city||parsed.city==="高雄市")){district.value=parsed.foundDistrict;renderOwnerDistrict();}
   $("#ownerAddressPrefix").textContent="高雄市"+district.value;
   const conflict=parsed.city&&parsed.city!=="高雄市"?"地址看起來不在高雄市，請確認後再填寫。":parsed.foundDistrict&&district.value&&parsed.foundDistrict!==district.value?"您貼上的地址屬於"+parsed.foundDistrict+"，與所選"+district.value+"不同。請改選行政區或修改地址。":"";
   address.setCustomValidity(conflict);
   address.setAttribute("aria-invalid",conflict?"true":"false");
   // Only strip input prefixes after successful normalization; never discard the conflicting address.
   if(!conflict&&(parsed.city||parsed.foundDistrict)&&address.value!==parsed.suffix)address.value=parsed.suffix;
   const suffix=normalize(parsed.suffix),a=district.value+suffix;
   const matchesDoor=addr=>a===addr||(a.startsWith(addr)&&/^(?:地下)?(?:[0-9]+|[一二三四五六七八九十]+)(?:樓|F)(?:之[0-9]+|-[0-9]+)?$/i.test(a.slice(addr.length)));
   const match=!conflict&&district.value&&suffix&&communities.find(([addr])=>matchesDoor(addr));
   const candidate=!match&&!conflict&&district.value&&suffix&&(window.WEI_KCG_COMMUNITIES||[]).find(([addr])=>matchesDoor(addr));
   const c=$("#ownerCommunity");
   const confirmed=candidate&&confirmedSuggestion===candidate[1]&&c.value===candidate[1];
   if(!c.value||c.value===autoCommunity)c.value=match?match[1]:confirmed?candidate[1]:"";
   autoCommunity=match?match[1]:confirmed?candidate[1]:"";
   if(!confirmed)confirmedSuggestion="";
   suggestionName=candidate?candidate[1]:"";
   $("#communitySuggestion").hidden=!candidate||!!confirmed||!!conflict;
   $("#communitySuggestionButton").textContent=candidate?"使用 "+candidate[1]:"";
   $("#addressStatus").textContent=conflict||(!suffix?"請接續輸入路名、門牌及樓層。已收錄門牌可辨識或提示社區。":match?"已收錄門牌對應："+match[1]+"，請確認。":confirmed?"已選用："+candidate[1]+"，請確認社區名稱。":candidate?"找到管理組織報備地址候選社區，請確認後選用。":"尚未收錄此門牌；社區名稱可自行填寫。");
   return !conflict;
  }
  $("#ownerAddress").addEventListener("input",locate);$("#ownerAddress").addEventListener("change",locate);$("#ownerDistrict").addEventListener("change",()=>{renderOwnerDistrict();locate()});
  // Autofill may fire change only: re-read on every copy/submit below.
  form.getOwnerAddress=()=>{locate();return addressFromFields();};
  locate();
  $$("[name=ownerParking]").forEach(b=>b.addEventListener("change",()=>{$("#parkingTypeField").hidden=b.value!=="有";if(b.value!=="有")$("#ownerParkingType").value=""}));
 }
 function today(){return new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date)}
 $("#date").min=today();
 function bookingText(){
  const v=role.value,other=v==="其他諮詢",val=id=>$("#"+id)?.value.trim()||"",lines=["俊緯您好，我從官網"+(isOwner?"屋主":"買方")+"頁面詢問。","【諮詢分類】"+v],add=(l,x)=>{if(x)lines.push(l+"："+x)};
  if(!other&&!isOwner){const lo=val("budgetMin"),hi=val("budgetMax");if(lo!==""&&hi!==""&&Number(lo)>Number(hi)){$("#budgetMax").setCustomValidity("預算上限不可低於下限。")}else $("#budgetMax").setCustomValidity("");}
  const fullOwnerAddress=!other&&isOwner?form.getOwnerAddress():"";
  if(!form.reportValidity())return null;
  let d=val("date"),slot=val("slot");if(d&&d<today()){$("#formMessage").textContent="請選擇今天或之後的日期。";return null}
  if(!other&&isOwner){
   add("行政區",val("ownerDistrict"));add("物件地址",fullOwnerAddress);add("社區",val("ownerCommunity"));
   const parking=$("[name=ownerParking]:checked")?.value;add("車位",parking==="有"?"有"+(val("ownerParkingType")?"・"+val("ownerParkingType"):""):parking);add("已銷售多久",val("saleDuration"));add("預期月租金（元）",val("expectedRent"));add("目前規劃",$("[name=saleMethod]:checked")?.value);add("比較重點",$$("[name=compare]:checked").map(x=>x.value).join("、"));
  }
  if(!other&&!isOwner){add("希望區域",[...selectedRegions].join("、"));const lo=val("budgetMin"),hi=val("budgetMax");add(v==="租屋"?"月租預算（元）":"總價預算（萬元）",lo!==""&&hi!==""?lo+" 至 "+hi:lo!==""?lo+" 起":hi!==""?hi+" 以內":"");if(rankTouched)add("居住偏好優先順序",ranks.map((p,i)=>(i+1)+". "+p).join(" → "))}
  add("補充需求",val("need"));if(d||slot){add("希望預約",[d,slot].filter(Boolean).join(" "));lines.push("再麻煩您確認時間。")}lines.push("謝謝！");return lines.join("\n")
 }
 form.addEventListener("submit",e=>{e.preventDefault();const t=bookingText();if(!t)return;const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);if(mobile){$("#formMessage").textContent="已整理好分類與需求。開啟 LINE 後請自行按送出；如未帶入，可複製訊息再貼上。";window.open("https://line.me/R/oaMessage/%40197turnf/?"+encodeURIComponent(t),"_blank","noopener");return;}$("#formMessage").textContent="正在開啟官方 LINE，請貼上整理好的需求並送出。";navigator.clipboard?.writeText(t).then(()=>{$("#formMessage").textContent="已複製需求，請在官方 LINE 貼上並送出。"}).catch(()=>{$("#formMessage").textContent="請按複製預約文字，再到官方 LINE 貼上並送出。"});window.open("https://lin.ee/toOOFOn","_blank","noopener")});
 $("#copyBooking").addEventListener("click",async()=>{const t=bookingText();if(!t)return;try{await navigator.clipboard.writeText(t);$("#formMessage").textContent="已複製分類與需求，可貼至官方 LINE 送出。"}catch{$("#formMessage").textContent="無法自動複製，請用前往官方 LINE 按鈕。"}});
 updateBooking();role.addEventListener("change",()=>{selectedRegions.clear();ranks=rankBase.slice();rankTouched=false;renderRanks();if($("#matchSummary"))$("#matchSummary").textContent="將最重視的條件排在前面。拖曳或使用上下按鈕調整。";updateBooking()});
 $$("[data-book-role]").forEach(b=>b.addEventListener("click",()=>{role.value=b.dataset.bookRole;updateBooking()}));
 const scenarioMap=["準備出售／委託出售","已有委託／銷售遇到問題","房屋行情","比較銷售方式"];
 $$("[data-need]").forEach((b,i)=>b.addEventListener("click",()=>{role.value=scenarioMap[i]||"其他諮詢";updateBooking();$("#book").scrollIntoView({behavior:"smooth"})}));
}
if($("#historyTrack")) {
 const track=$("#historyTrack");
 function move(dir){track.scrollBy({left:dir*(track.firstElementChild.getBoundingClientRect().width+15),behavior:"smooth"})}
 $("#casePrev").addEventListener("click",()=>move(-1));$("#caseNext").addEventListener("click",()=>move(1));
}
if($$(".image-button").length){
 const dialog=document.createElement("dialog");dialog.className="lightbox";dialog.setAttribute("aria-label","圖片放大");dialog.innerHTML='<div class="lightbox-frame"><img alt=""><span class="tap-marker zoom-marker" hidden>點選這裡<b>↓</b></span></div><button aria-label="關閉圖片">×</button>';document.body.append(dialog);
 const zoomImage=dialog.querySelector("img");zoomImage.addEventListener("load",()=>{if(zoomImage.naturalHeight)zoomImage.style.setProperty("--image-ratio",String(zoomImage.naturalWidth/zoomImage.naturalHeight))});dialog.querySelector("button").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 $$(".image-button").forEach(b=>{if(b.dataset.tapMarker){const marker=document.createElement("span");marker.className="tap-marker thumb-marker";marker.innerHTML="點選這裡<b>↓</b>";marker.setAttribute("aria-hidden","true");b.append(marker)}b.addEventListener("click",()=>{dialog.querySelector("img").src=b.dataset.image;dialog.querySelector("img").alt=b.dataset.alt;dialog.querySelector(".zoom-marker").hidden=!b.dataset.tapMarker;dialog.showModal()})})
}
if($(".wei-filmrail")){
 const rail=$(".wei-filmrail"),track=$(".wei-filmtrack"),group=$(".wei-filmgroup"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let paused=reduced.matches;
 function setPaused(next){if(next===paused)return;let run=group.getBoundingClientRect().width;if(next){let offset=Math.max(0,rail.getBoundingClientRect().left-track.getBoundingClientRect().left);rail.classList.add("wei-film-paused");rail.scrollLeft=Math.round(offset)}else{const offset=run?((rail.scrollLeft%run)+run)%run:0;track.style.setProperty("--wei-film-delay",(-49*(run?offset/run:0))+"s");rail.scrollLeft=0;rail.classList.remove("wei-film-paused")}paused=next}
 if(reduced.matches){rail.classList.add("wei-film-paused")}else{
 const phone=matchMedia("(max-width:760px)"),touch=matchMedia("(hover:none) and (pointer:coarse)");
 let resumeTimer;
 const isPhone=()=>phone.matches||touch.matches;
 const updateRailHint=()=>rail.setAttribute("aria-label",isPhone()?(paused?"賀成交照片，已暫停，點一下照片繼續輪播":"賀成交照片，點一下照片暫停輪播"):"賀成交照片，滑鼠移到照片停止輪播");
 function toggleFilm(){clearTimeout(resumeTimer);setPaused(!paused);updateRailHint()}
 function resumeLater(){clearTimeout(resumeTimer);resumeTimer=setTimeout(()=>{setPaused(false);updateRailHint()},5000)}
 updateRailHint();phone.addEventListener?.("change",updateRailHint);
 // A phone tap explicitly toggles playback; native swiping while paused never restarts it.
 let touchStart=null,lastSwipe=0;
 rail.addEventListener("touchstart",e=>{touchStart=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 rail.addEventListener("touchmove",e=>{if(!touchStart||e.touches.length!==1)return;const t=e.touches[0];if(Math.hypot(t.clientX-touchStart.x,t.clientY-touchStart.y)>10)lastSwipe=Date.now()},{passive:true});
 rail.addEventListener("touchend",()=>{touchStart=null},{passive:true});
 rail.addEventListener("touchcancel",()=>{touchStart=null;lastSwipe=Date.now()},{passive:true});
 rail.addEventListener("click",e=>{if(isPhone()&&(e.target.closest(".wei-filmtrack")||e.target===rail)&&Date.now()-lastSwipe>350){toggleFilm()}});
 rail.addEventListener("keydown",e=>{if(isPhone()&&(e.key===" "||e.key==="Enter")){e.preventDefault();toggleFilm()}else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){setPaused(true);updateRailHint();if(!isPhone())resumeLater()}});

 // Restore the original photo entrance: centered congratulations, then dock into the first film card.
 const sold=group.querySelector(".wei-latest-sale img");let seen=false;try{seen=sessionStorage.getItem("wei-integration-v3-celebration")==="yes"}catch{}
 if(sold&&Date.now()<Date.parse("2026-12-18T17:23:00+08:00")&&!seen&&!location.hash&&scrollY<5&&Element.prototype.animate){
  rail.classList.add("wei-film-awaiting-intro");const events=new AbortController();let pane,timer;
  function finish(){if(events.signal.aborted)return;events.abort();clearTimeout(timer);pane?.remove();rail.classList.remove("wei-film-awaiting-intro","wei-film-docking")}
  for(const event of ["pointerdown","keydown","scroll","resize","pagehide"])addEventListener(event,finish,{capture:true,once:true,signal:events.signal});
  timer=setTimeout(finish,3800);const opening=new Image();opening.src="wei-v24-sold-qinqin12-poster.jpg";opening.alt="";
  Promise.all([sold.decode(),opening.decode()]).then(()=>new Promise(r=>requestAnimationFrame(r))).then(()=>{
   if(events.signal.aborted)return;const target=sold.getBoundingClientRect();if(!target.width||target.top>=innerHeight)return finish();
   const ratio=opening.naturalWidth/opening.naturalHeight,w=Math.min(295,innerWidth*.69,innerHeight*.52*ratio),h=w/ratio,startX=(innerWidth-w)/2,startY=(innerHeight-h)/2+16,from={left:startX+"px",top:startY+"px",width:w+"px",height:h+"px"},to={left:target.left+"px",top:target.top+"px",width:target.width+"px",height:target.height+"px"};
   pane=document.createElement("aside");pane.className="wei-sale-dock";pane.setAttribute("aria-hidden","true");pane.inert=true;
   const veil=document.createElement("div"),picture=document.createElement("div"),arriving=sold.cloneNode(false),label=document.createElement("strong");veil.className="wei-sale-dock-veil";picture.className="wei-sale-flight";Object.assign(picture.style,from);arriving.className="wei-sale-arrival";arriving.alt="";arriving.loading="eager";picture.append(opening,arriving);for(const glyph of ["賀","成","交"]){const sp=document.createElement("span");sp.textContent=glyph;label.append(sp)}label.style.top=Math.max(10,startY-58)+"px";pane.append(veil,picture,label);document.body.append(pane);rail.classList.add("wei-film-docking");try{sessionStorage.setItem("wei-integration-v3-celebration","yes")}catch{}
   const opts={duration:2550,fill:"both"};veil.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.55},{opacity:0,offset:.94},{opacity:0}],opts);label.animate([{opacity:1},{opacity:1,offset:.57},{opacity:0,offset:.78},{opacity:0}],opts);[...label.children].forEach((sp,i)=>sp.animate([{opacity:0,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],{duration:190,delay:530+i*180,fill:"both",easing:"ease-out"}));opening.animate([{opacity:1},{opacity:1,offset:.9},{opacity:0}],opts);arriving.animate([{opacity:0},{opacity:0,offset:.9},{opacity:1}],opts);picture.animate([{...from,opacity:0},{...from,opacity:1,offset:.15},{...from,opacity:1,offset:.56,easing:"cubic-bezier(.25,.65,.25,1)"},{...to,opacity:1,borderRadius:"0px",offset:1}],opts).finished.then(finish,finish)
  }).catch(finish)
 }
 }
}
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add(e.target.matches(".__retired-glow")?"proof-motion":"motion-on");io.unobserve(e.target)}),{threshold:.35});
 $$(".brand-hero .wei-intro,.subhero h1,.section h2,.__retired-glow").forEach(e=>io.observe(e))
}

if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
 const rows=$$(".values-strip>div");rows.forEach((e,i)=>{e.classList.add("service-reveal");e.style.setProperty("--reveal-delay",(i*115)+"ms")});
 const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.2});
 rows.forEach(e=>observer.observe(e));
}

if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
 const isPhone=matchMedia("(max-width:760px)").matches;
 const els=$$(".owner-milestones .milestone,.owner-all-records article,.strategy-grid article,.beforeafter>div");
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("proof-entered");obs.unobserve(e.target)}}),{threshold:.15});
 els.forEach((e,i)=>{
  // Phone carousel cards must all be visible before horizontal scrolling. A clipped
  // individual-card intersection is too late and falsely suggests the rail has ended.
  if(isPhone&&e.matches(".owner-all-records article,.beforeafter>div")){e.classList.add("proof-entered");return}
  e.classList.add("proof-reveal");e.style.setProperty("--proof-delay",Math.min(i%4,3)*85+"ms");obs.observe(e)
 });
}

// Keep homepage proof glow; on owner/buyer cards pop one by one and stay visible.
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const proofGroup=$('.subhero .portrait-proofs');
  if(proofGroup){
   const cards=[...proofGroup.children];proofGroup.classList.add('hero-proof-pending');
   cards.forEach((el,i)=>{el.style.setProperty('--hero-proof-delay',(0.12+i*.22)+'s');if(el.matches('.speed-proof,.market-proof,.safety-proof'))el.classList.add('hero-proof-accent')});
   const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){proofGroup.classList.remove('hero-proof-pending');proofGroup.classList.add('hero-proofs-entered');reveal.unobserve(proofGroup)}}),{threshold:.15});
   reveal.observe(proofGroup);
  }else{
   const selected=$$('.proof-three.trust-band>div');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('v11-glow');io.unobserve(e.target)}}),{threshold:.35});selected.forEach((e,i)=>{e.style.setProperty('--glow-delay',i*.48+'s');io.observe(e)});
  }
 }
 // Floating social controls remain fixed and visible while browsing. The phone
 // layout reserves space around essential controls instead of hiding the dock.

 // Phone sale rails center the active card, show neighboring edges and advance
 // precisely one position per deliberate horizontal swipe. Vertical scrolling and
 // pinch-zoom continue natively; no image click is swallowed unless it was a drag.
 {
  const phone=matchMedia("(max-width:760px)");
  $$(".owner-all-records").forEach(rail=>{
   const cards=Array.from(rail.querySelectorAll("article"));if(cards.length<2)return;
   let current=0,gesture=null,lastDrag=-Infinity,frame=0;
   const clampIndex=i=>Math.max(0,Math.min(cards.length-1,i));
   function position(i){
    if(i<=0)return 0;if(i>=cards.length-1)return rail.scrollWidth-rail.clientWidth;const rr=rail.getBoundingClientRect(),c=cards[clampIndex(i)].getBoundingClientRect();
    return Math.min(Math.max(0,rail.scrollWidth-rail.clientWidth),Math.max(0,rail.scrollLeft+c.left+c.width/2-rr.left-rail.clientWidth/2));
   }
   function nearest(){let best=0,delta=Infinity;cards.forEach((_,i)=>{const d=Math.abs(position(i)-rail.scrollLeft);if(d<delta){best=i;delta=d}});return best}
   function go(i,behavior="smooth"){current=clampIndex(i);rail.scrollTo({left:position(current),behavior})}
   function size(){
    if(!phone.matches){rail.style.removeProperty("--record-card-width");rail.style.removeProperty("--record-gutter");rail.classList.remove("record-dragging");return}
    const w=rail.clientWidth;if(!w)return;
    const cw=Math.min(330,Math.round(w*.69));rail.style.setProperty("--record-card-width",cw+"px");
    rail.style.setProperty("--record-gutter","2px");
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>go(current,"auto"));
   }
   size();if("ResizeObserver" in window)new ResizeObserver(size).observe(rail);
   phone.addEventListener?.("change",size);
   rail.addEventListener("touchstart",e=>{if(!phone.matches||e.touches.length!==1){gesture=null;return}
    const t=e.touches[0],idx=nearest();gesture={id:t.identifier,x:t.clientX,y:t.clientY,idx,offset:position(idx),axis:null};
   },{passive:true});
   rail.addEventListener("touchmove",e=>{
    if(!gesture||e.touches.length!==1)return;const t=Array.from(e.touches).find(v=>v.identifier===gesture.id);if(!t)return;
    const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
    if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>9){
     if(Math.abs(dx)>Math.abs(dy)*1.25)gesture.axis="x";else if(Math.abs(dy)>Math.abs(dx)*1.1)gesture.axis="y"
    }
    if(gesture.axis!=="x")return;
    if(e.cancelable)e.preventDefault();rail.classList.add("record-dragging");lastDrag=Date.now();
    const lo=position(gesture.idx-1),hi=position(gesture.idx+1);
    rail.scrollLeft=Math.min(hi,Math.max(lo,gesture.offset-dx));
   },{passive:false});
   function end(e,cancel=false){
    if(!gesture)return;const g=gesture;gesture=null;if(g.axis!=="x")return;
    const t=Array.from(e.changedTouches||[]).find(v=>v.identifier===g.id),dx=t?t.clientX-g.x:0;
    rail.classList.remove("record-dragging");lastDrag=Date.now();
    const target=cancel?g.idx:Math.abs(dx)>=35?g.idx+(dx<0?1:-1):g.idx;go(target);
   }
   rail.addEventListener("touchend",e=>end(e),{passive:true});
   rail.addEventListener("touchcancel",e=>end(e,true),{passive:true});
   rail.addEventListener("click",e=>{if(Date.now()-lastDrag<400){e.preventDefault();e.stopImmediatePropagation()}},true);
   rail.addEventListener("keydown",e=>{if(phone.matches&&e.target===rail&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();go(nearest()+(e.key==="ArrowRight"?1:-1))}});
   rail.addEventListener("scroll",()=>{if(!gesture&&phone.matches)current=nearest()},{passive:true});
  });
 }

// Keep common two-character Chinese words together at mobile line breaks.
// Split text nodes only, leaving links, existing emphasis, inputs and accessibility labels unchanged.
{
 const phrasePattern=/(後來也遇上|先想想生活圈|空間需求|我會協助|確認賞屋安排|透過官方 LINE 聯繫|俊緯會協助|買方曝光到追蹤|促成交易|同區物件|再結合屋況|首次看房|安排適合你的物件|感受不同時段的家|不同時段|您現在遇到|哪一種情況|選擇適合您的|房產服務|來自買方的|來自客戶的|專業把關|安排帶看|互動賞屋|依預算找房|實地賞屋|可負擔的預算|適合你的物件|有些問題|我們先聊清楚|同業銷售半年|仍未成交|重新拍攝|第一次看房|生活圈|可負擔|購屋過程|真正合適|您的房子|你的物件|買房／賞屋諮詢|市場定位|精準媒合|持續服務|體系資源|三步驟|高雄市|客戶轉介紹|真心推薦|個人資料|現場為準|下方按鈕|下方選單|買方專屬|基本資料|方便的時段|下一步|想知道|這間房|我們|您的|你的|你們|官方帳號|實際成交|交易安全|專業包裝|市場行情|買方需求|購屋需求|居住需求|服務回饋|物件分類|成交案例|預約賞屋|信用管制|房市寒冬|買方資源|銷售方向|銷售方式|委託出售|物件地址|官方 LINE|回饋|賞屋|收到|帶看|委託|成交|購屋|諮詢|物件|買房|出售|社區|行政區|預算|屋主|買方|訊息|送出|確認|預約|行銷|格局|市場|需求|交易|資料|安排|服務|條件|適合|閱讀|不安|疑慮|找到|安心|內容|流程|方向|經驗|整理|選擇|方式|房子|客戶)/g;
 const roots=$$(".section h2,.section h3,.service-intro .entry-card p,.brand-hero-copy p,.subhero p,.faq summary,.record-group>p,.record-card-details h3,.package-case p,.strategy-grid p,.buyer-steps article p,.original-contact-copy p,.tour-conversion p,.booking .fine,.feedback-restored>.fine");
 function keepPhrases(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(".mobile-phrase")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(n=>{const val=n.nodeValue;phrasePattern.lastIndex=0;if(!phrasePattern.test(val))return;phrasePattern.lastIndex=0;const frag=document.createDocumentFragment();let last=0;for(const m of val.matchAll(phrasePattern)){if(m.index>last)frag.append(val.slice(last,m.index));const span=document.createElement("wei-phrase");span.className="mobile-phrase";span.textContent=m[0];frag.append(span);last=m.index+m[0].length}if(last<val.length)frag.append(val.slice(last));n.replaceWith(frag)})
 }
 roots.forEach(keepPhrases);
}

let introSeenThisSession=false;
try{introSeenThisSession=sessionStorage.getItem('wei-home-intro-seen')==='yes'}catch{}
if($('.brand-hero')&&!introSeenThisSession&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash&&scrollY<5){
 try{sessionStorage.setItem('wei-home-intro-seen','yes')}catch{}
 const intro=document.createElement('div');intro.className='intro-v11 intro-v12';intro.setAttribute('aria-hidden','true');
 const copy=document.createElement('div');copy.className='intro-copy';copy.innerHTML='<small>高雄房產顧問</small><strong class="intro-name">劉俊緯</strong>';document.querySelectorAll('.brand-hero-copy .restored-bio,.brand-hero-copy .profile-result-original').forEach(el=>copy.append(el.cloneNode(true)));
 intro.innerHTML='<div class="intro-portrait-halo"></div><img class="intro-person" src="wei-v24-portrait-tight.png" alt=""><div class="intro-proofs"><div><small><wei-phrase class="mobile-phrase">委託到成交</wei-phrase><wei-phrase class="mobile-phrase">最快紀錄</wei-phrase></small><b>9天</b></div><div><b>41間</b><small>凱璿體系門市</small></div><div><b>1,000+</b><small><wei-phrase class="mobile-phrase">體系同事</wei-phrase><wei-phrase class="mobile-phrase">準買資源</wei-phrase></small></div></div>';intro.append(copy);document.body.append(intro);
 // Center the completed mobile composition as a group, not just its title or portrait.
 if(matchMedia('(max-width:760px)').matches){
   const centerIntro=()=>{const h=intro.clientHeight,top=(parseFloat(getComputedStyle(copy).top)||0)-(parseFloat(intro.style.getPropertyValue('--intro-mobile-shift'))||0);const end=top+copy.offsetHeight;const portraitTop=h*(h<=690?.0285:.0105);const baseShift=Math.max(0,Math.min(h*.20,(h-end-portraitTop)/2));intro.style.setProperty('--intro-mobile-shift',baseShift+'px')};
   centerIntro();document.fonts?.ready.then(()=>{if(intro.isConnected)centerIntro()});
 }
 const events=new AbortController();let done=false;const finish=()=>{if(done)return;done=true;events.abort();intro.remove()};intro.addEventListener('pointerdown',finish,{signal:events.signal});addEventListener('keydown',e=>{if(e.key==='Escape')finish()},{signal:events.signal});addEventListener('scroll',finish,{signal:events.signal});addEventListener('pagehide',finish,{signal:events.signal});setTimeout(()=>{if(!done)intro.classList.add('moving')},350);setTimeout(()=>{if(!done)intro.classList.add('fade')},3900);setTimeout(finish,4250);
}
