/** Zarium Parfum 3D Studio — real-time WebGL, Three.js r160. Models are artistic 3D interpretations. */
// Fallback seguro: site permanece utilizável quando um CDN falhar no Safari ou no Chrome.
let THREE=null;
for(const url of [
  'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',
  'https://unpkg.com/three@0.160.1/build/three.module.js'
]){
  try{THREE=await import(url);break}catch(err){console.warn('CDN 3D indisponível',url,err)}
}
if(!THREE){
  const status=document.getElementById('stage3dStatus');
  if(status)status.textContent='Modo compatível';
}else{

const host=document.getElementById('heroArt');
const canvas=document.getElementById('zarium3d');
const status=document.getElementById('stage3dStatus');
if(host && canvas){
const motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=()=>innerWidth<700;
let renderer,scene,camera,root,active,particles,pointLight,ambientLight,glow,ready=false,last=performance.now(),origin=performance.now(),w=0,h=0,tilt=0,rotTarget=0,entry=0,expansion=0,activeIndex=0,vis=true;
const activeNotes=[];
const color=c=>new THREE.Color(c);
const mat=(c,metal=.12,rough=.35)=>new THREE.MeshPhysicalMaterial({color:c,metalness:metal,roughness:rough,clearcoat:.65,clearcoatRoughness:.14});
const gold=mat('#e7b969',.91,.19), bright=mat('#ffdc8a',.92,.15), darkGold=mat('#7d5624',.84,.28), black=mat('#17120f',.25,.25);
const glass=(c)=>new THREE.MeshPhysicalMaterial({color:c,metalness:.27,roughness:.19,transmission:.17,thickness:.75,clearcoat:1,clearcoatRoughness:.09,transparent:true,opacity:.98});
function addMesh(par,geo,m,xyz=[0,0,0],scale=null){const o=new THREE.Mesh(geo,m);o.position.set(...xyz);if(scale)o.scale.set(...scale);par.add(o);return o}
const sph=(par,r,m,p=[0,0,0],scale=[1,1,1],s=20)=>addMesh(par,new THREE.SphereGeometry(r,s,Math.max(10,Math.round(s*.65))),m,p,scale);
function tube(parent,pts,r,m){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return addMesh(parent,new THREE.TubeGeometry(curve,Math.max(12,pts.length*5),r,6,false),m)}
function ring(parent,r,rr,y,m){const mesh=addMesh(parent,new THREE.TorusGeometry(r,rr,10,72),m,[0,y,0]);mesh.rotation.x=Math.PI/2;return mesh}
function capsule(parent,xyz,r,h,mt){const o=addMesh(parent,new THREE.CapsuleGeometry(r,h,6,12),mt,xyz);return o}
function roundBox(parent,w,h,d,m,p=[0,0,0]){const s=new THREE.Shape();const rr=Math.min(w,h)*.17;let x=-w/2,y=-h/2;
 s.moveTo(x+rr,y);s.lineTo(x+w-rr,y);s.quadraticCurveTo(x+w,y,x+w,y+rr);s.lineTo(x+w,y+h-rr);s.quadraticCurveTo(x+w,y+h,x+w-rr,y+h);s.lineTo(x+rr,y+h);s.quadraticCurveTo(x,y+h,x,y+h-rr);s.lineTo(x,y+rr);s.quadraticCurveTo(x,y,x+rr,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-.14,steps:1,bevelEnabled:true,bevelThickness:.07,bevelSize:.08,bevelSegments:3,curveSegments:5});g.center();const o=addMesh(parent,g,m,p);return o;
}
function namePlate(parent,name,brand,ground,light,y,z=0.65,width=1.25){
 const c=document.createElement('canvas');c.width=768;c.height=432;const q=c.getContext('2d');const fill=q.createLinearGradient(0,0,768,432);fill.addColorStop(0,ground);fill.addColorStop(.5,'#211810');fill.addColorStop(1,ground);q.fillStyle=fill;q.fillRect(0,0,768,432);q.strokeStyle=light;q.lineWidth=7;q.strokeRect(17,17,734,398);q.strokeStyle='#c9a16a88';q.lineWidth=2;q.strokeRect(35,35,698,362);q.textAlign='center';q.fillStyle='#f8e4b7';q.font='46px Georgia';q.fillText('Z A R I U M',384,113);q.strokeStyle='#dfae5a';q.beginPath();q.moveTo(210,150);q.lineTo(558,150);q.stroke();
 const txt=name.length>18?name.slice(0,18):name;const size=txt.length>13?61:txt.length>8?71:91;q.font=`${size}px Georgia`;q.fillStyle='#f6dcad';q.fillText(txt,384,248,640);q.font='29px sans-serif';q.fillStyle='#d2bb90';q.fillText(brand.toUpperCase().slice(0,24),384,313,680);q.font='24px sans-serif';q.fillText('EAU DE PARFUM',384,362);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false});const plane=addMesh(parent,new THREE.PlaneGeometry(width,width*.56),m,[0,y,z]);return plane;
}
function addCap(group,clr=gold,type='classic'){
 const c=new THREE.Group();c.position.y=1.46;group.add(c);const neck=addMesh(c,new THREE.CylinderGeometry(.3,.33,.31,36),bright,[0,-.26,0]);ring(c,.315,.033,-.17,gold);
 if(type==='wide'){
 addMesh(c,new THREE.CylinderGeometry(.56,.43,.58,48),clr,[0,.06,0]);ring(c,.49,.025,-.08,bright);ring(c,.51,.025,.29,bright);
 }else if(type==='spire'){
 addMesh(c,new THREE.CylinderGeometry(.27,.41,.59,40),clr,[0,.06,0]);sph(c,.13,bright,[0,.41,0]);
 }else{
 addMesh(c,new THREE.CylinderGeometry(.35,.36,.53,36),clr,[0,.04,0]);ring(c,.355,.028,.23,bright);
 }
 return c;
}
function makeBottle(p,s,index){
 const g=new THREE.Group();const col=color(s.hue), second=color(s.hue2), glassM=glass(col.clone().lerp(new THREE.Color('#ffffff'),.16));
 const id=p.id;const mini=p.category==='miniatura';let z=.64,labelY=-.12,width=1.20;
 const isAfeef=id==='afeef';const isYara=id.includes('yara') && !id.includes('sabah');const isRect=id==='asad-bourbon'||id==='liquid-brun'||id==='regent'||id.startsWith('mini-hawas');
 if(isRect){
 roundBox(g,1.62,2.54,1.07,glassM,[0,-.1,0]);
 const top=roundBox(g,1.69,.12,1.15,gold,[0,1.2,0]);const bottom=roundBox(g,1.65,.16,1.13,darkGold,[0,-1.39,0]);top.material=gold;
 if(id==='regent'){
 for(let i=-4;i<=4;i++){addMesh(g,new THREE.BoxGeometry(.017,2.25,.018),i%2?gold:darkGold,[i*.16,-.12,.572]);}
 }else if(id.startsWith('mini-hawas')){
 addMesh(g,new THREE.TorusGeometry(.44,.027,8,60),bright,[0,.2,.57]);
 }
 addCap(g,id==='regent'?gold:mat(s.hue2,.9,.24),id==='regent'?'spire':'wide');z=.573;
 }else{
 const profile=[new THREE.Vector2(0,-1.38),new THREE.Vector2(.65,-1.38),new THREE.Vector2(.79,-1.23),new THREE.Vector2(.83,-.88),new THREE.Vector2(.86,.48),new THREE.Vector2(.78,.99),new THREE.Vector2(.53,1.21),new THREE.Vector2(.33,1.29),new THREE.Vector2(.30,1.35),new THREE.Vector2(0,1.35)];
 if(isYara){profile.splice(3,3,new THREE.Vector2(.82,-.80),new THREE.Vector2(.82,.95));}
 const body=addMesh(g,new THREE.LatheGeometry(profile,64),glassM);
 if(isAfeef){
 for(let i=0;i<48;i++){
 const a=i*Math.PI*2/48;const x=Math.cos(a)*.851,zv=Math.sin(a)*.851;
 const o=addMesh(g,new THREE.CylinderGeometry(.014,.012,1.92,6),i%3?darkGold:gold,[x,-.28,zv]);o.material.transparent=true;o.material.opacity=.70;
 }
 ring(g,.81,.035,-1.31,gold);ring(g,.83,.025,.71,gold);
 }else{
 ring(g,.79,.035,-1.16,gold);ring(g,.8,.04,1.03,gold);
 }
 addCap(g,isYara?mat(s.hue2,.75,.25):gold,isAfeef?'spire':'wide');z=.83;
 }
 if(isAfeef){
 // Two sculpted peacock wings: golden 3D feathers, jeweled accents, curved central spines.
 for(const sign of [-1,1]){
 const path=[];for(let i=0;i<=16;i++){const t=i/16;path.push([sign*(.32+1.19*Math.sin(t*Math.PI*.84)),1.98-2.42*t,.16+.14*Math.sin(t*4)]);}tube(g,path,.045,gold);
 for(let j=0;j<13;j++){
 const t=j/13;const x=sign*(.39+1.2*Math.sin(t*Math.PI*.86)),y=1.92-2.4*t,z=.19;
 const f=sph(g,.18,j%3===0?bright:gold,[x,y,z],[.45,1.28,.25],12);f.rotation.z=sign*(.17+.72*t);
 const gem=sph(g,.070,j%3===0?mat('#45b7a1',.6,.14):mat('#d6a655',.7,.14),[x-sign*.02,y+.06,z+.069],[.65,1.3,.44],12);
 }
 }
 for(let i=0;i<3;i++)sph(g,.085,bright,[Math.sin(i*2)*.16,2.13+i*.13,.08]);
 }
 namePlate(g,p.name,p.brand,id==='regent'?'#153b29':id==='yara-elixir'?'#662a4a':id==='asad-bourbon'?'#542e20':'#5a3920','#efc98c',-.27,z,width);
 // tiny side metallic embossings and reflective glints
 if(!isRect){for(let side of [-1,1]){const fleck=sph(g,.074,bright,[side*.68,-.70,.36],[.5,2.1,.18]);fleck.rotation.z=side*.28;}}
 if(mini)g.scale.setScalar(.87);
 return g;
}
function leaf(parent,x,y,z,shade='#386a35',size=.16,angle=0){const m=mat(shade,0,.61);const o=sph(parent,size,m,[x,y,z],[.65,1.65,.18],12);o.rotation.z=angle;return o}
function ingredientColors(n){n=n.toLowerCase();if(/bergamota|lima|limão|maçã-verde|hortelã|sálvia|artemísia/.test(n))return ['#86b749','#e7ee81','#416d27'];if(/morango|cereja|pimenta|framboesa/.test(n))return ['#d83942','#e9696e','#426c27'];if(/groselha|mirtilo|ameixa|uva/.test(n))return ['#48294e','#9e658e','#34662e'];if(/lavanda|orquídea|heliotrópio/.test(n))return ['#9267ae','#dcc0de','#426c55'];if(/manga|pêssego|laranja|tangerina|mandarina|toranja|abacaxi|maracujá/.test(n))return ['#f1a73e','#ffe17e','#416d27'];if(/canela|cardamomo|gengibre|açafrão|especiarias/.test(n))return ['#a66c3b','#edc48a','#526c32'];if(/flor/.test(n))return ['#f7e8c5','#ffe9c7','#7c8e48'];if(/coco/.test(n))return ['#eee8d7','#a06d42','#4e854e'];return ['#cca673','#fbe0a1','#64874d']}
function makeIngredient(note,i){
 const g=new THREE.Group(),[ca,cb,green]=ingredientColors(note),low=note.toLowerCase(),fruit=mat(ca,0,.36),cut=mat(cb,0,.58),leaves=mat(green,0,.58);
 const isCitrus=/bergamota|lima|limão|laranja|tangerina|mandarina|toranja/.test(low);
 if(isCitrus){
  sph(g,.40,fruit,[0,0,0],[1,.96,1],24);
  // Open citrus face, segmented juice pulp, raised rind, not a flat image.
  const face=addMesh(g,new THREE.CylinderGeometry(.356,.356,.057,48),cut,[0,0,.26]);face.rotation.x=Math.PI/2;
  const ringOuter=addMesh(g,new THREE.TorusGeometry(.355,.043,8,48),fruit,[0,0,.30]);
  for(let k=0;k<10;k++){const a=k*Math.PI*2/10;const x=Math.cos(a)*.18,y=Math.sin(a)*.18;const dot=sph(g,.08,mat(k%2===0?cb:'#fff5d1',0,.6),[x,y,.312],[.67,1,.13],9);dot.rotation.z=a+.8}
  leaf(g,.16,.42,-.09,green,.12,.5);
 }else if(/morango/.test(low)){
  const o=sph(g,.42,fruit,[0,0,0],[.85,1.10,.83],24);o.rotation.z=.17;
  for(let k=0;k<19;k++){const a=k*2.39, v=(k%7)/7*Math.PI;const x=Math.cos(a)*.32*Math.sin(v),y=Math.cos(v)*.43,z=Math.sin(a)*.33*Math.sin(v);sph(g,.021,cut,[x,y,z],[.75,1.25,.7],8);}
  for(let k=0;k<5;k++){leaf(g,Math.cos(k*1.25)*.1,.43,Math.sin(k*1.25)*.1,green,.10,k*1.25)}
 }else if(/lavanda|orquídea|heliotrópio|flor/.test(low)){
  tube(g,[[0,-.54,0],[.03,-.06,0],[.06,.43,0]],.017,leaves);
  for(let k=0;k<16;k++){let a=k*2.4,y=-.10+k*.043,r=.15*(1-k/23);sph(g,.10,mat(k%3===0?cb:ca,0,.68),[Math.cos(a)*r,y,Math.sin(a)*r],[.73,1.2,.7],10);}
  leaf(g,-.17,-.25,0,green,.18,-.62);
 }else if(/canela|cardamomo|gengibre|açafrão|especiarias/.test(low)){
  for(let k=-1;k<=1;k++){
   const m=k===0?fruit:cut;const o=addMesh(g,new THREE.CylinderGeometry(.11,.14,.71,20),m,[k*.18,k*.04,k*.10]);o.rotation.z=k*.32+.16;
   const hole=addMesh(g,new THREE.TorusGeometry(.073,.025,8,24),mat('#5a381d',0,.7),[k*.18,.39+k*.04,k*.10]);hole.rotation.x=Math.PI/2;hole.rotation.z=k*.32;
  }
 }else if(/pimenta|groselha|mirtilo|framboesa|cereja/.test(low)){
  tube(g,[[0,-.35,0],[0,0,0],[.08,.34,0]],.014,leaves);
  for(let k=0;k<9;k++){const a=k*2.4,y=(k%5-.5)*.12,r=.25;const f=sph(g,.12,fruit,[Math.cos(a)*r,y,Math.sin(a)*r],[1,.92,1],12);sph(g,.02,cut,[Math.cos(a)*r+.02,y+.11,Math.sin(a)*r],null,8);}
  leaf(g,-.18,.32,0,green,.12,-.6);
 }else if(/coco/.test(low)){
   const o=sph(g,.42,mat('#88552d',0,.83),[0,0,0],[1,.9,1],24);
   const white=sph(g,.34,cut,[0,0,.2],[1,.8,.42],20);
   sph(g,.11,mat('#613d24',0,.7),[0,.10,-.34]);
 }else if(/abacaxi/.test(low)){
  const o=sph(g,.36,fruit,[0,-.08,0],[.83,1.36,.83],24);
  for(let k=0;k<8;k++)leaf(g,Math.cos(k)*.1,.52,Math.sin(k)*.1,green,.17,(k-4)*.37);
  for(let k=0;k<15;k++){const a=k*2.399,y=(k%7-.5)*.13,r=.29;const d=sph(g,.025,cut,[Math.cos(a)*r,y-.08,Math.sin(a)*r]);}
 }else{
  const body=sph(g,.41,fruit,[0,0,0],[.95,1.07,.9],24);
  sph(g,.20,cut,[.24,-.02,.23],[.75,1.2,.36],20);leaf(g,.11,.38,0,green,.19,.66);
 }
 g.rotation.set(.15,.2,.1);return g;
}
function addParticles(parent){
 const n=isMobile()?38:90;const v=new Float32Array(n*3);for(let i=0;i<n;i++){const a=i*2.399,r=.35+Math.sqrt(i/n)*4.2;v[i*3]=Math.cos(a)*r;v[i*3+1]=(i*17%53)/12-1.8;v[i*3+2]=Math.sin(a)*2-1;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(v,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#f5d6a2',size:.035,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));parent.add(pts);return pts;
}
function makePlatform(){const g=new THREE.Group();g.position.y=-1.56;
 const stone=mat('#191612',.29,.23),edge=mat('#8c6b43',.83,.22);
 addMesh(g,new THREE.CylinderGeometry(1.53,1.82,.22,72),stone,[0,-.06,0]);ring(g,1.53,.028,.06,edge);
 addMesh(g,new THREE.CylinderGeometry(1.76,1.83,.24,72),mat('#0a0b0d',.46,.32),[0,-.24,0]);ring(g,1.78,.026,-.15,edge);
 const r=ring(g,2.06,.018,-.06,mat('#c99a50',.8,.18));r.scale.z=.74;return g;}
function makeGlowTexture(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,220,160,.65)');gr.addColorStop(.22,'rgba(255,196,103,.22)');gr.addColorStop(1,'rgba(255,160,64,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function configureScene(index,animate=true){
 if(!window.ZARIUM_DATA)return;
 activeIndex=index;const data=window.ZARIUM_DATA, s=data.SCENES[index], p=data.PRODUCTS.find(p=>p.id===s.id);if(!s||!p)return;
 if(root){scene.remove(root);root.traverse(o=>{if(o.isMesh){o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>{m.map?.dispose();m.dispose()});else if(o.material && ![gold,bright,darkGold,black].includes(o.material)){o.material.map?.dispose();o.material.dispose()}}})}
 root=new THREE.Group();scene.add(root);
 root.userData={index};const platform=makePlatform();root.add(platform);
 const bottle=makeBottle(p,s,index);bottle.position.y=.04;root.add(bottle);root.userData.bottle=bottle;
 // Deterministic positions per note and scene.
 const n=isMobile()?Math.min(4,s.notes.length+1):Math.min(6,Math.max(4,s.notes.length*2));const targets=[[-2.13,1.18,1.10],[2.12,1.42,-.35],[-2.37,-.15,.8],[2.2,-.37,.94],[-1.25,2.48,-.4],[1.36,2.54,.4],[.6,-.99,1.7]];
 activeNotes.length=0;
 for(let i=0;i<n;i++){const note=s.notes[i%s.notes.length], obj=makeIngredient(note,i);const a=i*2.399+index*.17;obj.userData={start:performance.now(),i,tx:targets[i][0]+Math.sin(index+i)*.17,ty:targets[i][1]+Math.cos(i+index)*.13,tz:targets[i][2],note};obj.scale.setScalar(.001);obj.position.set(0,.15,.1);root.add(obj);activeNotes.push(obj)}
 const cg=new THREE.Color(s.hue);pointLight.color.copy(cg);pointLight.intensity=75;ambientLight.color.copy(cg).lerp(new THREE.Color('#ffffff'),.6);
 if(particles)particles.material.color.copy(cg).lerp(new THREE.Color('#ffffff'),.42);
 if(glow){glow.material.color.copy(cg);}
 root.rotation.y=.13;entry=performance.now();expansion=0;
 if(status){status.textContent='Cena tridimensional carregada';status.classList.add('active')}
}
function draw(now){if(!ready)return;
 if(!vis){requestAnimationFrame(draw);return;}
 const dt=Math.min(.07,(now-last)/1000);last=now;const t=(now-origin)*.001;
 if(root){const intro=Math.min(1,(now-entry)/1150),e=1-Math.pow(1-intro,3);root.scale.setScalar(.82+.18*e);root.rotation.y+=dt*(rotTarget-root.rotation.y)*2.4;
 const b=root.userData.bottle;if(b){b.position.y=.04+(motionOK?Math.sin(t*1.3)*.052:0);b.rotation.y=(motionOK?Math.sin(t*.48)*.09:0)+tilt*.32;}
 for(const o of activeNotes){const i=o.userData.i,p=o.userData;const d=motionOK?Math.min(1,(now-entry-i*105)/1250):1;const v=1-Math.pow(1-Math.max(0,d),3);
 o.position.set(THREE.MathUtils.lerp(0,p.tx,v)+(motionOK?Math.sin(t*(.43+i*.09)+i)*.12:0),THREE.MathUtils.lerp(.12,p.ty,v)+(motionOK?Math.cos(t*(.7+i*.07)+i*2)*.10:0),THREE.MathUtils.lerp(0,p.tz,v));o.scale.setScalar(.001+v*(i>4?.58:.72));o.rotation.y+=(motionOK?dt*.17:0);o.rotation.z+=(motionOK?dt*.12*(i%2?1:-1):0);
 }
 if(particles && motionOK)particles.rotation.y=t*.024;
 }
 camera.position.x+=(tilt*.52-camera.position.x)*dt*1.6;camera.lookAt(0,.3,0);
 renderer.render(scene,camera);
 requestAnimationFrame(draw);
}
function resize(){if(!renderer)return;const r=host.getBoundingClientRect();w=Math.max(200,Math.floor(r.width));h=Math.max(300,Math.floor(r.height));if(canvas.width===0)return;camera.aspect=w/h;camera.fov=isMobile()?43:36;camera.position.z=isMobile()?10.5:10.2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,isMobile()?1.0:1.35));}
try{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})||canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL indisponível');
 renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'default'});
 renderer.setClearColor(0x000000,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(36,1,.15,95);camera.position.set(0,.5,10.2);scene.add(new THREE.AmbientLight(0xffffff,.5));ambientLight=new THREE.HemisphereLight('#fff1d5','#2a1714',2.0);scene.add(ambientLight);
 const main=new THREE.DirectionalLight('#fff6da',4.4);main.position.set(-4,7,8);scene.add(main);const rim=new THREE.DirectionalLight('#fff9db',3);rim.position.set(4,2,-5);scene.add(rim);pointLight=new THREE.PointLight('#e7ad5c',75,16,1.6);pointLight.position.set(1,1.8,2);scene.add(pointLight);
 particles=addParticles(scene);
 glow=new THREE.Sprite(new THREE.SpriteMaterial({map:makeGlowTexture(),color:'#f3ba67',blending:THREE.AdditiveBlending,transparent:true,opacity:.30,depthWrite:false}));glow.scale.set(6,7,1);glow.position.set(0,.2,-1.45);scene.add(glow);
 window.addEventListener('zarium:scene',e=>configureScene(e.detail.index));
 const start=()=>{
   const data=window.ZARIUM_DATA;if(!data){setTimeout(start,100);return;}
   configureScene(Number(window.ZARIUM_SCENE||0),false);resize();
   renderer.render(scene,camera);host.classList.add('webgl-on');ready=true;requestAnimationFrame(draw);
   window.ZARIUM_3D_READY=true;
 };
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('webgl-on');ready=false;status&&(status.textContent='3D pausado: memória de vídeo insuficiente');});
 const ro=new ResizeObserver(()=>resize());ro.observe(host);
 host.addEventListener('pointermove',e=>{if(!motionOK)return;const r=host.getBoundingClientRect();tilt=THREE.MathUtils.clamp((e.clientX-r.left-r.width/2)/r.width,-.5,.5);});host.addEventListener('pointerleave',()=>tilt=0);
 document.addEventListener('visibilitychange',()=>{vis=!document.hidden;last=performance.now()});
 start();
}catch(err){console.warn('Zarium 3D: fallback 2D ativo',err);status&&(status.textContent='Modo compatível ativo');host.classList.remove('webgl-on')}
}

}
