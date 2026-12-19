// 3D donanım simülasyonu (tuzaklı iyon + nötr atom). Kuantum hesapları ortak motor src/lib/quantum.ts ile yapılır.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { QState, applyStep, pairsOf } from '../lib/quantum';
import { decode, toSteps } from '../lib/circuit';
import { simText, SINGLE_GATES } from './sim-content.js';
const S2 = Math.SQRT1_2;
const LANG = document.documentElement.lang === 'en' ? 'en' : 'tr', T = simText(LANG);
// Tek ve iki kübitlik kapı türleri (laboratuvardan gelen devreler dahil)
const SQ = new Set([...SINGLE_GATES, 'P']), TQ = new Set(['CX', 'CZ', 'SWAP', 'CP']);
const isGate = (t) => SQ.has(t) || TQ.has(t);

/* =========================================================
   2) PETEK (BAL PETEĞİ) DİZİLİMİ + 20 KÜBİT SENARYOSU
   ========================================================= */
const HEXA=2.2;
function honeycomb(){
  const s3=Math.sqrt(3), centers=[[0,0],[s3,0],[s3/2,1.5],[3*s3/2,1.5],[-s3,0]], pts=[], seen=new Set();
  for(const [cx,cy] of centers) for(let k=0;k<6;k++){ const an=Math.PI/6+k*Math.PI/3, p=[cx+Math.cos(an),cy+Math.sin(an)], key=p.map(v=>Math.round(v*1e3)).join();
    if(!seen.has(key)){ seen.add(key); pts.push(p); } }
  const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length, my=pts.reduce((s,p)=>s+p[1],0)/pts.length;
  const pos=pts.map(p=>[(p[0]-mx)*HEXA,(p[1]-my)*HEXA]);
  // önden arkaya, soldan sağa numarala
  const order=pos.map((p,i)=>i).sort((a,b)=>(pos[b][1]-pos[a][1])||(pos[a][0]-pos[b][0]));
  const P=order.map(i=>pos[i]); const edges=[];
  for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++) if(Math.abs(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])-HEXA)<1e-3) edges.push([i,j]);
  return {pos:P,edges};
}
const HC=honeycomb();
function buildHoneyScenario(){
  const n=HC.pos.length, adj=[...Array(n)].map(()=>[]); HC.edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
  let root=0, best=1e9; HC.pos.forEach((p,i)=>{ const d=Math.hypot(p[0],p[1]+.6); if(d<best){best=d;root=i;} });
  // BFS mesafeleri
  const dist=Array(n).fill(-1); dist[root]=0; const Q=[root]; while(Q.length){ const u=Q.shift(); for(const v of adj[u]) if(dist[v]<0){ dist[v]=dist[u]+1; Q.push(v);} }
  // Paralel CNOT turları: dolanık bir atom, henüz dolanık olmayan komşusunu kontrol eder; her turda bir atom tek bir kapıda
  const ent=new Set([root]), rounds=[];
  while(ent.size<n){ const used=new Set(), pairs=[];
    const cand=[]; for(const u of ent) for(const v of adj[u]) if(!ent.has(v)) cand.push([u,v]);
    cand.sort((A,B)=>dist[A[1]]-dist[B[1]]);
    for(const [u,v] of cand) if(!used.has(u)&&!used.has(v)){ used.add(u); used.add(v); pairs.push([u,v]); }
    pairs.forEach(([,v])=>ent.add(v)); rounds.push(pairs); }
  // Kayıp atom: 2. turdan sonra hâlâ dolanık olmayan en uzak atom
  const entAfter2=new Set([root]); rounds.slice(0,2).forEach(r=>r.forEach(([,v])=>entAfter2.add(v)));
  let loss=-1, ld=-1; for(let i=0;i<n;i++) if(!entAfter2.has(i) && dist[i]>ld){ ld=dist[i]; loss=i; }
  const H=T.honey, steps=[{t:'init',d:H.init},{t:'H',q:[root],d:H.h(root)}];
  rounds.forEach((r,i)=>{
    steps.push({t:'CX',pairs:r,d:H.round(r.length,i,rounds.length,i===rounds.length-1)});
    if(i===1){
      steps.push({t:'LOSS',q:[loss],d:H.loss(loss)});
      steps.push({t:'DETECT',q:[loss],d:H.detect(loss)});
      steps.push({t:'REFILL',q:[loss],d:H.refill(loss)});
    }
  });
  steps.push({t:'M',d:H.m});
  return {name:H.name,rig:'atom',n,steps,loss};
}

/* =========================================================
   3) SENARYOLAR
   ========================================================= */
const ALGOS=T.algos(buildHoneyScenario());
// Laboratuvardan gelen devre: #devre=<kod>
const LAB_CIRCUIT=(()=>{ const raw=new URLSearchParams(location.hash.slice(1)).get('devre'), c=raw&&decode(raw); if(!c) return null;
  return {name:T.customName,rig:'ion',n:c.n,steps:[{t:'init',d:T.customIntro+' '+T.stepInfo({t:'init'}).desc},...toSteps(c),{t:'M'}]}; })();
if(LAB_CIRCUIT) ALGOS.custom=LAB_CIRCUIT;
addEventListener('hashchange',()=>location.reload());
const stepInfo=(st)=>T.stepInfo(st);

/* =========================================================
   4) SAHNE
   ========================================================= */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping; document.getElementById('app').appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x05070d); scene.fog=new THREE.FogExp2(0x05070d,0.014);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,0.1,400);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.08; controls.minDistance=5; controls.maxDistance=70;
const composer=new EffectComposer(renderer); composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.8,0.45,0.2); composer.addPass(bloom); composer.addPass(new OutputPass());
scene.add(new THREE.AmbientLight(0x8899cc,0.55));
const key=new THREE.DirectionalLight(0xffffff,1.6); key.position.set(6,12,10); scene.add(key);
const rim=new THREE.DirectionalLight(0x6c7dff,1.0); rim.position.set(-10,4,-8); scene.add(rim);
const grid=new THREE.GridHelper(90,90,0x1d2a4a,0x111a30); grid.position.y=-7.5; scene.add(grid);
{ const g=new THREE.BufferGeometry(), N=700, a=new Float32Array(N*3);
  for(let i=0;i<N;i++){ a[i*3]=(Math.random()-.5)*130; a[i*3+1]=(Math.random()-.3)*60; a[i*3+2]=(Math.random()-.5)*130; }
  g.setAttribute('position',new THREE.BufferAttribute(a,3)); scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0x33406a,size:.12}))); }

const glowTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.25,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); })();
function makeLabel(text,color='#cfe3ff',h=.42,weight=600,op=.7){
  const c=document.createElement('canvas'), x=c.getContext('2d'), fs=64; x.font=`${weight} ${fs}px Inter,system-ui,sans-serif`;
  const w=Math.ceil(x.measureText(text).width)+24; c.width=w; c.height=fs+24; x.font=`${weight} ${fs}px Inter,system-ui,sans-serif`; x.fillStyle=color; x.textBaseline='middle'; x.fillText(text,12,c.height/2);
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:op})); sp.scale.set(h*w/c.height,h,1); return sp; }
function circleLine(r,color,opacity,plane){ const pts=[]; for(let i=0;i<=72;i++){ const a=i/72*Math.PI*2,u=Math.cos(a)*r,v=Math.sin(a)*r;
  pts.push(plane==='xz'?new THREE.Vector3(u,0,v):plane==='xy'?new THREE.Vector3(u,v,0):new THREE.Vector3(0,u,v)); }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color,transparent:true,opacity})); }
const metal=()=>new THREE.MeshStandardMaterial({color:0x9aa6bd,metalness:.9,roughness:.28});
const dark=()=>new THREE.MeshStandardMaterial({color:0x1b2233,metalness:.6,roughness:.4});
const addMat=(color,op=0)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
const UP=new THREE.Vector3(0,1,0);

// Kamera / objektif (iki düzenekte de altta)
const detector=new THREE.Group(); scene.add(detector);
{ const lens=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.1,.35,48),new THREE.MeshStandardMaterial({color:0x5fb8ff,metalness:.2,roughness:.05,transparent:true,opacity:.55,emissive:0x0a2a4a}));
  lens.position.y=-4.3; detector.add(lens);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,1.6,48),dark()); tube.position.y=-5.3; detector.add(tube);
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.3,2.4),dark()); body.position.y=-6.6; detector.add(body);
  const lbl=makeLabel(T.labels.lens,'#9fd8ff',.38); lbl.position.set(0,-7.6,1.4); detector.add(lbl); }
const LENS=new THREE.Vector3(0,-4.15,0);

function makeBeam(color,r){ const g=new THREE.Group();
  const core=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,1,true),addMat(color)), halo=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,1,true),addMat(color));
  core.scale.set(r,1,r); halo.scale.set(r*3.5,1,r*3.5); g.add(core,halo); g.userData={core,halo}; g.visible=false; return g; }
function placeBeam(b,from,to){ const d=new THREE.Vector3().subVectors(to,from), len=d.length();
  b.position.copy(from).addScaledVector(d,.5); b.quaternion.setFromUnitVectors(UP,d.normalize()); b.userData.core.scale.y=len; b.userData.halo.scale.y=len; }
function setBeam(b,i,color){ b.visible=i>0.01; b.userData.core.material.opacity=.9*i; b.userData.halo.material.opacity=.22*i;
  if(color!==undefined){ b.userData.core.material.color.setHex(color); b.userData.halo.material.color.setHex(color); } }

/* ---------- Ortak kübit görseli (iyon ya da atom + Bloch küresi) ---------- */
const C0=new THREE.Color(0x4da3ff), C1=new THREE.Color(0xff8a3d), CW=new THREE.Color(0xd8fbff);
const COL={H:0xb36bff,X:0xb36bff,Y:0xb36bff,Z:0xb36bff,S:0xb36bff,T:0xb36bff,RX:0xb36bff,RY:0xb36bff,RZ:0xb36bff,P:0xb36bff,CX:0x3dff8a,CZ:0x3dff8a,SWAP:0x3dff8a,CP:0x3dff8a,init:0xff4b4b,M:0x35e8ff,DETECT:0x35e8ff,AOD:0xffc23d};
function makeQubit(parent,pos,i,o){
  const root=new THREE.Group(); root.position.copy(pos); parent.add(root);
  const body=new THREE.Group(); root.add(body);
  const core=new THREE.Mesh(new THREE.SphereGeometry(o.core,24,12),new THREE.MeshBasicMaterial({color:C0.clone()}));
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C0.clone(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.9}));
  glow.scale.set(o.glow,o.glow,1); body.add(core,glow);
  const ql=makeLabel(`q${i}`,'#e6ecff',o.lab,700,.75); ql.position.copy(o.labPos); root.add(ql);
  const bl=new THREE.Group(); bl.position.y=o.by; root.add(bl);
  bl.add(new THREE.Mesh(new THREE.SphereGeometry(o.br,24,12),new THREE.MeshBasicMaterial({color:0x7d8fd6,wireframe:true,transparent:true,opacity:.07})));
  bl.add(new THREE.Mesh(new THREE.SphereGeometry(o.br*.99,24,12),new THREE.MeshBasicMaterial({color:0x2a3a7a,transparent:true,opacity:.10,depthWrite:false})));
  bl.add(circleLine(o.br,0x8aa0ff,.45,'xz')); bl.add(circleLine(o.br,0x8aa0ff,.16,'xy'));
  if(o.full){ bl.add(circleLine(o.br,0x8aa0ff,.16,'yz'));
    const l0=makeLabel('|0⟩','#8fc4ff',.34); l0.position.y=o.br+.35; bl.add(l0);
    const l1=makeLabel('|1⟩','#ffb07a',.34); l1.position.y=-o.br-.35; bl.add(l1);
    const lx=makeLabel('|+⟩','#9aa6c8',.26); lx.position.set(o.br+.32,0,0); bl.add(lx); }
  const pivot=new THREE.Group(); bl.add(pivot);
  const sw=o.br*.04;
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(sw,sw,1,8).translate(0,.5,0),new THREE.MeshBasicMaterial({color:0xffffff}));
  const cone=new THREE.Mesh(new THREE.ConeGeometry(o.br*.1,o.br*.22,12),new THREE.MeshBasicMaterial({color:0xffffff}));
  const tip=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
  tip.scale.set(o.br*.5,o.br*.5,1); pivot.add(shaft,cone,tip);
  const center=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff4fd8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
  bl.add(center);
  const stem=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,o.core+.1,0),new THREE.Vector3(0,o.by-o.br-.05,0)]),new THREE.LineDashedMaterial({color:0x5a6a9a,dashSize:.12,gapSize:.1,transparent:true,opacity:.45}));
  stem.computeLineDistances(); root.add(stem);
  return {root,body,core,glow,pivot,shaft,cone,tip,center,bl,stem,ql,br:o.br,glowBase:o.glow,home:pos.clone(),present:true};
}
function setArrow(o,b,col){ const len=Math.min(1,Math.hypot(b.x,b.y,b.z));
  if(len>1e-4){ const v=new THREE.Vector3(b.x,b.z,-b.y).normalize(); o.pivot.quaternion.setFromUnitVectors(UP,v); }
  const L=len*o.br; o.shaft.scale.y=Math.max(L-o.br*.2,.001); o.shaft.visible=L>o.br*.05; o.cone.position.y=Math.max(L-o.br*.11,0); o.cone.visible=L>o.br*.28; o.tip.position.y=L; o.tip.visible=L>o.br*.05;
  const ac=col.clone().lerp(new THREE.Color(0xffffff),.35); o.shaft.material.color.copy(ac); o.cone.material.color.copy(ac); o.tip.material.color.copy(ac);
  o.center.material.opacity=Math.max(0,1-len)*(.75+.25*Math.sin(S.time*4)); o.center.scale.setScalar(o.br*(.55+.6*(1-len)));
}

/* ---------- Fotonlar ---------- */
const photons=[];
for(let i=0;i<220;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9ff6ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
  s.scale.set(.26,.26,1); s.visible=false; scene.add(s); photons.push({s,alive:false,p:0,from:new THREE.Vector3(),to:new THREE.Vector3(),dur:.6}); }
function spawnPhoton(from){ const ph=photons.find(p=>!p.alive); if(!ph) return; ph.alive=true; ph.p=0; ph.from.copy(from); ph.s.visible=true;
  if(Math.random()<.7){ ph.to.set(LENS.x+(Math.random()-.5)*1.6,LENS.y,LENS.z+(Math.random()-.5)*1.6); ph.dur=.45+Math.random()*.2; }
  else { ph.to.copy(from).add(new THREE.Vector3(Math.random()-.5,Math.random()-.2,Math.random()-.5).normalize().multiplyScalar(6)); ph.dur=.7; } }

/* =========================================================
   5) DÜZENEKLER: iyon zinciri ve nötr atom peteği
   ========================================================= */
let rig=null; const R={type:'ion',qs:[],links:[],springs:[],heads:{},beams:[],L:0};
function disposeRig(){ if(!rig) return; scene.remove(rig);
  rig.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m.map&&m.map!==glowTex) m.map.dispose(); m.dispose(); }); } }); }
function makeHead(name,y){ const g=new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.0,.7,1.4),metal()));
  const noz=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,.5,16),dark()); noz.rotation.x=Math.PI/2; noz.position.z=-.9; g.add(noz);
  const em=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshBasicMaterial({color:0x222222})); em.position.z=-1.17; g.add(em);
  const lbl=makeLabel(name,'#8f9bbd',.32); lbl.position.set(0,.9,0); g.add(lbl); g.userData={em,x:0}; return g; }

const SP=3.0;
function buildIonRig(n){
  R.type='ion'; R.qs=[]; R.links=[]; R.springs=[]; R.beams=[];
  const L=R.L=(n-1)*SP, rodLen=L+9;
  for(const sy of [-1,1]) for(const sz of [-1,1]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,rodLen,20),metal()); r.rotation.z=Math.PI/2; r.position.set(0,sy*1.2,sz*1.2); rig.add(r); }
  for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.CylinderGeometry(.1,.35,1.4,20),metal()); e.rotation.z=s*Math.PI/2; e.position.x=s*(L/2+3.0); rig.add(e); }
  const tl=makeLabel(T.labels.trap,'#7f8db0',.34); tl.position.set(-(L/2+2.2),-1.9,1.6); rig.add(tl);
  for(let i=0;i<n;i++) R.qs.push(makeQubit(rig,new THREE.Vector3(-L/2+i*SP,0,0),i,{core:.22,glow:1.5,by:3.4,br:1.1,lab:.5,labPos:new THREE.Vector3(0,-2.3,0),full:true}));
  for(let a=0;a<n;a++) for(let b=a+1;b<n;b++){ const xa=-L/2+a*SP, xb=-L/2+b*SP, top=3.4+1.1+.25;
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(xa,top,0),new THREE.Vector3((xa+xb)/2,top+.9+.45*(b-a),0),new THREE.Vector3(xb,top,0));
    const m=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.04,8,false),addMat(0xff4fd8)); rig.add(m); R.links.push({a,b,m,v:0}); }
  for(let i=0;i<n-1;i++){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(40*3),3));
    const ln=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x3dff8a,transparent:true,opacity:0,blending:THREE.AdditiveBlending})); rig.add(ln); R.springs.push(ln); }
  const rail=new THREE.Mesh(new THREE.BoxGeometry(L+10,.18,.5),dark()); rail.position.set(0,-1.9,7.2); rig.add(rail);
  const rl=makeLabel(T.labels.rail,'#7f8db0',.34); rl.position.set(0,-2.6,7.6); rig.add(rl);
  R.heads.A=makeHead(T.labels.laserA); R.heads.B=makeHead(T.labels.laserB);
  for(const k of ['A','B']){ R.heads[k].position.set(0,-1.4,7.2); rig.add(R.heads[k]); }
  R.hb={A:makeBeam(0xb36bff,.05),B:makeBeam(0xb36bff,.05)}; rig.add(R.hb.A,R.hb.B);
  const gsrc=new THREE.Group(); gsrc.add(new THREE.Mesh(new THREE.BoxGeometry(1.6,1,1),metal()));
  const gl=makeLabel(T.labels.pump,'#7f8db0',.32); gl.position.set(0,.9,0); gsrc.add(gl); gsrc.position.set(-(L/2+5.5),0,0); rig.add(gsrc);
  R.gbeam=makeBeam(0xff4b4b,.12); rig.add(R.gbeam); placeBeam(R.gbeam,new THREE.Vector3(-(L/2+4.7),0,0),new THREE.Vector3(L/2+6,0,0));
  parkHeads();
}
function parkHeads(){ if(R.type!=='ion') return; R.heads.A.userData.x=-(R.L/2+3); R.heads.B.userData.x=R.L/2+3; }

function buildAtomRig(n){
  R.type='atom'; R.qs=[]; R.links=[]; R.beams=[]; R.spares=[]; R.rings=[]; R.ryd=[];
  const xs=HC.pos.map(p=>p[0]), zs=HC.pos.map(p=>p[1]), minX=Math.min(...xs), maxX=Math.max(...xs), minZ=Math.min(...zs), maxZ=Math.max(...zs);
  // vakum hücresi
  const cell=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(maxX-minX+14,7,maxZ-minZ+6)),new THREE.LineBasicMaterial({color:0x2c3c6a,transparent:true,opacity:.5}));
  cell.position.set(2.5,.3,0); rig.add(cell);
  const cl=makeLabel(T.labels.cell,'#7f8db0',.34); cl.position.set(minX-1,3.9,maxZ+3); rig.add(cl);
  const tw=(p)=>{ const b=makeBeam(0xff5a5a,.035); placeBeam(b,LENS.clone().add(new THREE.Vector3(0,.15,0)),p); b.visible=true; b.userData.core.material.opacity=.16; b.userData.halo.material.opacity=.04; rig.add(b); return b; };
  HC.pos.forEach(([x,z],i)=>{ const p=new THREE.Vector3(x,0,z);
    const q=makeQubit(rig,p,i,{core:.17,glow:1.1,by:1.55,br:.55,lab:.28,labPos:new THREE.Vector3(0,-.55,0),full:false}); q.tw=tw(p); R.qs.push(q);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,8,40),addMat(0xff3b3b)); ring.rotation.x=Math.PI/2; ring.position.copy(p); rig.add(ring); R.rings.push(ring);
    const ry=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),addMat(0x3dff8a)); ry.position.copy(p); ry.visible=false; rig.add(ry); R.ryd.push(ry); });
  // petek bağları
  HC.edges.forEach(([a,b])=>{ const pa=R.qs[a].home, pb=R.qs[b].home;
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1,6),new THREE.MeshBasicMaterial({color:0x3a4a7a,transparent:true,opacity:.35}));
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,8),addMat(0xff4fd8));
    for(const o of [base,m]){ placeBeamLike(o,pa,pb); rig.add(o); }
    R.links.push({a,b,m,v:0}); });
  // yedek atom deposu
  const rx0=maxX+4.2; R.resX=rx0+1.3;
  const box=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.2,.05,6.4)),new THREE.LineBasicMaterial({color:0xffc23d,transparent:true,opacity:.35}));
  box.position.set(rx0+1.3,-.2,0); rig.add(box);
  const rlab=makeLabel(T.labels.reservoir,'#ffd27a',.4); rlab.position.set(rx0+1.3,1.0,3.6); rig.add(rlab);
  for(let c=0;c<3;c++) for(let r=0;r<4;r++){ const p=new THREE.Vector3(rx0+c*1.3,0,-2.4+r*1.6);
    const g=new THREE.Group(); g.position.copy(p);
    const core=new THREE.Mesh(new THREE.SphereGeometry(.15,16,8),new THREE.MeshBasicMaterial({color:0x9fc7ff}));
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x7fb0ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.7})); glow.scale.set(.9,.9,1);
    g.add(core,glow); rig.add(g); const t=tw(p); R.spares.push({g,home:p.clone(),used:false,tw:t}); }
  // hareketli cımbız (AOD)
  R.aod=new THREE.Group(); const ab=new THREE.Mesh(new THREE.BoxGeometry(1.2,.6,1.2),metal()); R.aod.add(ab);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.2,.14,.5,16),dark()); an.position.y=-.5; R.aod.add(an);
  const al=makeLabel(T.labels.aod,'#ffd27a',.34); al.position.y=.9; R.aod.add(al);
  R.aodPark=new THREE.Vector3(R.resX,7,-4.5); R.aod.position.copy(R.aodPark); rig.add(R.aod);
  R.aodBeam=makeBeam(COL.AOD,.06); rig.add(R.aodBeam);
  // adresleme ışın havuzu (yukarıdan)
  for(let i=0;i<24;i++){ const b=makeBeam(0xb36bff,.045); rig.add(b); R.beams.push(b); }
  // global ışık tabakası
  R.sheet=new THREE.Mesh(new THREE.PlaneGeometry(maxX-minX+4,maxZ-minZ+4),addMat(0xff4b4b)); R.sheet.rotation.x=-Math.PI/2; R.sheet.position.y=.01; rig.add(R.sheet);
  // kozmik parçacık
  R.cosmic=makeBeam(0xe0b0ff,.05); rig.add(R.cosmic);
  R.flash=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0})); rig.add(R.flash);
}
function placeBeamLike(o,a,b){ const d=new THREE.Vector3().subVectors(b,a), len=d.length(); o.position.copy(a).addScaledVector(d,.5); o.quaternion.setFromUnitVectors(UP,d.normalize()); o.scale.y=len; }

/* =========================================================
   6) OYNATMA MOTORU
   ========================================================= */
const S={key:LAB_CIRCUIT?'custom':'bell',n:2,steps:[],si:0,phase:'idle',pt:0,base:null,disp:null,playing:false,outcome:null,collapsed:false,counts:{},speed:1,time:0,moveFrom:{},moveTo:{},moveDur:.6,headUse:[],spare:-1};
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function durFire(st){ return ({init:1.4,H:1.9,X:1.6,Y:1.6,Z:1.3,S:1.2,T:1.2,P:1.2,RX:1.6,RY:1.6,RZ:1.3,CX:R.type==='atom'?2.2:3.0,CZ:2.4,CP:2.4,SWAP:4.2,M:2.8,LOSS:3.0,DETECT:1.8,REFILL:6.0}[st.t]||1.6); }

function loadAlgo(key){
  S.key=key; const A=ALGOS[key]; S.n=A.n; S.steps=A.steps; S.counts={};
  disposeRig(); rig=new THREE.Group(); scene.add(rig);
  if(A.rig==='atom'){ buildAtomRig(A.n); controls.target.set(3,0,0); camera.position.set(4,17,23); $('rigSub').textContent=T.ui.rigAtom; }
  else { buildIonRig(A.n); controls.target.set(0,-.4,0); const d=12+A.n*2.2; camera.position.set(d*.22,d*.28,d); $('rigSub').textContent=T.ui.rigIon; }
  fitCamera(); resetRun(); buildProbDom(); renderHist();
}
// Dar (dikey) ekranlarda sahne sığsın diye kamerayı geri çek
function fitCamera(){ const k=Math.max(1, 0.8/camera.aspect); camera.position.sub(controls.target).multiplyScalar(k).add(controls.target); }
function resetRun(){ S.si=0; S.phase='idle'; S.pt=0; S.playing=false; S.outcome=null; S.collapsed=false; S.spare=-1;
  S.base=new QState(S.n); S.disp=S.base.clone(); parkHeads();
  R.qs.forEach(q=>{ q.present=true; q.body.position.set(0,0,0); q.body.visible=true; q.bl.visible=true; });
  if(R.type==='atom'){ R.spares.forEach(s=>{ s.used=false; s.g.visible=true; s.g.position.copy(s.home); }); R.aod.position.copy(R.aodPark); R.rings.forEach(r=>r.material.opacity=0); }
  updateUI(); }

function startStep(){
  const st=S.steps[S.si]; S.collapsed=false; S.outcome=null; S.headUse=[];
  if(R.type==='ion'){
    const park={A:-(R.L/2+3),B:R.L/2+3}, tgt={...park}, ionX=q=>-R.L/2+q*SP;
    if(SQ.has(st.t)){ tgt.A=ionX(st.q[0]); S.headUse.push(['A',st.q[0]]); if(st.q[1]!==undefined){ tgt.B=ionX(st.q[1]); S.headUse.push(['B',st.q[1]]); } }
    if(TQ.has(st.t)){ const [a,b]=pairsOf(st)[0]; tgt.A=ionX(a); tgt.B=ionX(b); S.headUse.push(['A',a],['B',b]); }
    S.moveFrom={A:R.heads.A.userData.x,B:R.heads.B.userData.x}; S.moveTo=tgt;
    S.moveDur=Math.max(.3,Math.max(Math.abs(tgt.A-S.moveFrom.A),Math.abs(tgt.B-S.moveFrom.B))*.13); S.phase='move';
  } else {
    if(st.t==='REFILL') S.spare=R.spares.findIndex(s=>!s.used);
    S.phase='fire';
  }
  S.pt=0; updateUI();
}
function finishStep(){
  const st=S.steps[S.si];
  if(st.t==='M'){ const lbl=S.outcome.toString(2).padStart(S.n,'0'); S.counts[lbl]=(S.counts[lbl]||0)+1; renderHist(); }
  else if(st.t==='LOSS'){ const q=R.qs[st.q[0]]; q.present=false; q.body.visible=false; }
  else if(st.t==='REFILL'){ const q=R.qs[st.q[0]]; q.present=true; q.body.visible=true; q.body.position.set(0,0,0); if(S.spare>=0){ R.spares[S.spare].used=true; R.spares[S.spare].g.visible=false; } }
  else if(!['init','DETECT'].includes(st.t)) applyStep(S.base,st,1);
  S.disp.copyFrom(S.base); S.si++; S.phase=S.playing?'gap':'idle'; S.pt=0;
  if(S.si>=S.steps.length){ S.playing=false; S.phase='idle'; }
  updateUI();
}
function update(dt){
  S.time+=dt; const d=dt*S.speed;
  if(S.phase==='idle'){ if(S.playing){ if(S.si<S.steps.length) startStep(); else S.playing=false; } }
  else if(S.phase==='move'){ S.pt+=d/S.moveDur; const e=ease(Math.min(S.pt,1));
    for(const k of ['A','B']) R.heads[k].userData.x=S.moveFrom[k]+(S.moveTo[k]-S.moveFrom[k])*e;
    if(S.pt>=1){ S.phase='fire'; S.pt=0; } }
  else if(S.phase==='fire'){ const st=S.steps[S.si]; S.pt+=d/durFire(st); const p=Math.min(S.pt,1);
    if(st.t==='M'){ if(!S.collapsed && p>=.32){ S.outcome=S.base.sample(); S.base.collapseTo(S.outcome); S.collapsed=true; updateUI(); } S.disp.copyFrom(S.base); }
    else if(isGate(st.t)){ S.disp.copyFrom(S.base); applyStep(S.disp,st,ease(clamp((p-.08)/.84))); }
    else S.disp.copyFrom(S.base);
    if(S.pt>=1){ S.phase='fade'; S.pt=0; } }
  else if(S.phase==='fade'){ S.pt+=d/.35; if(S.pt>=1) finishStep(); }
  else if(S.phase==='gap'){ S.pt+=d/.45; if(S.pt>=1){ S.phase='idle'; S.pt=0; } }
}

/* ---------- Her karede görseller ---------- */
const tA=new THREE.Vector3(), tB=new THREE.Vector3();
function updateVisuals(dt){
  const st=S.steps[S.si], firing=S.phase==='fire'||S.phase==='fade';
  const inten=S.phase==='fire'?Math.min(1,S.pt*8):S.phase==='fade'?1-S.pt:0, flick=.85+.15*Math.sin(S.time*40), p=S.phase==='fire'?Math.min(S.pt,1):(S.phase==='fade'?1:0);
  const measuring=firing&&st&&st.t==='M';
  const busyQ=new Set(); if(firing&&st){ if(SQ.has(st.t)) st.q.forEach(q=>busyQ.add(q)); if(TQ.has(st.t)) pairsOf(st).forEach(([a,b])=>{busyQ.add(a);busyQ.add(b);}); }

  if(R.type==='ion'){
    for(const k of ['A','B']) R.heads[k].position.x=R.heads[k].userData.x;
    const twoQ=firing&&st&&TQ.has(st.t), env=twoQ&&S.phase==='fire'?Math.sin(Math.PI*p):0, osc=Math.sin(S.time*2*Math.PI*2.2)*.32*env;
    R.qs.forEach((o,i)=>{ o.body.position.x=osc; o.body.position.y=Math.sin(S.time*1.3+i)*.02; });
    R.springs.forEach((ln,i)=>{ const pa=R.qs[i].root.position.x+osc, pb=R.qs[i+1].root.position.x+osc, arr=ln.geometry.attributes.position.array;
      for(let j=0;j<40;j++){ const u=j/39; arr[j*3]=pa+(pb-pa)*u; arr[j*3+1]=Math.sin(u*Math.PI*10+S.time*12)*.09*Math.sin(u*Math.PI); arr[j*3+2]=0; }
      ln.geometry.attributes.position.needsUpdate=true; ln.material.opacity=env*.85; });
    for(const k of ['A','B']){ const use=firing&&S.headUse.find(h=>h[0]===k), em=R.heads[k].userData.em.material;
      if(use){ R.heads[k].getWorldPosition(tA); tA.z-=1.17; R.qs[use[1]].body.getWorldPosition(tB); placeBeam(R.hb[k],tA,tB); setBeam(R.hb[k],inten*flick,COL[st.t]); em.color.setHex(COL[st.t]); }
      else { setBeam(R.hb[k],0); em.color.setHex(0x222222); } }
    if(firing&&st&&(st.t==='init'||st.t==='M')) setBeam(R.gbeam,inten*flick*.9,COL[st.t]); else setBeam(R.gbeam,0);
  } else atomVisuals(dt,st,firing,inten,flick,p,busyQ);

  // kübit renkleri + Bloch okları
  R.qs.forEach((o,i)=>{
    const b=S.disp.bloch(i), p1=clamp((1-b.z)/2), col=C0.clone().lerp(C1,p1); let bright=0;
    if(measuring&&S.collapsed){ const one=(S.outcome>>i)&1; bright=one?inten*(.8+.2*Math.sin(S.time*30+i)):0;
      if(one&&S.phase==='fire'&&Math.random()<dt*(R.type==='atom'?14:55)){ o.body.getWorldPosition(tA); spawnPhoton(tA); }
      if(!one) col.multiplyScalar(1-.6*inten); }
    else if(measuring) bright=.25*inten*Math.random();
    if(firing&&st&&st.t==='init') bright=Math.max(bright,.3*inten*(.5+.5*Math.sin(S.time*25+i*2)));
    if(firing&&st&&st.t==='DETECT'&&o.present) bright=Math.max(bright,.7*inten);
    const c=col.clone().lerp(CW,bright*.85); o.core.material.color.copy(c); o.glow.material.color.copy(c);
    const sc=o.glowBase*(1+bright*2+(busyQ.has(i)?inten*.5:0)); o.glow.scale.set(sc,sc,1);
    setArrow(o,b,col);
    o.bl.visible=o.present||(st&&st.t==='LOSS'&&st.q[0]===i&&firing&&p<.4);
    o.ql.material.color.setHex(o.present?0xffffff:0xff6b6b);
  });
  // dolanıklık bağları (bağlı korelasyon)
  R.links.forEach(l=>{ if(!R.qs[l.a].present||!R.qs[l.b].present){ l.v=0; l.m.material.opacity=0; return; }
    const c=S.disp.corr(l.a,l.b), ba=S.disp.bloch(l.a), bb=S.disp.bloch(l.b);
    const v=Math.max(Math.abs(c.zz-ba.z*bb.z),Math.abs(c.xx-ba.x*bb.x),Math.abs(c.yy-ba.y*bb.y));
    l.v+=(v-l.v)*.25; l.m.material.opacity=Math.min(1,l.v)*(.6+.3*Math.sin(S.time*3+l.a)); });
  photons.forEach(ph=>{ if(!ph.alive) return; ph.p+=dt/ph.dur; if(ph.p>=1){ ph.alive=false; ph.s.visible=false; return; }
    ph.s.position.lerpVectors(ph.from,ph.to,ph.p); ph.s.material.opacity=1-ph.p*.6; });
}

function atomVisuals(dt,st,firing,inten,flick,p,busyQ){
  R.qs.forEach((o,i)=>{ if(o.present&&!(st&&st.t==='LOSS'&&st.q[0]===i)) o.body.position.set(0,Math.sin(S.time*1.7+i)*.015,0);
    o.tw.visible=true; o.tw.userData.core.material.opacity=o.present?.16:.05; });
  // adresleme ve Rydberg ışınları (yukarıdan)
  let bi=0; R.ryd.forEach(r=>r.visible=false);
  if(firing&&st&&(busyQ.size)){ const two=TQ.has(st.t);
    for(const q of busyQ){ const b=R.beams[bi++]; if(!b) break; const h=R.qs[q].home; placeBeam(b,new THREE.Vector3(h.x,8.5,h.z),h); setBeam(b,inten*flick*.9,COL[st.t]);
      if(two&&S.phase==='fire'){ const r=R.ryd[q], s=.2+.6*Math.sin(Math.PI*p); r.visible=true; r.scale.setScalar(s); r.material.opacity=.16*Math.sin(Math.PI*p); } } }
  for(;bi<R.beams.length;bi++) setBeam(R.beams[bi],0);
  // global ışık tabakası
  const sheetCol={init:COL.init,M:COL.M,DETECT:COL.DETECT};
  if(firing&&st&&sheetCol[st.t]){ R.sheet.material.color.setHex(sheetCol[st.t]); R.sheet.material.opacity=.13*inten*flick; } else R.sheet.material.opacity=0;
  // boş site halkaları
  R.qs.forEach((o,i)=>{ const ring=R.rings[i]; let op=0;
    if(!o.present) op=.5+.5*Math.sin(S.time*6);
    if(st&&st.t==='LOSS'&&st.q[0]===i&&firing&&p>.45) op=Math.max(op,(.5+.5*Math.sin(S.time*6))*clamp((p-.45)*3));
    if(st&&st.t==='DETECT'&&!o.present&&firing) op=.6+.4*Math.sin(S.time*14);
    if(st&&st.t==='REFILL'&&st.q[0]===i&&firing&&p>.82) op=Math.max(0,1-(p-.82)*6);
    ring.material.opacity=op; ring.scale.setScalar(1+(1-op)*.0+.1*Math.sin(S.time*6)); });
  // kozmik parçacık
  setBeam(R.cosmic,0); R.flash.material.opacity=0;
  if(st&&st.t==='LOSS'&&firing){ const q=R.qs[st.q[0]], h=q.home, dir=new THREE.Vector3(-.55,1,.35).normalize(), start=h.clone().addScaledVector(dir,26);
    if(p<.35){ const u=p/.35, head=start.clone().lerp(h,u), tail=start.clone().lerp(h,Math.max(0,u-.35)); placeBeam(R.cosmic,tail,head); setBeam(R.cosmic,1,0xe0b0ff); }
    if(p>=.3&&p<.6){ const f=1-Math.abs((p-.38)/.22); R.flash.position.copy(h); R.flash.material.opacity=clamp(f); R.flash.scale.setScalar(.8+2.4*clamp(f)); }
    if(p>=.35){ const u=clamp((p-.35)/.55), away=new THREE.Vector3(.6,.9,-.4).multiplyScalar(ease(u)*9);
      q.body.position.copy(away); q.body.visible=u<1; q.core.material.opacity=1; q.glow.material.opacity=.9*(1-u); }
    else { q.body.position.set(0,0,0); q.glow.material.opacity=.9; } }
  else R.qs.forEach(q=>{ if(q.present) q.glow.material.opacity=.9; });
  // yedek atom taşıma
  setBeam(R.aodBeam,0);
  if(st&&st.t==='REFILL'&&firing&&S.spare>=0){
    const sp=R.spares[S.spare], q=R.qs[st.q[0]], target=q.home, src=sp.home, H=7;
    const at=(v)=>new THREE.Vector3(v.x,H,v.z);
    let aod, atom=null, beam=0;
    if(p<.18){ aod=R.aodPark.clone().lerp(at(src),ease(p/.18)); }
    else if(p<.28){ aod=at(src); beam=clamp((p-.18)/.04); atom=src.clone(); atom.y=.6*ease(clamp((p-.22)/.06)); }
    else if(p<.72){ const u=ease((p-.28)/.44); aod=at(src).lerp(at(target),u); atom=src.clone().lerp(target,u); atom.y=.6+1.2*Math.sin(Math.PI*u); beam=1; }
    else if(p<.82){ aod=at(target); atom=target.clone(); atom.y=.6*(1-ease((p-.72)/.1)); beam=1; }
    else { aod=at(target).lerp(R.aodPark,ease((p-.82)/.18)); beam=clamp(1-(p-.82)*10); }
    R.aod.position.copy(aod);
    if(atom){ sp.g.visible=true; sp.g.position.copy(atom); placeBeam(R.aodBeam,aod.clone().add(new THREE.Vector3(0,-.75,0)),atom); setBeam(R.aodBeam,beam*flick,COL.AOD); }
    if(p>=.82){ sp.g.visible=false; q.present=true; q.body.visible=true; q.body.position.set(0,0,0); q.bl.visible=true;
      const pump=clamp(1-Math.abs((p-.9)/.08)); const b=R.beams[0]; placeBeam(b,new THREE.Vector3(target.x,8.5,target.z),target); setBeam(b,pump,COL.init); q.glow.scale.setScalar(q.glowBase*(1+pump*2)); }
  } else if(R.type==='atom' && !(st&&st.t==='REFILL'&&firing)) { if(S.phase!=='fire') R.aod.position.lerp(R.aodPark,.05); }
}

/* =========================================================
   7) ARAYÜZ
   ========================================================= */
function $(id){ return document.getElementById(id); }
const algoSel=$('algo');
for(const [k,a] of Object.entries(ALGOS)){ const o=document.createElement('option'); o.value=k; o.textContent=a.name; algoSel.appendChild(o); }
algoSel.value=S.key; algoSel.onchange=()=>{ loadAlgo(algoSel.value); algoSel.blur(); };
$('play').onclick=$('mPlay').onclick=togglePlay; $('step').onclick=$('mStep').onclick=doStep; $('reset').onclick=$('mReset').onclick=()=>resetRun();
$('speed').oninput=e=>{ S.speed=+e.target.value; $('speedV').textContent=S.speed.toFixed(1)+'×'; };
$('shots').onclick=()=>{ const s=new QState(S.n); S.steps.forEach(st=>{ if(isGate(st.t)) applyStep(s,st,1); });
  for(let i=0;i<100;i++){ const k=s.sample().toString(2).padStart(S.n,'0'); S.counts[k]=(S.counts[k]||0)+1; } renderHist(); };
$('clearShots').onclick=()=>{ S.counts={}; renderHist(); };

// Panel yönetimi
const panels={left:$('left'),right:$('right'),circ:$('circuitPanel')}, tb={left:$('tbLeft'),right:$('tbRight'),circ:$('tbCirc')};
let cinema=false;
function setPanel(k,show){ panels[k].classList.toggle('hidden',!show); tb[k].classList.toggle('on',show); refreshMini(); }
function refreshMini(){ $('mini').classList.toggle('show',panels.left.classList.contains('hidden')||panels.left.classList.contains('min')); }
document.querySelectorAll('.phead').forEach(h=>{ const k=h.dataset.panel;
  h.querySelector('[data-min]').onclick=e=>{ e.stopPropagation(); panels[k].classList.toggle('min'); e.target.textContent=panels[k].classList.contains('min')?'+':'–'; refreshMini(); };
  h.querySelector('[data-close]').onclick=e=>{ e.stopPropagation(); setPanel(k,false); };
  h.onclick=()=>h.querySelector('[data-min]').click(); });
for(const k of ['left','right','circ']) tb[k].onclick=()=>{ if(cinema) toggleCinema(); setPanel(k,panels[k].classList.contains('hidden')); };
let saved=null;
function toggleCinema(){ cinema=!cinema; document.body.classList.toggle('cinema',cinema); $('tbCinema').classList.toggle('on',cinema);
  if(cinema){ saved={}; for(const k in panels){ saved[k]=!panels[k].classList.contains('hidden'); setPanel(k,false); } }
  else for(const k in panels) setPanel(k,saved?saved[k]:true); }
$('tbCinema').onclick=toggleCinema;
if(innerWidth<1300) panels.right.classList.add('min'), panels.right.querySelector('[data-min]').textContent='+';
// Telefonda: sadece kontrol paneli açık, diğerleri araç çubuğundan açılır
if(innerWidth<760){ setPanel('right',false); setPanel('circ',false); panels.left.classList.add('min'); panels.left.querySelector('[data-min]').textContent='+'; refreshMini(); }
addEventListener('keydown',e=>{ if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT') return;
  if(e.code==='Space'){ e.preventDefault(); togglePlay(); } if(e.code==='ArrowRight') doStep();
  if(e.key==='h'||e.key==='H') toggleCinema();
  if(e.key==='1') tb.left.click(); if(e.key==='2') tb.right.click(); if(e.key==='3') tb.circ.click(); });

function togglePlay(){ if(S.playing){ S.playing=false; if(S.phase==='gap') S.phase='idle'; }
  else { if(S.si>=S.steps.length&&S.phase==='idle') resetRun(); S.playing=true; } updateUI(); }
function doStep(){ if(S.phase!=='idle'&&S.phase!=='gap') return; if(S.si>=S.steps.length) resetRun(); S.playing=false; S.phase='idle'; startStep(); }

function updateUI(){
  const done=S.si>=S.steps.length, busy=S.phase!=='idle'&&S.phase!=='gap';
  const lbl=S.playing?T.ui.pause:(done?T.ui.replay:T.ui.play); $('play').textContent=lbl; $('mPlay').textContent=lbl.split(' ')[0];
  const idx=Math.min(S.si,S.steps.length-1), st=S.steps[idx], info=stepInfo(st);
  if(done){ const o=S.outcome!==null?S.outcome.toString(2).padStart(S.n,'0'):'';
    $('stepIdx').textContent=T.ui.done(S.steps.length); $('stepTitle').innerHTML=`${T.ui.result}: <span style="color:var(--cyan)">|${o}⟩</span>`;
    $('stepDesc').innerHTML=info.desc+`<br><br><span style="color:var(--muted)">${T.ui.replayNote}</span>`;
    $('miniCap').innerHTML=`${T.ui.result}: |${o}⟩`; }
  else { $('stepIdx').textContent=`${busy?T.ui.now:T.ui.next} · ${T.ui.step} ${idx+1} / ${S.steps.length}`; $('stepTitle').innerHTML=info.title; $('stepDesc').innerHTML=info.desc;
    $('miniCap').innerHTML=`<span style="color:var(--muted)">${idx+1}/${S.steps.length}</span> · ${info.title}`; }
  drawCircuit(busy?S.si:(done?-1:S.si),busy);
}

function drawCircuit(active,busy){
  const n=S.n;
  if(n>6){ // çok kübitte: adım şeridi
    $('circuit').innerHTML='<div class="chips">'+S.steps.map((st,i)=>{ const inf=stepInfo(st); const cls=i===active?'chip act':(active===-1||i<active?'chip done':'chip');
      const col=st.t==='LOSS'?'#ff6b6b':st.t==='REFILL'?'#ffc23d':st.t==='DETECT'||st.t==='M'?'#35e8ff':TQ.has(st.t)?'#3dff8a':SQ.has(st.t)?'#c49bff':'#ff6b6b';
      return `<span class="${cls}" style="color:${col}">${inf.short}</span>`; }).join('')+'</div>';
    const a=$('circuit').querySelector('.act'); if(a) a.scrollIntoView({block:'nearest',inline:'center'}); return; }
  const cw=54, x0=74, y0=20, dy=34, cols=S.steps.slice(1), W=x0+cols.length*cw+20, H=y0+(n-1)*dy+22;
  let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="font-family:ui-monospace,Menlo,monospace">`;
  if(active>=1){ const cx=x0+(active-1)*cw; s+=`<rect x="${cx+2}" y="2" width="${cw-4}" height="${H-4}" rx="8" fill="rgba(155,123,255,${busy?.22:.1})" stroke="rgba(155,123,255,.7)" stroke-dasharray="${busy?'':'3 3'}"/>`; }
  if(active===0) s+=`<rect x="2" y="2" width="${x0-8}" height="${H-4}" rx="8" fill="rgba(255,75,75,.15)" stroke="rgba(255,75,75,.6)"/>`;
  for(let i=0;i<n;i++){ const y=y0+i*dy; s+=`<text x="8" y="${y+4}" font-size="12" fill="#c9d4f2">q${i} |0⟩</text><line x1="${x0-6}" y1="${y}" x2="${W-10}" y2="${y}" stroke="#4a5a88" stroke-width="1.5"/>`; }
  cols.forEach((st,ci)=>{ const cx=x0+ci*cw+cw/2, op=(active>=0&&ci+1>active)?.55:1;
    const box=(q,lab,col)=>{ const y=y0+q*dy; return `<rect x="${cx-14}" y="${y-13}" width="28" height="26" rx="6" fill="#151d33" stroke="${col}" stroke-width="1.6"/><text x="${cx}" y="${y+5}" font-size="${lab.length>1?10.5:13}" font-weight="700" text-anchor="middle" fill="${col}">${lab}</text>`; };
    s+=`<g opacity="${op}">`;
    if(SQ.has(st.t)) st.q.forEach(q=>s+=box(q,st.t,'#c49bff'));
    else if(st.t==='CX'){ const [c,t]=pairsOf(st)[0], yc=y0+c*dy, yt=y0+t*dy; s+=`<line x1="${cx}" y1="${yc}" x2="${cx}" y2="${yt}" stroke="#3dff8a" stroke-width="2"/><circle cx="${cx}" cy="${yc}" r="5" fill="#3dff8a"/><circle cx="${cx}" cy="${yt}" r="11" fill="#151d33" stroke="#3dff8a" stroke-width="2"/><line x1="${cx-11}" y1="${yt}" x2="${cx+11}" y2="${yt}" stroke="#3dff8a" stroke-width="2"/><line x1="${cx}" y1="${yt-11}" x2="${cx}" y2="${yt+11}" stroke="#3dff8a" stroke-width="2"/>`; }
    else if(st.t==='CZ'||st.t==='CP'){ const [a,b]=pairsOf(st)[0], ya=y0+a*dy, yb=y0+b*dy; s+=`<line x1="${cx}" y1="${ya}" x2="${cx}" y2="${yb}" stroke="#3dff8a" stroke-width="2"/><circle cx="${cx}" cy="${ya}" r="5.5" fill="#3dff8a"/><circle cx="${cx}" cy="${yb}" r="5.5" fill="#3dff8a"/>`; }
    else if(st.t==='SWAP'){ const [a,b]=pairsOf(st)[0], ya=y0+a*dy, yb=y0+b*dy; s+=`<line x1="${cx}" y1="${ya}" x2="${cx}" y2="${yb}" stroke="#3dff8a" stroke-width="2"/>`+[ya,yb].map(y=>`<path d="M${cx-6} ${y-6}L${cx+6} ${y+6}M${cx+6} ${y-6}L${cx-6} ${y+6}" stroke="#3dff8a" stroke-width="2.4"/>`).join(''); }
    else if(st.t==='M') for(let q=0;q<n;q++){ const y=y0+q*dy; s+=`<rect x="${cx-14}" y="${y-13}" width="28" height="26" rx="6" fill="#151d33" stroke="#35e8ff" stroke-width="1.6"/><path d="M${cx-8} ${y+5} A9 9 0 0 1 ${cx+8} ${y+5}" fill="none" stroke="#35e8ff" stroke-width="1.6"/><line x1="${cx}" y1="${y+5}" x2="${cx+6}" y2="${y-6}" stroke="#35e8ff" stroke-width="1.6"/>`; }
    s+='</g>'; });
  $('circuit').innerHTML=s+'</svg>';
}

// Olasılık paneli: ≤4 kübit çubuk, fazlası "en büyük genlikler" listesi
let barFills=[], barPcts=[], listMode=false;
function buildProbDom(){
  const w=$('probWrap'); w.innerHTML=''; barFills=[]; barPcts=[]; listMode=S.n>4;
  $('probTitle').textContent=listMode?T.ui.probTitleList:T.ui.probTitle;
  $('probNote').textContent=listMode?T.ui.probNoteList(S.n):T.ui.probNote;
  if(listMode){ w.className='list'; return; }
  w.className=''; const N=1<<S.n, bars=document.createElement('div'), lab=document.createElement('div'); bars.className='bars'; lab.className='labels'+(S.n>=4?' vert':'');
  for(let i=0;i<N;i++){ const b=document.createElement('div'); b.className='bar'; const pc=document.createElement('div'); pc.className='pct'; const f=document.createElement('div'); f.className='fill';
    b.append(pc,f); bars.appendChild(b); barFills.push(f); barPcts.push(pc); const l=document.createElement('div'); l.textContent=i.toString(2).padStart(S.n,'0'); lab.appendChild(l); }
  w.append(bars,lab);
}
function renderHist(){
  const w=$('histWrap'); w.innerHTML=''; const ent=Object.entries(S.counts), tot=ent.reduce((a,[,v])=>a+v,0), mx=Math.max(1,...ent.map(e=>e[1]));
  if(S.n>4){ w.className='list'; ent.sort((a,b)=>b[1]-a[1]).slice(0,8).forEach(([k,v])=>{ w.insertAdjacentHTML('beforeend',`<div class="li"><span>|${k}⟩</span><div class="lb"><i style="width:${v/mx*100}%;background:#35e8ff"></i></div><span>${v}</span></div>`); }); }
  else { w.className=''; const N=1<<S.n, h=document.createElement('div'), lab=document.createElement('div'); h.className='bars hist'; h.style.height='90px'; lab.className='labels'+(S.n>=4?' vert':'');
    for(let i=0;i<N;i++){ const k=i.toString(2).padStart(S.n,'0'), c=S.counts[k]||0; h.insertAdjacentHTML('beforeend',`<div class="bar"><div class="pct">${c||''}</div><div class="fill" style="height:${c/mx*80}%"></div></div>`); lab.insertAdjacentHTML('beforeend',`<div>${k}</div>`); }
    w.append(h,lab); }
  $('shotInfo').textContent=tot?T.ui.shotsTotal(tot)+ent.sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>`${S.n>6?'|'+k.slice(0,3)+'…⟩':'|'+k+'⟩'} %${(v/tot*100).toFixed(0)}`).join('  '):T.ui.noShots;
}
function fmtAmp(r,i){ const f=x=>{ const a=Math.abs(x); return Math.abs(a-S2)<.003?'1/√2':Math.abs(a-.5)<.003?'½':Math.abs(a-1)<.003?'':a.toFixed(3); };
  if(Math.abs(i)<.003) return {s:r<0?'−':'+',v:f(r)}; if(Math.abs(r)<.003){ const m=f(i); return {s:i<0?'−':'+',v:m===''?'i':m==='1/√2'?'i/√2':m==='½'?'i/2':m+'i'}; }
  return {s:'+',v:`(${r.toFixed(2)}${i<0?'−':'+'}${Math.abs(i).toFixed(2)}i)`}; }
const hueOf=(r,i)=>((200+Math.atan2(i,r)*180/Math.PI)%360+360)%360;
let lastDirac='', lastList='';
function updateStatePanel(){
  const ents=[...S.disp.a.entries()].map(([k,v])=>({k,r:v[0],i:v[1],p:v[0]*v[0]+v[1]*v[1]})).filter(e=>e.p>1e-5).sort((a,b)=>a.k-b.k);
  if(!listMode){ const N=1<<S.n; for(let k=0;k<N;k++){ const v=S.disp.a.get(k)||[0,0], p=v[0]*v[0]+v[1]*v[1], hue=hueOf(v[0],v[1]);
      barFills[k].style.height=(p*100)+'%'; barFills[k].style.background=`hsl(${hue},90%,60%)`; barFills[k].style.boxShadow=p>.01?`0 0 10px hsla(${hue},90%,60%,.6)`:'none'; barPcts[k].textContent=p>.005?Math.round(p*100)+'%':''; } }
  else { const top=[...ents].sort((a,b)=>b.p-a.p).slice(0,8);
    const html=top.map(e=>`<div class="li"><span>|${e.k.toString(2).padStart(S.n,'0')}⟩</span><div class="lb"><i style="width:${e.p*100}%;background:hsl(${hueOf(e.r,e.i)},90%,60%)"></i></div><span>${Math.round(e.p*100)}%</span></div>`).join('')+(ents.length>8?`<div class="note">${T.ui.more(ents.length-8)}</div>`:'');
    if(html!==lastList){ $('probWrap').innerHTML=html; lastList=html; } }
  const shown=ents.slice(0,6); let txt=shown.map((e,j)=>{ const a=fmtAmp(e.r,e.i); return `${j===0?(a.s==='−'?'−':''):` ${a.s} `}${a.v}<span style="color:#9fd8ff">|${e.k.toString(2).padStart(S.n,'0')}⟩</span>`; }).join('');
  if(ents.length>6) txt+=` <span style="color:var(--muted)">${T.ui.moreTerms(ents.length-6)}</span>`;
  if(txt!==lastDirac){ $('dirac').innerHTML=txt; lastDirac=txt; }
}

/* =========================================================
   8) DÖNGÜ
   ========================================================= */
loadAlgo(S.key);
const clock=new THREE.Clock(); let frame=0;
function loop(){ requestAnimationFrame(loop); const dt=Math.min(clock.getDelta(),.05);
  update(dt); updateVisuals(dt); if((frame++&1)===0) updateStatePanel(); controls.update(); composer.render(); }
loop();
addEventListener('resize',()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); composer.setSize(innerWidth,innerHeight); bloom.setSize(innerWidth,innerHeight); });
