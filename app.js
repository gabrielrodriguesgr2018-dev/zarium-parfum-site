/* Zarium Parfum — AURA-inspired cinematic storefront. Original catalog photos only. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const price=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=new Map(PRODUCTS.map(p=>[p.id,p]));const sceneById=new Map(SCENES.map(s=>[s.id,s]));window.ZARIUM_DATA={SCENES,PRODUCTS};window.ZARIUM_SCENE=SCENES.findIndex(s=>s.id==='yara-elixir');
const favorites=['afeef','yara-elixir','regent','yara-tous','liquid-brun','asad-bourbon'];
const THEMES={rose:{bg:'rose',rgb:'164,32,72'},ocean:{bg:'ocean',rgb:'33,156,194'},oud:{bg:'oud',rgb:'213,134,51'},vanilla:{bg:'vanilla',rgb:'211,172,110'},forest:{bg:'forest',rgb:'64,134,71'},midnight:{bg:'midnight',rgb:'123,73,171'}};
const themeFor=id=>({ 'yara-elixir':'rose','mini-hawas-ice':'ocean','afeef':'oud','yara':'vanilla','regent':'forest','asad-bourbon':'midnight','sabah':'rose','sabah-sugar':'rose','yara-tous':'vanilla','liquid-brun':'oud','mini-sabah':'rose','mini-sabah-sugar':'rose','mini-musamam':'vanilla','mini-tharwah':'midnight','mini-hawas-fire':'oud','mini-hawas-verde':'forest','mini-hawas-elixir':'midnight','mini-hawas-london':'oud','mini-hawas-malibu':'ocean'})[id]||'oud';
const sceneCfg={rose:{name:'Rose Noir',accents:'Notas gourmand',subtitle:'A doçura que hipnotiza'},ocean:{name:'Ocean Blue',accents:'Frescor absoluto',subtitle:'Uma onda de liberdade'},oud:{name:'Golden Oud',accents:'Assinatura nobre',subtitle:'Uma presença inesquecível'},vanilla:{name:'Vanilla Silk',accents:'Sensação cremosa',subtitle:'A delicadeza do extraordinário'},forest:{name:'Wild Forest',accents:'Verde envolvente',subtitle:'Natureza em sua forma mais sofisticada'},midnight:{name:'Midnight',accents:'Profundidade intensa',subtitle:'Mistério em cada gota'}};
const ingredientNames=['bergamot','peach','pink-pepper','strawberry','blackcurrant','lavender','plum','mandarin','ginger','grapefruit','cinnamon','orange-blossom','cardamom','mango','coconut','passion-fruit'];
const toFile=n=>{const t=String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const special={'bergamota':'bergamot','pessego':'peach','pimenta-rosa':'pink-pepper','morango':'strawberry','groselha-preta':'blackcurrant','lavanda':'lavender','ameixa':'plum','ameixa mirabelle':'plum','mandarina':'mandarin','tangerina':'mandarin','gengibre':'ginger','toranja':'grapefruit','canela':'cinnamon','flor de laranjeira':'orange-blossom','cardamomo':'cardamom','manga':'mango','coco':'coconut','maracuja':'passion-fruit','limão':'bergamot','lima':'bergamot','laranja':'mandarin','framboesa':'strawberry','cereja':'pink-pepper','orquidea':'orange-blossom','heliotropio':'lavender','maca':'plum','maca-verde':'bergamot','abacaxi':'mango','mirtilo':'blackcurrant','especiarias':'cinnamon','sálvia esclareia':'cardamom','salvia esclareia':'cardamom','artemisia':'lavender','hortela':'bergamot','acafrao':'cinnamon','pera':'plum','notas gourmand':'strawberry'};return special[t]||'orange-blossom'};
const src=(name,kind='products')=>`assets/${kind}/${name}`;
const photo=p=>src(p.image);
const cutoutCache=new Map();
/** Cut out the connected flat photo background once. Original product files stay untouched. */
function cutoutPhoto(p){
 if(cutoutCache.has(p.image))return cutoutCache.get(p.image);
 const task=new Promise((resolve)=>{
  const im=new Image();im.decoding='async';im.onload=()=>{
   try{
    const w=im.naturalWidth,h=im.naturalHeight;
    if(!w||w*h>1800000){resolve(photo(p));return}
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
    const frame=x.getImageData(0,0,w,h),data=frame.data;
    const corners=[0,w-1,w*(h-1),w*h-1].map(i=>[data[4*i],data[4*i+1],data[4*i+2]]);
    const mean=corners.map(rgb=>(rgb[0]+rgb[1]+rgb[2])/3);
    const bright=corners.filter(rgb=>Math.min(...rgb)>204).length>=3;
    const dark=corners.filter(rgb=>Math.max(...rgb)<59).length>=3;
    const avg=[0,1,2].map(c=>corners.reduce((sum,rgb)=>sum+rgb[c],0)/4);
    const uniform=corners.every(rgb=>Math.hypot(rgb[0]-avg[0],rgb[1]-avg[1],rgb[2]-avg[2])<27);
    if(!bright&&!dark&&!uniform){resolve(photo(p));return}
    const eligible=(i)=>{const k=i*4,r=data[k],g=data[k+1],b=data[k+2];return bright?(Math.min(r,g,b)>217 && Math.max(r,g,b)-Math.min(r,g,b)<48):dark?(Math.max(r,g,b)<58):Math.hypot(r-avg[0],g-avg[1],b-avg[2])<37};
    const seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;
    const check=i=>{if(!seen[i]&&eligible(i)){seen[i]=1;q[tail++]=i}};
    for(let xx=0;xx<w;xx++){check(xx);check((h-1)*w+xx)}
    for(let yy=1;yy<h-1;yy++){check(yy*w);check(yy*w+w-1)}
    while(head<tail){const i=q[head++],xx=i%w;if(xx>0)check(i-1);if(xx<w-1)check(i+1);if(i>=w)check(i-w);if(i<w*(h-1))check(i+w)}
    if(tail<w*h*.04){resolve(photo(p));return}
    for(let i=0;i<w*h;i++)if(seen[i])data[i*4+3]=0;
    // Reduce bright halos by softening only the one-pixel boundary.
    if(bright){for(let yy=1;yy<h-1;yy++)for(let xx=1;xx<w-1;xx++){
      const i=yy*w+xx;if(seen[i])continue;
      if(!seen[i-1]&&!seen[i+1]&&!seen[i-w]&&!seen[i+w])continue;
      const k=i*4,lo=Math.min(data[k],data[k+1],data[k+2]);
      if(lo>230)data[k+3]=Math.min(240,Math.max(60,Math.round((255-lo)*8)));
    }}
    x.putImageData(frame,0,0);
    let l=w,t=h,r=0,b=0;
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(data[(yy*w+xx)*4+3]>18){l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy)}
    if(r<=l||b<=t){resolve(photo(p));return}
    l=Math.max(0,l-8);t=Math.max(0,t-8);r=Math.min(w,r+8);b=Math.min(h,b+8);
    const cropped=document.createElement('canvas');cropped.width=r-l;cropped.height=b-t;
    cropped.getContext('2d').drawImage(c,l,t,r-l,b-t,0,0,r-l,b-t);
    cropped.toBlob(blob=>resolve(blob?URL.createObjectURL(blob):photo(p)),'image/webp',.98);
   }catch(err){resolve(photo(p))}
  };im.onerror=()=>resolve('https://zarium-parfum-catalogo.vercel.app/assets/products/'+encodeURIComponent(p.image));im.src=photo(p);
 });cutoutCache.set(p.image,task);return task;
}
const alpha=p=>photo(p);
let current='yara-elixir',railIndex=0,swapTimer=0,autoTimer=0,toastTimer=0,filter='all',search='',bgActive=0,cart={};
try{cart=JSON.parse(localStorage.getItem('zarium_aura_cart_v1')||'{}');if(!cart||typeof cart!=='object')cart={};}catch{cart={};}
const cartEntries=()=>Object.entries(cart).filter(([id,q])=>byId.has(id)&&q>0);
const save=()=>{try{localStorage.setItem('zarium_aura_cart_v1',JSON.stringify(cart));}catch{}};
const toast=msg=>{const el=$('#toast');if(!el)return;el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)};
function noteElement(text){return `<div class="note-pill"><div class="note-icon"><img src="assets/notes/${toFile(text)}.webp" alt="" loading="lazy"></div><span>${esc(text)}</span></div>`}
function positions(w){if(w<741)return [[-119,-55,25,70,12], [112,-80,-40,65,-14],[-132,66,-90,62,-10],[124,90,65,61,14],[2,-125,-55,56,9],[-30,140,78,52,-20],[158,7,-130,48,-10]];return [[-175,-100,85,110,9],[185,-109,-55,115,-15],[-220,105,-125,102,-20],[211,131,145,92,14],[-13,-195,-170,81,6],[28,187,50,87,-13],[-248,-3,-70,84,-22],[250,-12,190,78,18]]}
function renderScent(s){const el=$('#scentCanvas');const notes=s.notes||[];if(!notes.length){el.innerHTML='';return}const points=positions(innerWidth);const count=innerWidth<741?6:8;el.innerHTML=Array.from({length:count},(_,i)=>{const n=notes[i%notes.length];const [x,y,z,size,rot]=points[i];return `<div class="scent-piece" style="--tx:${x}px;--ty:${y}px;--tz:${z}px;--w:${size}px;--rotate:${rot}deg;--delay:${(.11*(i%5)).toFixed(2)}s;--scale:${i>=4?.77:1}"><img src="assets/notes/${toFile(n)}.webp" alt="" aria-hidden="true" loading="eager"></div>`}).join('')}
function formatTitle(p){let t=p.name.replace(/\s*·\s*Miniatura$/,'').replace(/ Tradicional$/,'');const pieces=t.trim().split(/\s+/);if(pieces.length===1)return esc(t);if(pieces.length===2)return esc(pieces[0])+'<br><i>'+esc(pieces[1])+'</i>';return esc(pieces.slice(0,-1).join(' '))+'<br><i>'+esc(pieces.at(-1))+'</i>'}
function switchBg(theme){const el=$('#inicio'),cfg=THEMES[theme];el.dataset.theme=theme;el.style.setProperty('--scene-rgb',cfg.rgb);const next=$('#sceneBg'+(bgActive?'A':'B'));const prev=$('#sceneBg'+(bgActive?'B':'A'));next.style.backgroundImage=`url('assets/scenes/${cfg.bg}.webp')`;next.classList.add('revealed');prev.classList.remove('revealed');bgActive=bgActive?0:1}
function setScene(id,{scroll=false,manual=true,instant=false}={}){
 if(!sceneById.has(id))return;
 current=id;window.ZARIUM_CURRENT_SCENE=id;window.ZARIUM_SCENE=SCENES.findIndex(s=>s.id===id);window.dispatchEvent(new CustomEvent("zarium:scene",{detail:{index:window.ZARIUM_SCENE}}));
 const p=byId.get(id),s=sceneById.get(id),theme=themeFor(id);
 if(manual)resetAuto();clearTimeout(swapTimer);
 $('#heroContent').classList.add('swap-out');const bottle=$('#heroBottle');if(!instant)bottle.classList.add('changing');else bottle.classList.remove('changing');
 const populate=()=>{
  switchBg(theme);$('#heroBrand').textContent=p.brand.toUpperCase();$('#heroOverline').textContent=s.eyebrow||sceneCfg[theme].subtitle;$('#heroTitle').innerHTML=formatTitle(p);
  $('#heroDescription').textContent=s.desc||'Uma fragrância extraordinária, feita para marcar momentos únicos.';
  $('#heroNotes').innerHTML=(s.notes||[]).slice(0,4).map(noteElement).join('');
  $('#heroPrice').textContent=price(p.price);$('#heroVolume').textContent=p.volume;
  const i=favorites.indexOf(id);railIndex=i<0?0:i;$('#heroEdition').textContent=`${String(i<0?SCENES.findIndex(s=>s.id===id)+1:i+1).padStart(2,'0')} — ${String(i<0?SCENES.length:6).padStart(2,'0')}`;
  $('#currentNumber').textContent=String(i<0?SCENES.findIndex(s=>s.id===id)+1:i+1).padStart(2,'0');
  cutoutPhoto(p).then(url=>{if(current===id){bottle.src=url;bottle.alt=`${p.name} — ${p.brand}`;bottle.classList.remove('changing');const mini=$(`#sceneRail [data-scene=\"${id}\"] .choice-image`);if(mini)mini.src=url}});
  renderScent(s);renderRail();renderPagination();document.querySelectorAll('#cinemaMoods [data-scene]').forEach(b=>b.classList.toggle('active',b.dataset.scene===id));$('#heroContent').classList.remove('swap-out');
  if(scroll){window.scrollTo({top:0,behavior:'smooth'})}
 };
 if(instant)populate();else swapTimer=setTimeout(populate,250)
}
function renderRail(){const rail=$('#sceneRail');rail.innerHTML=favorites.map((id,i)=>{const p=byId.get(id);return `<button type="button" class="scene-choice ${current===id?'active':''}" data-scene="${id}" aria-label="Ver ${esc(p.name)}" aria-pressed="${current===id}"><span class="choice-line"></span><img class="choice-image" src="${alpha(p)}" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'https://zarium-parfum-catalogo.vercel.app/assets/products/${encodeURIComponent(p.image)}\'"><span class="choice-text"><strong>${esc(p.name.replace(/ · Miniatura/,''))}</strong><small>${esc(p.brand.toUpperCase())}</small></span><span class="choice-arrow">›</span></button>`}).join('');favorites.forEach(id=>{const p=byId.get(id),task=cutoutCache.get(p.image);cutoutPhoto(p).then(url=>{const im=rail.querySelector(`[data-scene=\"${id}\"] img`);if(im)im.src=url})})}
function renderPagination(){$('#heroPagination').innerHTML=favorites.map((id,i)=>`<button class="page-dot ${id===current?'active':''}" type="button" aria-label="Mostrar fragrância ${i+1}: ${esc(byId.get(id).name)}" data-scene="${id}"></button>`).join('')}
function resetAuto(){clearTimeout(autoTimer);if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.visibilityState==='visible'){autoTimer=setTimeout(()=>{const i=favorites.indexOf(current);setScene(favorites[((i<0?0:i)+1)%favorites.length],{manual:false}) ;resetAuto()},11000)}}
function changeRelative(amount){const i=favorites.indexOf(current);setScene(favorites[((i<0?0:i)+amount+favorites.length)%favorites.length]);const btn=$(`#sceneRail .scene-choice.active`);btn?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}
const FEMININE_PERFUMES=new Set(['sabah-sugar','sabah','yara-elixir','yara','yara-tous']);
const collectionGroup=p=>p.category==='perfume'?(FEMININE_PERFUMES.has(p.id)?'feminino':'masculino'):p.category;
function renderProducts(){const terms=search.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const visible=PRODUCTS.filter(p=>(filter==='all'||collectionGroup(p)===filter)&&(p.name+' '+p.brand+' '+p.volume).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(terms));$('#productCount').textContent=String(visible.length).padStart(2,'0');$('#emptyNotice').hidden=visible.length>0;$('#productGrid').innerHTML=visible.map(p=>{const sc=sceneById.get(p.id);const noteText=(sc?.notes||[]).join(' · ');const discount=p.original>p.price?'<span class="product-tag">EDIÇÃO ESPECIAL</span>':p.category==='miniatura'?'<span class="product-tag">MINIATURA</span>':'';return `<article class="product-card"><div class="product-media">${discount}<img src="${photo(p)}" alt="${esc(p.name)} — ${esc(p.brand)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://zarium-parfum-catalogo.vercel.app/assets/products/${encodeURIComponent(p.image)}'"></div><div class="product-body"><div class="product-brand">${esc(p.brand)}</div><h3 class="product-name">${esc(p.name)}</h3><div class="product-volume">${esc(p.volume)}</div><p class="product-notes">${sc?'NOTAS DE TOPO · '+esc(noteText):esc('Seleção Zarium Parfum')}</p><div class="product-details"><div class="product-price">${p.original>p.price?`<del>${price(p.original)}</del>`:''}${price(p.price)}</div><button class="product-add" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} à sacola">+ Sacola</button></div>${sc?`<button class="product-experience" data-experience="${p.id}">Descobrir notas em movimento ↗</button>`:''}</div></article>`}).join('')}
function renderCart(){const qty=cartEntries().reduce((a,[,v])=>a+v,0);$('#cartCount').textContent=qty;$('#cartLines').innerHTML=cartEntries().length?cartEntries().map(([id,n])=>{const p=byId.get(id);return `<div class="cart-line"><img src="${photo(p)}" alt=""><div class="cart-line-info"><strong>${esc(p.name)}</strong><small>${price(p.price)} · ${esc(p.volume)}</small><div class="qty-actions"><button data-qty="${id}" data-delta="-1" aria-label="Diminuir quantidade">−</button><span>${n}</span><button data-qty="${id}" data-delta="1" aria-label="Aumentar quantidade">+</button></div></div><b>${price(p.price*n)}</b></div>`}).join(''):'<p class="cart-empty">Sua próxima descoberta começa aqui.</p>';const total=cartEntries().reduce((a,[id,n])=>a+byId.get(id).price*n,0);$('#cartTotal').textContent=price(total);$('#checkoutButton').disabled=!qty;save()}
function add(id){if(!byId.has(id))return;cart[id]=(cart[id]||0)+1;renderCart();toast('Fragrância adicionada à sacola');}
function cartOpen(yes){const drawer=$('#cartDrawer'),scrim=$('#scrim');drawer.classList.toggle('open',yes);drawer.setAttribute('aria-hidden',String(!yes));scrim.hidden=!yes;document.body.style.overflow=yes?'hidden':'';if(yes)$('#closeCart').focus();}
function checkout(){const list=cartEntries();if(!list.length)return;const total=list.reduce((a,[id,n])=>a+byId.get(id).price*n,0);const lines=list.map(([id,n])=>{const p=byId.get(id);return `• ${n}x ${p.name} — ${price(p.price*n)}`});const msg=`Olá, Zarium Parfum! Gostaria de confirmar a disponibilidade deste pedido:\n\n${lines.join('\n')}\n\nTotal estimado: ${price(total)}\n\nPodem confirmar os valores e a entrega?`;window.open('https://wa.me/5522999252303?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer')}
function init(){renderProducts();renderCart();setScene('afeef',{instant:true,manual:false});resetAuto();favorites.forEach((id,i)=>{setTimeout(()=>{const p=byId.get(id);cutoutPhoto(p).then(url=>{const im=document.querySelector(`[data-scene=\"${id}\"] .choice-image`);if(im)im.src=url})},1200+i*450)});
 document.addEventListener('click',e=>{const scene=e.target.closest('[data-scene]');if(scene){setScene(scene.dataset.scene);return}const addBtn=e.target.closest('[data-add]');if(addBtn){add(addBtn.dataset.add);return}const exp=e.target.closest('[data-experience]');if(exp){setScene(exp.dataset.experience,{scroll:true});return}const q=e.target.closest('[data-qty]');if(q){const id=q.dataset.qty;cart[id]=Math.max(0,(cart[id]||0)+Number(q.dataset.delta));if(!cart[id])delete cart[id];renderCart();return}const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;$$('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===filter));renderProducts();$('#colecao').scrollIntoView({behavior:'smooth'});return}const cat=e.target.closest('[data-category]');if(cat){filter=cat.dataset.category;$$('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===filter));renderProducts();$('#menuButton').setAttribute('aria-expanded','false');$('.main-nav').classList.remove('open')}});
 $('#heroShop').addEventListener('click',()=>add(current));$('#exploreMore').addEventListener('click',()=>$('#colecao').scrollIntoView({behavior:'smooth'}));$('#prevScene').addEventListener('click',()=>changeRelative(-1));$('#nextScene').addEventListener('click',()=>changeRelative(1));$('#cartButton').addEventListener('click',()=>cartOpen(true));$('#closeCart').addEventListener('click',()=>cartOpen(false));$('#scrim').addEventListener('click',()=>cartOpen(false));$('#checkoutButton').addEventListener('click',checkout);$('#productSearch').addEventListener('input',e=>{search=e.target.value;renderProducts()});$('#searchButton').addEventListener('click',()=>{$('#colecao').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('#productSearch').focus({preventScroll:true}),400)});$('#menuButton').addEventListener('click',e=>{const nav=$('.main-nav');const open=!nav.classList.contains('open');nav.classList.toggle('open',open);e.currentTarget.setAttribute('aria-expanded',String(open))});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){cartOpen(false);$('.main-nav').classList.remove('open')}if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&document.activeElement?.tagName!=='INPUT'&&!$('#cartDrawer').classList.contains('open'))changeRelative(e.key==='ArrowRight'?1:-1)});
 let tx=0;const hero=$('#inicio');hero.addEventListener('touchstart',e=>{tx=e.changedTouches[0].clientX},{passive:true});hero.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>85&&!e.target.closest('.scene-rail')&&!e.target.closest('.hero-content'))changeRelative(d<0?1:-1)},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(autoTimer);else resetAuto()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
