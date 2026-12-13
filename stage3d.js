/** Zarium Parfum — self-contained WebGL 3D ingredients engine.
 * Real 3D mesh rendering with no CDN or external JS library dependencies.
 * Actual product photography remains visible above the scene.
 */
(()=>{
'use strict';
const host=document.getElementById('heroVisual');
const canvas=document.getElementById('zarium3d');
const status=document.getElementById('stage3dStatus');
if(!host||!canvas)return;
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=()=>innerWidth<740;
const $s=(txt)=>{if(status)status.textContent=txt};
let gl,program,locations,geometries,ready=false,sceneIndex=0,lastTime=0,sceneSince=0,frameId=0,shown=true,tilt=0;
let width=0,height=0,colors=['#e4b273','#ffe4ac'];
const MAX_FRUITS=6;
const positions=[[-1.95,1.09,-.62],[1.94,.83,-.48],[-1.85,-.60,-.32],[1.93,-.51,-.32],[-.93,1.81,-1.4],[1.05,1.7,-1.5]];
const data=()=>window.ZARIUM_DATA;
function h2rgb(h){let t=h.replace('#','');if(t.length===3)t=t.split('').map(x=>x+x).join('');const n=parseInt(t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
function rgbBlend(a,b,k){a=h2rgb(a);b=h2rgb(b);return a.map((v,i)=>v*(1-k)+b[i]*k)}
const VS=`attribute vec3 aPos;attribute vec3 aNorm;uniform mat4 uProj;uniform mat4 uView;uniform mat4 uModel;varying vec3 vNormal;varying vec3 vWorld;void main(){vec4 p=uModel*vec4(aPos,1.0);vWorld=p.xyz;vNormal=mat3(uModel)*aNorm;gl_Position=uProj*uView*p;}`;
const FS=`precision mediump float;uniform vec3 uColor;uniform vec3 uLight;uniform float uAlpha;varying vec3 vNormal;varying vec3 vWorld;void main(){vec3 n=normalize(vNormal);float d=max(.0,dot(n,normalize(uLight)));float rim=pow(1.0-max(0.0,dot(n,normalize(vec3(.2,.3,1.0)))),3.0);float shade=.30+d*.66+rim*.30;gl_FragColor=vec4(uColor*shade,uAlpha);}`;
function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function mult(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function identity(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m}
function translation(x,y,z){const m=identity();m[12]=x;m[13]=y;m[14]=z;return m}
function scale(x,y,z){const m=identity();m[0]=x;m[5]=y;m[10]=z;return m}
function rotY(t){const m=identity(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rotZ(t){const m=identity(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m}
function rotX(t){const m=identity(),c=Math.cos(t),s=Math.sin(t);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function proj(fov,aspect,near,far){const f=1/Math.tan(fov*Math.PI/360),o=new Float32Array(16);o[0]=f/aspect;o[5]=f;o[10]=(far+near)/(near-far);o[11]=-1;o[14]=2*far*near/(near-far);return o}
function tr(x,y,z,sx,sy,sz,ry=0,rz=0,rx=0){return mult(translation(x,y,z),mult(rotY(ry),mult(rotZ(rz),mult(rotX(rx),scale(sx,sy,sz)))))}
function geometry(verts,normals){return{vertices:new Float32Array(verts),normals:new Float32Array(normals)}}
function addTri(v,n,a,b,c,na,nb,nc){for(const p of[a,b,c])v.push(...p);for(const p of[na,nb,nc])n.push(...p)}
function sphereMesh(lat=12,lon=18){const v=[],n=[];for(let y=0;y<lat;y++){let a=y*Math.PI/lat,b=(y+1)*Math.PI/lat;for(let x=0;x<lon;x++){let u=x*2*Math.PI/lon,w=(x+1)*2*Math.PI/lon;const p=(t,q)=>[Math.sin(t)*Math.cos(q),Math.cos(t),Math.sin(t)*Math.sin(q)];const p0=p(a,u),p1=p(a,w),p2=p(b,u),p3=p(b,w);addTri(v,n,p0,p2,p1,p0,p2,p1);addTri(v,n,p1,p2,p3,p1,p2,p3)}}return geometry(v,n)}
function cylinderMesh(seg=24){const v=[],n=[];for(let i=0;i<seg;i++){const a=2*Math.PI*i/seg,b=2*Math.PI*(i+1)/seg,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);const p0=[ca,-1,sa],p1=[cb,-1,sb],p2=[ca,1,sa],p3=[cb,1,sb];const na=[ca,0,sa],nb=[cb,0,sb];addTri(v,n,p0,p1,p2,na,nb,na);addTri(v,n,p2,p1,p3,na,nb,nb);addTri(v,n,[0,1,0],p2,p3,[0,1,0],[0,1,0],[0,1,0]);addTri(v,n,[0,-1,0],p1,p0,[0,-1,0],[0,-1,0],[0,-1,0]);}return geometry(v,n)}
function torusMesh(seg=30,ring=8){const v=[],n=[];const p=(a,b)=>{const x=(1+.08*Math.cos(b))*Math.cos(a),y=.08*Math.sin(b),z=(1+.08*Math.cos(b))*Math.sin(a);return{x:[x,y,z],n:[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)]}};for(let i=0;i<seg;i++)for(let j=0;j<ring;j++){const a=i*2*Math.PI/seg,c=(i+1)*2*Math.PI/seg,b=j*2*Math.PI/ring,d=(j+1)*2*Math.PI/ring,q=p(a,b),r=p(c,b),s=p(a,d),t=p(c,d);addTri(v,n,q.x,r.x,s.x,q.n,r.n,s.n);addTri(v,n,s.x,r.x,t.x,s.n,r.n,t.n)}return geometry(v,n)}
function compileGeometry(m){const pos=gl.createBuffer(),norm=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,m.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,norm);gl.bufferData(gl.ARRAY_BUFFER,m.normals,gl.STATIC_DRAW);return{pos,norm,count:m.vertices.length/3}}
let drawCalls=0;
function draw(mesh,mat,color,alpha=1){const g=geometries[mesh];gl.bindBuffer(gl.ARRAY_BUFFER,g.pos);gl.vertexAttribPointer(locations.pos,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(locations.pos);gl.bindBuffer(gl.ARRAY_BUFFER,g.norm);gl.vertexAttribPointer(locations.norm,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(locations.norm);gl.uniformMatrix4fv(locations.model,false,mat);gl.uniform3fv(locations.color,color);gl.uniform1f(locations.alpha,alpha);gl.drawArrays(gl.TRIANGLES,0,g.count);drawCalls++}
function getNoteColors(n){const s=n.toLowerCase();if(/bergamota|lima|limão|maçã-verde|hortelã|artemísia|sálvia/.test(s))return['#7cba37','#f0e778','#467e38'];if(/morango|framboesa|cereja|pimenta/.test(s))return['#da3749','#ffb5ac','#477d47'];if(/mirtilo|groselha|ameixa/.test(s))return['#624270','#be9dca','#497642'];if(/lavanda|orquídea|heliotrópio/.test(s))return['#9b81c7','#e7c8f0','#5e8350'];if(/manga|pêssego|laranja|tangerina|mandarina|abacaxi|maracujá|toranja/.test(s))return['#f5a33a','#ffe18f','#4f953d'];if(/canela|cardamomo|gengibre|açafrão|especiarias/.test(s))return['#9d6336','#d9a965','#52723d'];if(/flor/.test(s))return['#f3ede3','#ffbf74','#508b42'];if(/coco/.test(s))return['#e9ddd0','#a5693d','#43895b'];return['#dda45f','#ffdd9f','#60904f']}
function drawIngredient(note,x,y,z,radius,rotation){const type=note.toLowerCase(),[c1,c2,c3]=getNoteColors(note),primary=h2rgb(c1),pale=h2rgb(c2),leaf=h2rgb(c3);const root=mult(translation(x,y,z),rotY(rotation));const piece=(mesh,cl,xyz,sc=[1,1,1],ry=0,rz=0,rx=0)=>draw(mesh,mult(root,tr(...xyz,...sc,ry,rz,rx)),cl);
 if(/lavanda|orquídea|heliotrópio|flor/.test(type)){
  piece('cylinder',leaf,[0,-.12,0],[radius*.06,radius*.7,radius*.06],0,.25);
  for(let i=0;i<6;i++){let a=i*Math.PI*2/6;piece('sphere',primary,[Math.cos(a)*radius*.33,.15+Math.sin(i*2)*.1,Math.sin(a)*radius*.22],[radius*.33,radius*.55,radius*.21],0,a);}
  piece('sphere',pale,[0,.14,radius*.13],[radius*.19,radius*.23,radius*.19]);
 } else if(/canela|cardamomo|gengibre|açafrão|especiarias/.test(type)){
  for(let i=-1;i<=1;i++){piece('cylinder',i===0?primary:pale,[i*radius*.32,0,0],[radius*.16,radius*.82,radius*.17],0,i*.2);}
 } else if(/pimenta|framboesa|groselha|mirtilo|cereja/.test(type)){
  for(let i=0;i<7;i++){let a=i*2.399;piece('sphere',i%3?pale:primary,[Math.cos(a)*radius*.48,Math.sin(a)*radius*.44,Math.sin(a)*radius*.3],[radius*.36,radius*.34,radius*.36]);}
  piece('sphere',leaf,[0,radius*.6,0],[radius*.22,radius*.15,radius*.22]);
 } else {
  piece('sphere',primary,[0,0,0],[radius*.88,radius*.90,radius*.86]);
  if(/bergamota|lima|limão|laranja|tangerina|mandarina|toranja|maracujá/.test(type)){
   piece('cylinder',pale,[0,0,radius*.79],[radius*.69,radius*.08,radius*.69],0,0,Math.PI/2);
   piece('torus',primary,[0,0,radius*.84],[radius*.66,radius*.67,radius*.67],0,0,Math.PI/2);
  } else {piece('sphere',pale,[radius*.45,-radius*.08,radius*.56],[radius*.35,radius*.39,radius*.22]);}
  piece('sphere',leaf,[radius*.25,radius*.85,0],[radius*.36,radius*.16,radius*.18],0,.4);
 }
}

/* Premium WebGL: real transparent ingredient photography in 3D space. */
const photoVS='attribute vec3 p;attribute vec2 uv;uniform mat4 proj,view,model;uniform vec2 offset;varying vec2 vUv;void main(){vUv=uv*.25+offset;gl_Position=proj*view*model*vec4(p,1.);}';
const photoFS='precision mediump float;uniform sampler2D tex;uniform float opacity;varying vec2 vUv;void main(){vec4 c=texture2D(tex,vUv);if(c.a<.10)discard;gl_FragColor=vec4(c.rgb*1.05,c.a*opacity);}';
let photoProgram=null,photoTexture=null,photoReady=false,photoPosition=null,photoUV=null,photoLoc=null,photoProjection=null,photoView=null;
function loadPhotoNotes(){
 try{
  const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,photoVS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,photoFS));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  photoProgram=p;photoLoc={p:gl.getAttribLocation(p,'p'),uv:gl.getAttribLocation(p,'uv'),proj:gl.getUniformLocation(p,'proj'),view:gl.getUniformLocation(p,'view'),model:gl.getUniformLocation(p,'model'),offset:gl.getUniformLocation(p,'offset'),opacity:gl.getUniformLocation(p,'opacity')};
  photoPosition=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,photoPosition);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,-1,1,0,-1,1,0,1,-1,0,1,1,0]),gl.STATIC_DRAW);
  photoUV=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,photoUV);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
  const css=getComputedStyle(document.documentElement).getPropertyValue('--notes-atlas').trim();
  const url=css.replace(/^url\(["']?|["']?\)$/g,'');
  if(!url.startsWith('data:image/'))throw Error('Ingredient atlas missing');
  const img=new Image();img.onload=()=>{
   if(!gl||!ready)return;
   photoTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,photoTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   photoReady=true;window.ZARIUM_3D_PHOTOGRAPHIC=true;
  };
  img.src=url;
 }catch(e){console.warn('Notes 3D photographic textures:',e);photoReady=false;}
}
function drawPhotoNote(index,x,y,z,r,rotation,opacity=1){
 if(!photoReady)return false;
 gl.useProgram(photoProgram);
 gl.bindBuffer(gl.ARRAY_BUFFER,photoPosition);gl.vertexAttribPointer(photoLoc.p,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(photoLoc.p);
 gl.bindBuffer(gl.ARRAY_BUFFER,photoUV);gl.vertexAttribPointer(photoLoc.uv,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(photoLoc.uv);
 gl.uniformMatrix4fv(photoLoc.proj,false,photoProjection);gl.uniformMatrix4fv(photoLoc.view,false,photoView);
 gl.uniformMatrix4fv(photoLoc.model,false,tr(x,y,z,r,r,r,Math.sin(rotation)*.18,Math.cos(rotation)*.14));
 gl.uniform2f(photoLoc.offset,(index%4)*.25,(3-Math.floor(index/4))*.25);
 gl.uniform1f(photoLoc.opacity,opacity);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,photoTexture);
 gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.useProgram(program);
 return true;
}

function init(){try{
 gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})||canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL indisponível');
 const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);program=p;
 locations={pos:gl.getAttribLocation(p,'aPos'),norm:gl.getAttribLocation(p,'aNorm'),proj:gl.getUniformLocation(p,'uProj'),view:gl.getUniformLocation(p,'uView'),model:gl.getUniformLocation(p,'uModel'),color:gl.getUniformLocation(p,'uColor'),alpha:gl.getUniformLocation(p,'uAlpha'),light:gl.getUniformLocation(p,'uLight')};
 geometries={sphere:compileGeometry(sphereMesh()),cylinder:compileGeometry(cylinderMesh()),torus:compileGeometry(torusMesh())};
 gl.uniform3fv(locations.light,[.3,.85,1.0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);loadPhotoNotes();
 ready=true;window.ZARIUM_3D_ACTIVE=true;sceneSince=performance.now();lastTime=0;host.classList.add('webgl-on');$s('3D carregado');resize();requestAnimationFrame(frame);
 }catch(e){console.warn('Zarium 3D indisponível:',e);ready=false;host.classList.remove('webgl-on');$s('Modo compatível');}}
function resize(){if(!gl)return;const r=host.getBoundingClientRect();const w=Math.max(260,Math.round(r.width)),h=Math.max(250,Math.round(r.height)),ratio=Math.min(mobile()?1.2:1.5,devicePixelRatio||1);const tw=Math.round(w*ratio),th=Math.round(h*ratio);if(tw!==width||th!==height){width=tw;height=th;canvas.width=tw;canvas.height=th;gl.viewport(0,0,tw,th);}}
function frame(now){if(!ready)return;requestAnimationFrame(frame);if(!shown || (lastTime&&now-lastTime<(mobile()?38:24)))return;lastTime=now;
 resize();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const aspect=width/Math.max(1,height);gl.useProgram(program);photoProjection=proj(mobile()?46:40,aspect,.1,40);photoView=mult(translation(tilt*.18,0,-6.65),rotY(tilt*.10));gl.uniformMatrix4fv(locations.proj,false,photoProjection);gl.uniformMatrix4fv(locations.view,false,photoView);
 const t=motion?now*.001:0;const s=data()?.SCENES?.[sceneIndex];if(!s)return;
 const tint=h2rgb(s.hue||'#dfa763'),bright=rgbBlend(s.hue||'#dfa763','#ffeac5',.5);
 // Solid 3D podium and metallic rings beneath the actual product photo.
 draw('cylinder',tr(0,-1.61,-.84,1.28,.10,.78,0,0,0),[.20,.15,.12]);
 draw('cylinder',tr(0,-1.66,-.86,1.35,.06,.83,0,0,0),[.09,.08,.085]);
 draw('torus',tr(0,-1.48,-.82,1.27,.15,.73,0,0,.0),bright);
 // Animated golden ring, orbiting behind the physical image.
 const orbit=mult(translation(0,.0,-1.3),rotY(t*.2));draw('torus',mult(orbit,mult(rotX(.62),scale(1.9,.9,1.28))),rgbBlend(s.hue||'#dbaa67','#ecd4ad',.65),.78);
 const count=Math.min(MAX_FRUITS,Math.max(4,s.notes.length+2));const elapsed=Math.max(0,now-sceneSince);
 for(let i=0;i<count;i++){
  const v=motion?Math.max(0,Math.min(1,(elapsed-i*110)/1150)):1,e=1-Math.pow(1-v,3),dest=positions[i],float=motion?Math.sin(t*(.72+i*.11)+i*2)*.14:0;
  const x=dest[0]*e,y=(.05+(dest[1]-.05)*e)+float,z=dest[2]*e;
  const r=(i>=4?.30:.43)*(.12+.88*e);
  if(!drawPhotoNote((s.noteIds||[])[i%s.notes.length]||0,x,y,z,r*1.25,t*.23+i*.56,Math.min(1,elapsed/500)))drawIngredient(s.notes[i%s.notes.length],x,y,z,r,t*.23+i*.56);
 }
}
window.addEventListener('zarium:replay',()=>{sceneSince=performance.now();});
function scene(e){const idx=Number(e.detail?.index);if(!Number.isInteger(idx))return;sceneIndex=idx;sceneSince=performance.now();}
window.addEventListener('zarium:scene',scene);
window.addEventListener('resize',resize,{passive:true});
document.addEventListener('visibilitychange',()=>{shown=!document.hidden;});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{shown=!!entries[0]?.isIntersecting&&!document.hidden},{rootMargin:'150px'}).observe(host);
host.addEventListener('pointermove',e=>{if(!motion)return;const box=host.getBoundingClientRect();tilt=Math.max(-1,Math.min(1,(e.clientX-box.left-box.width*.5)/(box.width*.5)));},{passive:true});
host.addEventListener('pointerleave',()=>{tilt=0;});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;host.classList.remove('webgl-on');$s('3D temporariamente indisponível')});
canvas.addEventListener('webglcontextrestored',()=>init());
if(data()){sceneIndex=Number(window.ZARIUM_SCENE||0);init();}else{
 let count=0;const timer=setInterval(()=>{if(data()||++count>25){clearInterval(timer);if(data()){sceneIndex=Number(window.ZARIUM_SCENE||0);init();}else $s('Modo compatível');}},120);
}
})();