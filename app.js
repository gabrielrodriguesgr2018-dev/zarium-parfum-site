/* Zarium Parfum — vitrine premium. JavaScript sem dependências externas. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=new Map(PRODUCTS.map(p=>[p.id,p]));
const sceneIndex=new Map(SCENES.map((p,i)=>[p.id,i]));
const WORLD_MAP={
 'afeef':'gold','yara-elixir':'rose','asad-bourbon':'midnight','regent':'forest',
 'liquid-brun':'amber','yara-tous':'solar','sabah-sugar':'rose','mini-hawas-ice':'ocean',
 'sabah':'rose','yara':'silk','mini-musamam':'silk','mini-sabah':'rose',
 'mini-tharwah':'midnight','mini-hawas-fire':'amber','mini-hawas-verde':'forest',
 'mini-hawas-elixir':'midnight','mini-hawas-london':'gold','mini-hawas-malibu':'solar',
 'mini-sabah-sugar':'rose'};

window.ZARIUM_DATA={SCENES,PRODUCTS};
const SRC_PREFIX='assets/products/';
const CDN='https://zarium-parfum-catalogo.vercel.app/assets/products/';
const picture=(p)=>SRC_PREFIX+p.image;
const hero=$('inicio');
const heroImg=$('heroBottle');
const heroFallback=$('heroFallback');
let current=0,filter='todos',search='',visibleCount=8,cart={},cartOpen=false,lastFocus=null,toastTimer=null,autoplayPausedUntil=0;
const saveKey='zarium-premium-cart-v1';
try{
 const stored=JSON.parse(localStorage.getItem(saveKey)||'{}');
 PRODUCTS.forEach(p=>{let n=Number(stored[p.id]);if(Number.isFinite(n)&&n>0)cart[p.id]=Math.min(p.stock,Math.floor(n));});
}catch(e){cart={};}
const totalQty=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const cartTotal=()=>PRODUCTS.reduce((n,p)=>n+(cart[p.id]||0)*p.price,0);
const saveCart=()=>{try{localStorage.setItem(saveKey,JSON.stringify(cart));}catch(e){}};
const ariaShow=(el,on)=>{el.setAttribute('aria-hidden',String(!on));};
const norm=str=>String(str).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const noteStyle=idx=>`--bx:${(idx%4)/3*100}%;--by:${Math.floor(idx/4)/3*100}%`;
const safeImage=(img,p,heroFlag=false)=>{
 // Asset is bundled in published preview. CDN is used only as fallback for raw GitHub HTML.
 img.onerror=()=>{
   if(!img.dataset.triedCdn){img.dataset.triedCdn='1';img.src=CDN+p.image;return;}
   if(heroFlag){img.style.display='none';heroFallback.classList.add('visible');}
   else{let w=img.closest('.product-image-wrap');if(w)w.classList.add('failed');else img.style.opacity='.15';}
 };
 img.onload=()=>{if(heroFlag){heroFallback.classList.remove('visible');img.style.display='block';requestAnimationFrame(()=>img.classList.add('visible'));}};
};
/* One-time, lossless-edged matting of the ORIGINAL catalog photograph.
   It runs only when the user selects a fragrance, not on animation frames.
   The original image remains unchanged throughout the catalog. */
const bottleCache=new Map();
let bottleRequest=0;
function transparentBottle(url){
 if(bottleCache.has(url))return bottleCache.get(url);
 const task=new Promise(resolve=>{
  const original=new Image();
  original.decoding='async';
  original.onload=()=>{
   try{
    const w=original.naturalWidth,h=original.naturalHeight;
    if(!w||!h||w*h>1200000){resolve(url);return;}
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const cx=canvas.getContext('2d',{willReadFrequently:true});
    if(!cx){resolve(url);return;}
    cx.drawImage(original,0,0,w,h);
    const pixels=cx.getImageData(0,0,w,h),a=pixels.data;
    const ids=[0,w-1,(h-1)*w,h*w-1];
    const white=i=>{const k=i*4;return Math.min(a[k],a[k+1],a[k+2])>229&&Math.max(a[k],a[k+1],a[k+2])-Math.min(a[k],a[k+1],a[k+2])<39};
    const dark=i=>{const k=i*4;return Math.max(a[k],a[k+1],a[k+2])<47};
    const isWhite=ids.filter(white).length>=3;
    const isDark=!isWhite&&ids.filter(dark).length>=3;
    if(!isWhite&&!isDark){resolve(url);return;}
    const belongs=isWhite?white:dark;
    const N=w*h,seen=new Uint8Array(N),queue=new Int32Array(N);
    let head=0,tail=0;
    const add=i=>{if(!seen[i]&&belongs(i)){seen[i]=1;queue[tail++]=i;}};
    for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}
    for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
    while(head<tail){
     const i=queue[head++],x=i%w;
     if(x>0)add(i-1);
     if(x<w-1)add(i+1);
     if(i>=w)add(i-w);
     if(i<N-w)add(i+w);
    }
    if(tail/N<0.08){resolve(url);return;}
    for(let i=0;i<N;i++){
     if(seen[i]){a[i*4+3]=0;continue;}
     const x=i%w;
     if(!(x>0&&seen[i-1]||x<w-1&&seen[i+1]||i>=w&&seen[i-w]||i<N-w&&seen[i+w]))continue;
     const k=i*4,r=a[k],g=a[k+1],b=a[k+2];
     if(isWhite&&Math.min(r,g,b)>208&&Math.max(r,g,b)-Math.min(r,g,b)<45){
      a[k+3]=Math.min(255,Math.round((254-Math.min(r,g,b))*5.5));
     }else if(isDark&&Math.max(r,g,b)<69){
      a[k+3]=Math.min(255,Math.round(Math.max(r,g,b)*4.2));
     }
    }
    cx.putImageData(pixels,0,0);
    canvas.toBlob(blob=>resolve(blob?URL.createObjectURL(blob):url),'image/png');
   }catch(e){resolve(url);}
  };
  original.onerror=()=>resolve(url);
  original.src=url;
 });
 bottleCache.set(url,task);
 return task;
}
function setSceneImage(p){
 const request=++bottleRequest;
 const url=picture(p);
 heroImg.classList.remove('visible');
 heroImg.alt=p.name+', '+p.brand;
 heroImg.style.display='block';
 heroFallback.classList.remove('visible');
 transparentBottle(url).then(src=>{
  if(request!==bottleRequest)return;
  heroImg.onerror=()=>{
   if(src!==url){heroImg.onerror=()=>{heroFallback.classList.add('visible');};heroImg.src=url;return;}
   heroFallback.classList.add('visible');
  };
  heroImg.onload=()=>{
   if(request!==bottleRequest)return;
   heroFallback.classList.remove('visible');
   requestAnimationFrame(()=>heroImg.classList.add('visible'));
  };
  heroImg.src=src;
  if(heroImg.complete&&heroImg.naturalWidth)heroImg.classList.add('visible');
 });
}
function renderNotes(s){
 $('heroNotes').innerHTML=s.notes.map((n,i)=>`<div class="note"><span class="note-icon" style="${noteStyle(s.noteIds[i])}" role="img" aria-label="${esc(n)}"></span><span class="note-name">${esc(n)}</span></div>`).join('');
 const stage=$('heroArt'), w=stage.clientWidth||510,h=stage.clientHeight||550;
 const targetX=[-.315,.305,-.37,.355,-.08,.13,-.26,.24];
 const targetY=[-.25,-.26,.085,.125,-.36,.31,.29,-.04];
 const count=Math.min(6,Math.max(4,s.notes.length+2));
 let html='';
 for(let i=0;i<count;i++){
  const noteI=i%s.notes.length; const nidx=s.noteIds[noteI];
  const sz= Math.max(65,Math.min(116,w*.18))*(i%3===1?.86:1);
  const scale=i>=4?.70:1;
  html+=`<span class="ingredient" style="--x:${Math.round(targetX[i]*w)}px;--y:${Math.round(targetY[i]*h)}px;--sz:${Math.round(sz)}px;--rot:${(i%2?-17:17)}deg;--scale:${scale};--delay:${(i*.12+.14).toFixed(2)}s"><i class="ingredient-visual" style="${noteStyle(nidx)}"></i></span>`;
 }
 const particles=$('noteParticles');particles.innerHTML=html;
}
function showScene(i,focusChoice=false){
 current=(i+SCENES.length)%SCENES.length;
 window.ZARIUM_SCENE=current;
 const s=SCENES[current],p=byId.get(s.id);
 hero.dataset.world=WORLD_MAP[s.id]||'gold';
 hero.style.setProperty('--accent',s.hue);hero.style.setProperty('--accent2',s.hue2);hero.style.setProperty('--base',s.back);
 document.querySelector('meta[name="theme-color"]').setAttribute('content',s.back);
 $('heroName').innerHTML=esc(p.name.replace(' · Miniatura',''))+'<span class="gold-point">.</span>';
 $('heroEyebrow').textContent=s.eyebrow;
 $('heroBrand').textContent=`${p.brand.toUpperCase()} · ${p.category==='miniatura'?'MINIATURA':'EAU DE PARFUM'}`;
 $('heroDesc').textContent=s.desc;
 $('heroPrice').textContent=money(p.price);
 $('heroVolume').textContent=p.volume;
 $('heroIndex').textContent=String(current+1).padStart(2,'0');$('heroCount').textContent=String(SCENES.length).padStart(2,'0');
 $('progressBar').style.width=String((current+1)/SCENES.length*100)+'%';
 $('heroAdd').dataset.add=p.id;
 $('ambientWord').textContent=s.label.split(' & ')[0].toUpperCase();
 setSceneImage(p);renderNotes(s);
 window.dispatchEvent(new CustomEvent('zarium:scene',{detail:{index:current}}));
 const wash=$('heroWash');wash.classList.remove('reenter');void wash.offsetHeight;wash.classList.add('reenter');
 const choices=[...document.querySelectorAll('[data-choice]')];
 choices.forEach((b,idx)=>{const active=idx===current;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 if(focusChoice && choices[current]){const track=$('sceneChoices'),item=choices[current],horizontal=getComputedStyle(track).flexDirection==='row';if(horizontal)track.scrollTo({left:item.offsetLeft-track.offsetLeft-(track.clientWidth-item.clientWidth)/2,behavior:'smooth'});else track.scrollTo({top:item.offsetTop-track.offsetTop-(track.clientHeight-item.clientHeight)/2,behavior:'smooth'});}
}
function drawChoices(){
 $('sceneChoices').innerHTML=SCENES.map((s,i)=>{
  const p=byId.get(s.id);return `<button class="scene-choice" type="button" data-choice="${i}" aria-pressed="${i===0}"><img class="choice-image" src="${picture(p)}" loading="lazy" alt=""><span><strong>${esc(p.name.replace(' · Miniatura',''))}</strong><small>${esc(s.label)}</small></span></button>`;
 }).join('');
 document.querySelectorAll('.choice-image').forEach(img=>{
 const scene=SCENES[Number(img.closest('[data-choice]').dataset.choice)];safeImage(img,byId.get(scene.id));
 });
}
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function changeQty(id,delta){
 const p=byId.get(id);if(!p)return;
 const old=cart[id]||0;const next=Math.max(0,Math.min(p.stock,old+delta));
 if(next===old){if(delta>0)toast('Limite de unidades do catálogo atingido.');return;}
 if(next>0)cart[id]=next;else delete cart[id];saveCart();drawCart();$('cartQty').textContent=totalQty();
 if(delta>0)toast(`${p.name} adicionado à sacola.`);
}
const FILTERS=[['todos','Todos'],['perfume','Perfumes'],['miniatura','Miniaturas'],['body-splash','Body Splash'],['hidratante','Cuidados']];
function drawFilters(){
 $('filterButtons').innerHTML=FILTERS.map(([id,name])=>`<button type="button" data-filter="${id}" class="filter ${filter===id?'active':''}" aria-pressed="${filter===id}">${name}</button>`).join('');
}
function drawCatalog(){
 const items=PRODUCTS.filter(p=>(filter==='todos'||p.category===filter)&&norm(`${p.name} ${p.brand}`).includes(norm(search)));
 $('resultCount').textContent=items.length;
 const limit=(filter==='todos'&&!search)?visibleCount:items.length;
 const chosen=items.slice(0,limit);
 $('productGrid').innerHTML=chosen.length?chosen.map(p=>{
  const badge=p.category==='miniatura'?'Miniatura':p.category==='body-splash'?'Body Splash':p.category==='hidratante'?'Cuidados':'Perfume árabe';
  const s=SCENES.find(x=>x.id===p.id);
  const note=s?`Notas: ${s.notes.slice(0,3).join(' · ')}`:'Descubra sua nova fragrância favorita';
  return `<article class="product-card"><div class="product-image-wrap"><span class="product-badge">${badge}</span><img src="${picture(p)}" loading="lazy" alt="${esc(p.name)}"><div class="image-placeholder">${esc(p.name)}</div></div><div class="product-info"><span class="product-brand">${esc(p.brand)}</span><h3>${esc(p.name)}</h3><div class="product-volume">${esc(p.volume)}</div><p class="product-note">${esc(note)}</p><div class="product-bottom"><div class="product-price">${p.price<p.original?`<s>${money(p.original)}</s>`:''}${money(p.price)}</div><button class="product-add" data-add="${p.id}" type="button" aria-label="Adicionar ${esc(p.name)} à sacola">+</button></div>${s?`<button class="see-aroma" data-scene="${p.id}" type="button">Ver notas em movimento ↗</button>`:''}</div></article>`;
 }).join(''):'<div class="cart-empty">Nenhum produto encontrado. Tente outro nome ou filtro.</div>';
 $('showMore').hidden=(limit>=items.length)||(filter!=='todos')||Boolean(search);
 document.querySelectorAll('.product-image-wrap img').forEach(img=>{
  const card=img.closest('.product-card'),id=card.querySelector('[data-add]').dataset.add;
  safeImage(img,byId.get(id));
 });
}
function drawCart(){
 const items=PRODUCTS.filter(p=>cart[p.id]);
 $('cartQty').textContent=totalQty();
 $('cartTotal').textContent=money(cartTotal());
 $('checkout').disabled=!items.length;
 $('cartItems').innerHTML=items.length?items.map(p=>`<div class="cart-item"><img src="${picture(p)}" alt="${esc(p.name)}" loading="lazy"><div class="cart-item-details"><strong>${esc(p.name)}</strong><small>${esc(p.volume)} · ${esc(p.brand)}</small><div class="item-bottom"><div class="quantity"><button type="button" data-qty="${p.id}" data-delta="-1" aria-label="Diminuir ${esc(p.name)}">−</button><span>${cart[p.id]}</span><button type="button" data-qty="${p.id}" data-delta="1" aria-label="Aumentar ${esc(p.name)}">+</button></div><b>${money(cart[p.id]*p.price)}</b></div></div></div>`).join(''):'<div class="cart-empty">Sua sacola está vazia.<br>Escolha a fragrância que combina com você.</div>';
 $('cartItems').querySelectorAll('img').forEach(img=>{
  const id=img.closest('.cart-item').querySelector('[data-qty]').dataset.qty;safeImage(img,byId.get(id));
 });
}
function openCart(){lastFocus=document.activeElement;cartOpen=true;$('drawerBackdrop').hidden=false;$('cartDrawer').classList.add('open');ariaShow($('cartDrawer'),true);document.body.style.overflow='hidden';$('closeCart').focus();}
function closeCart(){cartOpen=false;$('drawerBackdrop').hidden=true;$('cartDrawer').classList.remove('open');ariaShow($('cartDrawer'),false);document.body.style.overflow='';if(lastFocus)lastFocus.focus();}
function sendOrder(){
 const ordered=PRODUCTS.filter(p=>cart[p.id]);if(!ordered.length)return;
 const lines=ordered.map(p=>`${cart[p.id]}x ${p.name} (${p.volume}) — ${money(cart[p.id]*p.price)}`).join('\n');
 const msg=`Olá, Zarium! Gostaria de confirmar disponibilidade e entrega destes produtos:\n\n${lines}\n\nTotal estimado: ${money(cartTotal())}\n\nPodem me ajudar?`;
 const url='https://wa.me/5522999252303?text='+encodeURIComponent(msg);
 window.open(url,'_blank','noopener,noreferrer');
}
function init(){
 $('year').textContent=new Date().getFullYear();
 drawChoices();drawFilters();drawCatalog();drawCart();showScene(0);
 $('prevScene').addEventListener('click',()=>{autoplayPausedUntil=Date.now()+28000;showScene(current-1,true)});
 $('nextScene').addEventListener('click',()=>{autoplayPausedUntil=Date.now()+28000;showScene(current+1,true)});
 $('heroExplore').addEventListener('click',()=>{$('colecao').scrollIntoView({behavior:'smooth'})});
 $('replay3D').addEventListener('click',()=>window.dispatchEvent(new Event('zarium:replay')));
 $('sceneChoices').addEventListener('click',e=>{const btn=e.target.closest('[data-choice]');if(btn){autoplayPausedUntil=Date.now()+28000;showScene(Number(btn.dataset.choice));}});
 $('filterButtons').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;visibleCount=8;drawFilters();drawCatalog();});
 $('productSearch').addEventListener('input',e=>{search=e.target.value;drawCatalog();});
 $('showMore').addEventListener('click',()=>{visibleCount+=8;drawCatalog();});
 $('searchToggle').addEventListener('click',()=>{$('colecao').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('productSearch').focus(),450);});
 $('openCart').addEventListener('click',openCart);$('closeCart').addEventListener('click',closeCart);$('drawerBackdrop').addEventListener('click',closeCart);$('checkout').addEventListener('click',sendOrder);
 $('cartItems').addEventListener('click',e=>{const b=e.target.closest('[data-qty]');if(b)changeQty(b.dataset.qty,Number(b.dataset.delta));});
 document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]');if(add){changeQty(add.dataset.add,1);return;}
  const s=e.target.closest('[data-scene]');if(s){const i=sceneIndex.get(s.dataset.scene);if(i!==undefined){showScene(i,true);$('inicio').scrollIntoView({behavior:'smooth'});}return;}
  if(e.target.closest('#navigation a')){$('navigation').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');}
 });
 $('menuToggle').addEventListener('click',()=>{const n=$('navigation');let open=n.classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',String(open));});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(cartOpen)closeCart();$('navigation').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');}
  if(e.key==='ArrowRight'&&document.activeElement===document.body&&window.scrollY<500)showScene(current+1,true);
  if(e.key==='ArrowLeft'&&document.activeElement===document.body&&window.scrollY<500)showScene(current-1,true);
 });
 let pointer=null;const art=$('heroArt');
 art.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY};});
 art.addEventListener('pointerup',e=>{if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3){autoplayPausedUntil=Date.now()+28000;showScene(current+(dx<0?1:-1),true);}});
 const onScroll=()=>{$('header').classList.toggle('scrolled',window.scrollY>32);};window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  setInterval(()=>{if(!document.hidden&&window.scrollY<450&&Date.now()>autoplayPausedUntil&&!cartOpen){showScene(current+1,false)}},12000);
 }
 window.addEventListener('resize',()=>{if(slideTimer)clearTimeout(slideTimer);slideTimer=setTimeout(()=>renderNotes(SCENES[current]),190);},{passive:true});
}
init();
})();
