// もしも「浜松」の新しい3Dの部品。どれも毎コマ t だけから形が決まる（前のコマに頼らない）
// 向き：海は奥（z−）、町は手前（z+）
import {COAST,COAST_S} from './hama_coast.js';
export const SKYD={sky:{top:'#4fa6ee',mid:'#a9dcf8',bot:'#eaf7ff',sun:'#fff6de',sunI:2.6,hemi:1.0,exp:1.04,env:0.45}};
const mix=(a,b,k)=>a+(b-a)*k;

// 海の面。userData.set(t, 高さ, 波の大きさ)
export function sea(K,par,x0,x1,z0,z1,o={}){const {THREE}=K;const nx=o.nx||90,nz=o.nz||50;const g=new THREE.PlaneGeometry(x1-x0,z1-z0,nx,nz);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,c=new Float32Array(p.count*3);const A=new THREE.Color(o.deep||'#1f7fc4'),B=new THREE.Color(o.shallow||'#6fd3dc'),q=new THREE.Color();
 for(let i=0;i<p.count;i++){const v=(p.getZ(i)+(z1-z0)/2)/(z1-z0);q.copy(A).lerp(B,Math.pow(Math.min(1,Math.max(0,o.flip?1-v:v)),2.2));c.set([q.r,q.g,q.b],i*3);}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));
 const m=K.mk(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.22,metalness:0.05,transparent:!!o.alpha,opacity:o.alpha||1}),(x0+x1)/2,0,(z0+z1)/2,par,false);
 m.frustumCulled=false;m.userData.set=(t,y=0,a=0.06)=>{for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,a*(Math.sin(x*0.7+t*1.1)+0.7*Math.sin(z*1.1-t*1.6+x*0.25)+0.4*Math.sin(x*1.9-z*1.3+t*2.1)));}p.needsUpdate=true;g.computeVertexNormals();m.position.y=y;};
 K.DYN.push(m);m.userData.set(0,o.y||0);return m;}

// 波打ちぎわの白い線。edge(x)＝岸の z。userData.set(t)
export function foam(K,par,x0,x1,edge,y,o={}){const {THREE}=K;const n=o.n||140,rows=[];for(let r=0;r<(o.k||3);r++){const g=new THREE.BufferGeometry();const v=new Float32Array((n+1)*6),id=[];for(let i=0;i<n;i++){const a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2);}g.setAttribute('position',new THREE.BufferAttribute(v,3));g.setIndex(id);
  const m=K.mk(g,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.8,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}),0,0,0,par,false);m.frustumCulled=false;K.DYN.push(m);rows.push(m);}
 const set=(t)=>rows.forEach((m,r)=>{const q=((t*0.16+r/rows.length)%1),v=m.geometry.attributes.position;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=edge(x)-mix(o.far||2.6,-0.25,q)+0.16*Math.sin(x*1.3+r*2)+0.1*Math.sin(x*3.1+t*0.7+r);const w=0.05+0.13*q*(0.7+0.3*Math.sin(x*2.3+r));v.setXYZ(i*2,x,y+0.02+0.01*r,z-w);v.setXYZ(i*2+1,x,y+0.02+0.01*r,z+w);}v.needsUpdate=true;m.material.opacity=0.85*Math.sin(Math.PI*Math.min(1,q*1.05))*(0.4+0.6*q);});
 set(0);return{set,rows};}

// 砂丘。y(x,z) で足もとの高さ。z0（海側）→z1（町側）
export function dune(K,par,x0,x1,z0,z1,h,o={}){const {THREE}=K;const X=o.x||0;const f=(x,z)=>{const v=(z-z0)/(z1-z0);if(v<0||v>1)return 0.02;const s=Math.sin(Math.PI*Math.pow(v,0.85));const r=0.72+0.18*Math.sin(x*0.42+0.6)+0.12*Math.sin(x*0.93+z*0.5+1.9);const c=o.path?1-0.55*Math.exp(-Math.pow((x-X)/1.5,2)):1;return 0.04+h*Math.pow(s,1.4)*r*c;};
 const g=new THREE.PlaneGeometry(x1-x0,z1-z0,140,60);g.rotateX(-Math.PI/2);const p=g.attributes.position,cx=(x0+x1)/2,cz=(z0+z1)/2;for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz;p.setY(i,f(x,z)+0.012*Math.sin(z*9+Math.sin(x*1.4)*1.6));}g.computeVertexNormals();
 const m=K.mk(g,K.M('#efd7a4',{roughness:1}),cx,o.y||0,cz,par);const r=K.rng(o.seed||7);for(let i=0;i<(o.grass??70);i++){const x=mix(x0,x1,r()),z=mix(mix(z0,z1,0.55),z1,r());if(o.path&&Math.abs(x-X)<1.3)continue;const q=K.grp(par,x,(o.y||0)+f(x,z),z);for(let k=0;k<5;k++){const b=K.mk(K.cyl(0.004,0.022,0.3+r()*0.2,5),K.M(k%2?'#8fbf62':'#a9c96b'),(r()-0.5)*0.15,0.14,(r()-0.5)*0.15,q,false);b.rotation.set((r()-0.5)*0.8,0,(r()-0.5)*0.8);}}
 m.userData.y=(x,z)=>(o.y||0)+f(x,z);return m;}

// 高さの物差し。u＝1mの大きさ。marks＝目もり（m）
export function ruler(K,par,x,z,max,u,marks,o={}){const g=K.grp(par,x,o.y0??0.3,z);const w=o.w||0.34;K.mk(K.rbox(w,max*u,0.12,0.03),K.M('#ffffff'),0,max*u/2,0,g);for(let i=0;i<max;i++){if(i%2)K.mk(K.rbox(w+0.01,u*0.98,0.125,0.02),K.M('#f07a4a'),0,(i+0.5)*u,0,g,false);}g.userData.m={};marks.forEach(v=>{const q=K.mk(K.rbox(o.len||1.6,0.045,0.07,0.02),new K.THREE.MeshStandardMaterial({color:'#ffd23f',emissive:'#ffb400',emissiveIntensity:0.35}),(o.side||1)*((o.len||1.6)/2),v*u,0.06,g,false);K.DYN.push(q);g.userData.m[v]=q;});g.userData.u=u;return g;}

// 水のかたまり（物差しの横の水そう）。userData.set(高さm, t)
export function tank(K,par,x,z,w,d,u,o={}){const {THREE}=K;const g=K.grp(par,x,o.y0??0.3,z);const H=(o.max||17)*u;const m=new THREE.MeshStandardMaterial({color:'#4fb7e6',transparent:true,opacity:0.72,roughness:0.12});const b=K.mk(new THREE.BoxGeometry(w,1,d),m,0,0,0,g,false);const s=sea(K,g,-w/2,w/2,-d/2,d/2,{nx:26,nz:14,deep:'#3aa3dc',shallow:'#8fe0ee',alpha:0.92});K.DYN.push(b);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>K.mk(K.cyl(0.04,0.04,H+0.3,8),K.M('#ffffff'),a*w/2,(H+0.3)/2,c*d/2,g));
 g.userData.set=(h,t)=>{const y=Math.max(0.02,h*u);b.scale.y=y;b.position.y=y/2;s.userData.set(t,y,0.018);};g.userData.set(0.1,0);return g;}

// 模型の地図。ll(経度,緯度)→[x,z]。中心と大きさは o.c=[lon,lat], o.s＝1度の長さ
export function japanMap(K,par,o={}){const {THREE}=K;const c=o.c||[137.7,34.6],s=o.s||6,kx=Math.cos(34.6*Math.PI/180);const ll=(a,b)=>[(a-c[0])*kx*s,-(b-c[1])*s];const y=o.y??0.3;
 const g=K.grp(par,0,y,0);const box=o.box||[134.9,33.35,139.25,35.75];const inb=([a,b])=>a>=box[0]-1e-6&&a<=box[2]+1e-6&&b>=box[1]-1e-6&&b<=box[3]+1e-6;
 const [bx0,bz0]=ll(box[0],box[3]),[bx1,bz1]=ll(box[2],box[1]);
 const base=K.mk(K.rbox(bx1-bx0+0.5,0.3,bz1-bz0+0.5,0.12),K.M('#f6efe2'),(bx0+bx1)/2,-0.15,(bz0+bz1)/2,g);
 const w=K.mk(new THREE.BoxGeometry(bx1-bx0,0.06,bz1-bz0),K.M('#4aa9dc',{roughness:0.25}),(bx0+bx1)/2,0.03,(bz0+bz1)/2,g,false);
 const clip=P=>{let q=P;const f=(ins,cut)=>{const r=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],A=ins(a),B=ins(b);if(A)r.push(a);if(A!==B)r.push(cut(a,b));}q=r;};const X=v=>(a,b)=>[v,a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])],Y=v=>(a,b)=>[a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]),v];f(a=>a[0]>=box[0],X(box[0]));f(a=>a[0]<=box[2],X(box[2]));f(a=>a[1]>=box[1],Y(box[1]));f(a=>a[1]<=box[3],Y(box[3]));return q;};
 (o.coarse?COAST_S:COAST).map(clip).filter(q=>q.length>4).forEach(P=>{const sh=new THREE.Shape();P.forEach(([a,b],i)=>{const [x,z]=ll(a,b);i?sh.lineTo(x,-z):sh.moveTo(x,-z);});const e=new THREE.ExtrudeGeometry(sh,{depth:o.h||0.22,bevelEnabled:false});e.rotateX(-Math.PI/2);const m=K.mk(e,[K.M(o.land||'#a8d08a',{roughness:0.95}),K.M('#f0d9a6',{roughness:0.95})],0,0.04,0,g);});
 g.userData={ll:(a,b)=>{const [x,z]=ll(a,b);return[x,y+0.04+(o.h||0.22),z];},base,w};return g;}

// 旗。userData.show は pop で。字は画面の2Dの札で出す
export function flag(K,par,pos,h=1.2,col='#ff8a3c',o={}){const {THREE}=K;const g=K.grp(par,...pos);K.mk(K.cyl(0.028,0.028,h,8),K.M('#ffffff'),0,h/2,0,g);K.mk(K.sph(0.05,12,8),K.M('#ffd23f'),0,h,0,g);K.mk(K.cyl(0.1,0.13,0.05,16),K.M('#ffffff'),0,0.02,0,g);
 const pg=new THREE.PlaneGeometry(h*0.55,h*0.32,10,3);const m=K.mk(pg,new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:0.7}),h*0.29,h*0.8,0,g);const b=pg.attributes.position,z=Float32Array.from({length:b.count},(_,i)=>b.getX(i)+h*0.275);g.userData.set=t=>{for(let i=0;i<b.count;i++)b.setZ(i,0.06*z[i]/h*2*Math.sin(z[i]*7-t*4+(o.ph||0)));b.needsUpdate=true;pg.computeVertexNormals();};g.userData.col=m.material;K.DYN.push(g);return g;}

// 海の底の断面（横から）。userData.set(k, t)：k=0→1 で陸側の板がずれ、海の面がゆるく持ち上がる
export function section(K,par,x,y,z,o={}){const {THREE}=K;const g=K.grp(par,x,y,z);const D=o.d||2.4;const ex=(pts,mat)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const e=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:false});return K.mk(e,mat,0,0,-D/2,g);};
 // 海の板（右から左の陸の下へもぐる）
 const top=a=>a<-5?0.35:a>1.4?1.15:mix(0.35,1.15,K.ss((a+5)/6.4));const oc=[];for(let a=-5.6;a<=5.6;a+=0.35)oc.push([a,top(a)]);oc.push([5.6,0],[5.6,-0.05],[-5.6,-0.65]);ex(oc,K.M('#8f7a6a',{roughness:1}));
 // 陸の板（動く）
 const n=60,mk=(k)=>{const p=[];for(let i=0;i<=n;i++){const a=-5.6+(1.35+5.6)*i/n;let b=a<-2.2?3.0:mix(3.0,1.22,K.ss((a+2.2)/3.55));b+=k*0.42*Math.exp(-Math.pow((a-0.2)/1.1,2));p.push([a,b]);}for(let i=n;i>=0;i--){const a=-5.6+(1.35+5.6)*i/n;p.push([a,top(a)+0.04]);}return p;};
 const land=new THREE.Mesh(new THREE.BufferGeometry(),[K.M('#d9b98a',{roughness:1})]);land.material=K.M('#d9b98a',{roughness:1});land.castShadow=land.receiveShadow=true;g.add(land);K.DYN.push(land);
 const wat=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:'#4db3e6',transparent:true,opacity:0.66,roughness:0.15,side:THREE.DoubleSide}));g.add(wat);K.DYN.push(wat);
 const hot=K.mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-4.6,-3.4,-2,-0.8,0.4,1.1].map(a=>new THREE.Vector3(a,top(a)+0.03,D/2+0.02))),60,0.055,8),new THREE.MeshStandardMaterial({color:'#ff9a3c',emissive:'#ff7a1a',emissiveIntensity:1.2}),0,0,0,g,false);K.DYN.push(hot);
 K.mk(K.rbox(3.4,0.06,D,0.02),K.M('#9fce7f'),-3.9,3.02,0,g);[-5,-4.2,-3.3].forEach((a,i)=>{const h=K.house(g,a,-0.4+i*0.4,0.2*i,0.42,['#e8743c','#5a8fc8','#e8a23c'][i]);h.position.y=3.05;});[[-4.7,0.7],[-3.7,-0.7],[-2.8,0.5]].forEach(([a,b],i)=>{K.tree(g,a,b,0.5,null,K.rng(i)).position.y=3.05;});
 const shp=pts=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const e=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:false});e.translate(0,0,-D/2);return e;};
 g.userData.set=(k,t)=>{const p=mk(k);land.geometry.dispose();land.geometry=shp(p);const L=2.62,w=[];for(let i=0;i<=80;i++){const a=-1.55+(5.6+1.55)*i/80;w.push([a,L+0.012*Math.sin(a*3+t*2)+k*0.3*Math.exp(-Math.pow((a-0.2)/1.4,2))]);}const bot=[];for(let i=80;i>=0;i--){const a=-1.55+(5.6+1.55)*i/80;let b=a<1.35?mix(3.0,1.22,K.ss((a+2.2)/3.55))+k*0.42*Math.exp(-Math.pow((a-0.2)/1.1,2)):top(a);bot.push([a,Math.min(b,L-0.005)]);}wat.geometry.dispose();wat.geometry=shp(w.concat(bot));hot.material.emissiveIntensity=0.5+1.6*k;};g.userData.set(0,0);return g;}

// 津波避難タワー。足もとが原点。床の高さ＝H
export function tower(K,par,x,z,H=2.6,o={}){const g=K.grp(par,x,o.y0??0.3,z);const W=2.2,D=1.7,c=K.M('#f2f4f6'),b=K.M('#3f8fc9');[-1,0,1].forEach(i=>[-1,1].forEach(j=>K.mk(K.cyl(0.075,0.09,H,12),c,i*W/2*0.92,H/2,j*D/2*0.88,g)));[0.5,1].forEach(q=>K.mk(K.rbox(W,0.12,D,0.03),q===1?b:c,0,H*q,0,g));
 const rail=(y)=>{[[0,D/2,W,0],[0,-D/2,W,0],[W/2,0,D,1],[-W/2,0,D,1]].forEach(([a,e,l,r])=>[0.2,0.4].forEach(h=>{const m=K.mk(K.cyl(0.018,0.018,l,6),K.M('#ffffff'),a,y+h,e,g,false);r?m.rotation.x=Math.PI/2:m.rotation.z=Math.PI/2;}));for(let i=0;i<=6;i++)[-1,1].forEach(j=>K.mk(K.cyl(0.018,0.018,0.42,6),K.M('#ffffff'),-W/2+W*i/6,y+0.21,j*D/2,g,false));};rail(H+0.06);
 const st=(x0,y0,x1,y1,zz)=>{const n=12;for(let i=0;i<n;i++)K.mk(K.rbox(0.2,0.05,0.55,0.01),K.M('#dfe6ea'),mix(x0,x1,(i+0.5)/n),mix(y0,y1,(i+1)/n),zz,g);const l=Math.hypot(x1-x0,y1-y0);[-1,1].forEach(j=>{const m=K.mk(K.rbox(l,0.06,0.04,0.01),b,(x0+x1)/2,(y0+y1)/2+0.38,zz+j*0.28,g,false);m.rotation.z=Math.atan2(y1-y0,x1-x0);});};
 st(W/2+0.1,0,-W/2+0.1,H/2,D/2+0.33);st(-W/2+0.1,H/2,W/2-0.1,H,D/2+0.33);K.mk(K.rbox(0.6,0.06,0.6,0.01),c,-W/2+0.05-0.25,H/2,D/2+0.3,g);
 {const s=K.grp(g,0,H+0.95,-D/2+0.1);K.mk(K.rbox(0.05,0.9,0.05,0.01),c,-0.5,-0.42,0,s);K.mk(K.rbox(0.05,0.9,0.05,0.01),c,0.5,-0.42,0,s);K.mk(K.rbox(1.3,0.7,0.06,0.03),K.M('#2f9a5a'),0,0.2,0,s);mark(K,s,0,0.2,0.04,0.5);}
 g.userData.top=H+0.06;return g;}
// 逃げる人と高い所の絵（字なしの印）
export function mark(K,par,x,y,z,s=0.6){const g=K.grp(par,x,y,z);g.scale.setScalar(s);const w=K.M('#ffffff');K.mk(K.sph(0.09,12,8),w,-0.12,0.38,0,g,false);const b=(a,c,l,r)=>{const m=K.mk(K.cap(0.045,l),w,a,c,0,g,false);m.rotation.z=r;return m;};b(-0.16,0.16,0.22,-0.25);b(-0.05,-0.08,0.2,0.6);b(-0.28,-0.1,0.2,-0.6);b(-0.02,0.22,0.16,1.1);[0,1,2].forEach(i=>K.mk(K.rbox(0.2,0.09+i*0.16,0.02,0.01),w,0.22+i*0.21,-0.28+(i*0.16)/2,0,g,false));return g;}

// 公園の丘（津波避難マウンド）。userData.y(k)＝坂道 k=0→1 の位置
export function mound(K,par,x,z,H=1.7,o={}){const {THREE}=K;const g=K.grp(par,x,o.y0??0.3,z);const R=3.6,r=1.75;const pr=[[R,0],[R-0.25,0.06],[r+0.25,H-0.1],[r,H],[0,H]].map(([a,b])=>new THREE.Vector2(a,b));K.mk(new THREE.LatheGeometry(pr,64),K.M('#86c463',{roughness:1,side:2}),0,0,0,g);K.mk(K.cyl(r-0.1,r-0.1,0.05,48),K.M('#efe3cc'),0,H+0.01,0,g);
 const P=k=>{const a=mix(0.35,0.35+Math.PI*1.15,k),q=mix(R+0.05,r-0.15,k);return[x+Math.sin(a)*q,(o.y0??0.3)+H*K.cl(k*1.02)+0.04,z+Math.cos(a)*q];};for(let i=0;i<46;i++){const [a,b,c]=P(i/45);const m=K.mk(K.rbox(0.62,0.05,0.42,0.02),K.M('#f4ead6'),a-x,b-(o.y0??0.3)-0.01,c-z,g);const [a2,,c2]=P(Math.min(1,i/45+0.02)),[a1,,c1]=P(Math.max(0,i/45-0.02));m.rotation.y=Math.atan2(a2-a1,c2-c1);}
 for(let i=0;i<20;i++){const a=i/20*6.283;K.mk(K.cyl(0.02,0.02,0.34,6),K.M('#ffffff'),Math.sin(a)*(r-0.05),H+0.17,Math.cos(a)*(r-0.05),g,false);}[0.18,0.32].forEach(h=>{const m=K.mk(new THREE.TorusGeometry(r-0.05,0.014,6,64),K.M('#ffffff'),0,H+h,0,g,false);m.rotation.x=Math.PI/2;});g.userData={P,top:(o.y0??0.3)+H+0.04};return g;}

// 防潮堤（x方向に長い、草の土手と松）。userData.grow(k)
export function levee(K,par,x0,x1,z,H=1.1,o={}){const {THREE}=K;const g=K.grp(par,x0,o.y0??0.3,z);const s=new THREE.Shape();[[-1.5,0],[-0.45,H],[0.45,H],[1.5,0]].forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const e=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});e.rotateY(Math.PI/2);const b=K.grp(g);K.mk(e,K.M('#8ac46a',{roughness:1}),0,0,0,b);const t=K.mk(K.rbox(1,0.04,0.7,0.01),K.M('#efe3cc'),0.5,H+0.01,0,b);K.DYN.push(b);const r=K.rng(5),T=[];for(let i=0;i<(x1-x0)*0.9;i++){const q=pine(K,g,(i+0.5)/((x1-x0)*0.9)*(x1-x0),-2.1-r()*0.8,0.8+r()*0.5);K.DYN.push(q);T.push(q);}g.userData.grow=k=>{b.scale.x=Math.max(0.001,(x1-x0)*k);T.forEach((q,i)=>{const v=K.ss((k*(T.length+4)-i)/4);q.visible=v>0.01;q.scale.setScalar(Math.max(0.001,v*q.userData.s));});};g.userData.grow(1);return g;}
export function pine(K,par,x,z,s=1){const g=K.grp(par,x,0,z);K.mk(K.cyl(0.05,0.08,0.7,8),K.M('#8a5a3a'),0,0.35,0,g);[[0.42,0.75],[0.34,1.02],[0.22,1.25]].forEach(([r,y])=>{const m=K.mk(K.sph(r,14,10),K.M('#4f9a5b'),0,y,0,g);m.scale.y=0.5;});g.scale.setScalar(s);g.userData.s=s;return g;}

// 足もとの点線。pts=[[x,y,z],…]、n個。userData.set(k,t)
export function trail(K,par,pts,n=30,o={}){const {THREE}=K;const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const d=[];for(let i=0;i<n;i++){const p=c.getPointAt((i+0.5)/n);const m=K.mk(K.cyl(o.r||0.09,o.r||0.09,0.03,18),new THREE.MeshStandardMaterial({color:o.col||'#ffb400',emissive:o.col||'#ffb400',emissiveIntensity:0.7}),p.x,p.y+0.04,p.z,par,false);K.DYN.push(m);d.push(m);}return{at:k=>{const p=c.getPointAt(K.cl(k)),q=c.getTangentAt(K.cl(k));return{p:[p.x,p.y,p.z],ry:Math.atan2(q.x,q.z)};},set:(k,t=0)=>d.forEach((m,i)=>{const q=K.cl(k*n-i);m.visible=q>0.02;const s=Math.max(0.001,K.ss(q));m.scale.set(s,1,s);}),d};}

// そら（9歳くらい）とおばあちゃん
export function soraH(K,par){const d=K.doll(par,{h:0.8,body:'#ffd23f',legs:'#3d4a66',shoe:'#6b4b3a',hair:'bob',hairC:'#211d1c',collar:'#ffffff',shape:'cone'});K.DYN.push(d);return d;}
export function granny(K,par){const d=K.doll(par,{h:0.98,body:'#b79ad8',legs:'#6b6f7a',shoe:'#5a4a42',hair:'bun',hairC:'#d9d5cf',collar:'#ffffff',shape:'cone'});K.DYN.push(d);return d;}
// しゃがむ（k=0→1）。手を頭へ
export function crouch(K,d,k){const u=d.userData;u.inner.position.y=-0.17*k;u.legL.rotation.x=-1.25*k;u.legR.rotation.x=-1.25*k;u.head.rotation.x=0.45*k;if(k>0.01){u.armL.rotation.x=-2.75*k;u.armR.rotation.x=-2.75*k;u.armL.rotation.z=0.32*k;u.armR.rotation.z=-0.32*k;}}

// 雲（海の場面用。decor は木が海に入るので使わない）
export function cloudsH(K,par,x,z,seed=1,n=8){const r=K.rng(seed);for(let i=0;i<n;i++){const g=K.grp(par,x-46+92*(i+r()*0.6)/n,13+r()*9,z-r()*14);const k=3+Math.floor(r()*3);for(let j=0;j<k;j++)K.mk(K.sph(1.2+r()*1.3,18,12),K.M('#ffffff',{roughness:1}),j*1.7-k*0.8,r()*0.7,r()*0.6,g,false);g.scale.y=0.7;}}
// 浜辺の坂（海の下へもぐる砂）
export function beach(K,par,x0,x1,z0,z1,y0,y1){const {THREE}=K;const g=new THREE.PlaneGeometry(x1-x0,z1-z0,60,12);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getZ(i)/(z1-z0)+0.5;p.setY(i,mix(y0,y1,v)+0.02*Math.sin(p.getX(i)*0.9+v*3));}g.computeVertexNormals();return K.mk(g,K.M('#f0dcae',{roughness:1}),(x0+x1)/2,0,(z0+z1)/2,par);}
// 川（模型の上の青い帯）。pts=[[x,z],…]
export function ribbon(K,par,pts,w,y,col='#4aa9dc',al){const {THREE}=K;const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],y,p[1])));const n=50,v=[],id=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);v.push(p.x-t.z*w/2,y,p.z+t.x*w/2,p.x+t.z*w/2,y,p.z-t.x*w/2);if(i<n){const a=i*2;id.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();return K.mk(g,new THREE.MeshStandardMaterial({color:col,roughness:0.25,side:THREE.DoubleSide,transparent:!!al,opacity:al||1,depthWrite:!al}),0,0,0,par,false);}
// 国の表の冊子。userData.set(k)＝表紙の開き 0→1
export function book(K,par,x,y,z,s=1){const g=K.grp(par,x,y,z);g.scale.setScalar(s);const W=1.0,D=1.36;K.mk(K.rbox(W,0.07,D,0.02),K.M('#ffffff'),W/2,0.035,0,g);const line=(p,yy)=>{for(let r=0;r<9;r++){K.mk(K.rbox(0.36,0.006,0.05,0.002),K.M(r===4?'#ffb400':'#c9d2da'),0.29,yy,-0.52+r*0.125,p,false);[0,1,2].forEach(c=>K.mk(K.rbox(0.1,0.006,0.05,0.002),K.M(r===4?'#ffb400':c===1?'#8fc4e6':'#dfe5ea'),0.58+c*0.14,yy,-0.52+r*0.125,p,false));}};line(g,0.075);
 const cv=K.grp(g,0,0.08,0);K.mk(K.rbox(W,0.02,D,0.01),K.M('#2f7fc0',{roughness:0.6}),W/2,0,0,cv);K.mk(K.rbox(0.7,0.01,0.2,0.005),K.M('#ffffff'),W/2,0.012,-0.35,cv,false);const st=K.mk(K.cyl(0.17,0.17,0.012,28),K.M('#ffd23f'),W/2,0.014,0.25,cv,false);K.DYN.push(cv);g.userData.set=k=>{cv.rotation.z=Math.PI*0.985*K.ss(k);cv.position.y=mix(0.08,0.012,K.ss(k));};g.userData.set(0);g.userData.stamp=st;return g;}

// 陸の上だけに木と低い山をまく（模型の地図用）
export function scatter(K,par,map,n,seed,o={}){const r=K.rng(seed),B=o.box;const inP=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};let k=0,g=0;while(k<n&&g++<n*30){const x=mix(B[0],B[2],r()),y=mix(B[1],B[3],r());const d=o.pad||0.05;if(![[0,0],[d,0],[-d,0],[0,d],[0,-d]].every(([a,b])=>COAST.some(P=>inP(x+a,y+b,P))))continue;if((o.keep||[]).some(q=>Math.hypot(q[0]-x,q[1]-y)<0.17))continue;const p=map.userData.ll(x,y);if(k%5===0){const m=K.mk(new K.THREE.ConeGeometry(0.34+r()*0.22,0.4+r()*0.35,7),K.M(k%2?'#7fb86a':'#94c67c',{flatShading:true,roughness:1}),p[0],p[1]+0.2,p[2],par);m.rotation.y=r()*3;}else K.tree(par,p[0],p[2],0.3+r()*0.16,null,r).position.y=p[1];k++;}}
