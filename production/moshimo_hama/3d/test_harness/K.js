// 試し用の K（Mac の部品の箱に形を合わせた簡単版）
import * as THREE from 'three';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export function makeK(rows,end){
const DYN=[];const mc={};const K={THREE,DYN,GS:[],SKY:{}};
K.cl=x=>Math.min(1,Math.max(0,x));K.ss=x=>{x=K.cl(x);return x*x*(3-2*x);};K.sst=(a,b,t)=>K.ss((t-a)/(b-a));K.lerp=(a,b,k)=>a+(b-a)*k;
K.rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
K.M=(c,o)=>{const k=c+JSON.stringify(o||0);return mc[k]||(mc[k]=new THREE.MeshStandardMaterial({color:c,roughness:0.8,...(o||{})}));};
K.rbox=(w,h,d,r=0.05)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));K.sph=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b);K.cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n);K.cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14);
K.mk=(g,m,x=0,y=0,z=0,p,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh!==false;o.receiveShadow=true;p.add(o);return o;};
K.grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
K.tree=(p,x,z,s=1,c,r)=>{const g=K.grp(p,x,0,z);K.mk(K.cyl(0.07*s,0.09*s,0.6*s,8),K.M('#a26f45'),0,0.3*s,0,g);K.mk(K.sph(0.42*s),K.M(c==='pink'?'#f4b6cc':c||'#7cc35a'),0,0.9*s,0,g);return g;};
K.house=(p,x,z,ry=0,s=1,rc='#e8743c',wc='#fff6e6')=>{const g=K.grp(p,x,0,z);g.rotation.y=ry;g.scale.setScalar(s);K.mk(K.rbox(1.3,0.9,1.1,0.06),K.M(wc),0,0.45,0,g);const r=K.mk(new THREE.CylinderGeometry(0.001,1.0,0.6,4),K.M(rc),0,1.2,0,g);r.rotation.y=Math.PI/4;K.mk(K.rbox(0.3,0.5,0.05,0.02),K.M('#a26f45'),0,0.27,0.56,g);return g;};
K.bld=(p,x,z,w,d,h,c)=>{const g=K.grp(p,x,0,z);K.mk(K.rbox(w,h,d,0.06),K.M(c),0,h/2,0,g);for(let y=0.45;y<h-0.2;y+=0.55)K.mk(K.rbox(w*0.8,0.22,d+0.03,0.02),K.M('#a9d4ee',{roughness:0.3}),0,y,0,g,false);return g;};
K.decor=(p,cx,cz,r0,r1,n,seed,o={})=>{const r=K.rng(seed);K.mk(K.cyl(r1+20,r1+20,0.1,64),K.M('#a9d38a'),cx,-0.06,cz,p);for(let i=0;i<n;i++){const a=r()*6.28,q=r0+(r1-r0)*Math.sqrt(r());if(Math.sin(a)>0.3)continue;K.tree(p,cx+Math.cos(a)*q,cz+Math.sin(a)*q,0.8+r()*0.8);}clouds(cx,cz,p,r);};
const clouds=(cx,cz,p,r)=>{for(let i=0;i<9;i++){const g=K.grp(p,cx-40+r()*80,14+r()*8,cz-45-r()*15);for(let j=0;j<4;j++)K.mk(K.sph(1.6+r()*1.2),K.M('#ffffff'),j*1.7-2,r()*0.7,0,g,false);}};
K.clouds=(p,cx,cz,seed)=>clouds(cx,cz,p,K.rng(seed));
K.doll=(p,o={})=>{const h=o.h||1,g=K.grp(p),n=K.grp(g);n.scale.setScalar(h);const sk=K.M('#ffd9b8'),bd=K.M(o.body||'#7fb3e8'),lg=K.M(o.legs||'#3d4a66');
 const L=[-0.09,0.09].map(x=>{const q=K.grp(n,x,0.32,0);K.mk(K.cyl(0.06,0.06,0.28,10),lg,0,-0.14,0,q);K.mk(K.rbox(0.12,0.08,0.18,0.03),K.M('#6b4b3a'),0,-0.28,0.03,q);return q;});
 K.mk(K.cyl(0.11,o.shape==='cyl'?0.17:0.23,0.42,18),bd,0,0.5,0,n);const A=[-1,1].map(k=>{const q=K.grp(n,k*0.15,0.66,0);q.rotation.z=k*0.35;K.mk(K.cap(0.045,0.24),bd,0,-0.14,0,q);K.mk(K.sph(0.05),sk,0,-0.3,0,q);return q;});
 const hd=K.grp(n,0,0.86,0);K.mk(K.sph(0.2),sk,0,0,0,hd);const hc=K.M(o.hairC||'#2a2523');const hr=K.mk(K.sph(0.215),hc,0,0.04,-0.03,hd);if(o.hair==='bob')K.mk(K.cyl(0.21,0.22,0.2,18),hc,0,-0.06,-0.06,hd);if(o.hair==='bun')K.mk(K.sph(0.1),hc,0,0.24,-0.06,hd);[-0.07,0.07].forEach(x=>K.mk(K.sph(0.022),K.M('#2a2523'),x,0,0.195,hd,false));
 g.userData={head:hd,armL:A[0],armR:A[1],legL:L[0],legR:L[1],inner:n};return g;};
K.walk=(d,t,s=8,a=0.5)=>{const u=d.userData,q=Math.sin(t*s)*a;u.legL.rotation.x=q;u.legR.rotation.x=-q;u.armL.rotation.x=-q;u.armR.rotation.x=q;};K.idle=(d,t,o=0)=>{const u=d.userData;u.inner.position.y=Math.sin(t*2+o)*0.01;['legL','legR','armL','armR'].forEach(k=>u[k].rotation.x=0);u.armR.rotation.z=0.35;};K.wave=(d,t)=>{d.userData.armR.rotation.z=2.5+Math.sin(t*8)*0.3;};
K.R=(id,o=0)=>rows[id].n0+o;K.RE=(id,o=0)=>rows[id].n1+o;K.Rf=(id,f)=>rows[id].n0+(rows[id].n1-rows[id].n0)*f;K.MK=()=>null;
K.orbit=(c,r0,r1,h0,h1,a0,a1)=>k=>{const q=K.ss(k),r=K.lerp(r0,r1,q),a=K.lerp(a0,a1,q);return{p:[c[0]+Math.sin(a)*r,c[1]+K.lerp(h0,h1,q),c[2]+Math.cos(a)*r],l:c};};
const L3=(a,b,k)=>a.map((v,i)=>K.lerp(v,b[i],k));K.lin=(p0,p1,l0,l1)=>k=>{const q=K.ss(k);return{p:L3(p0,p1,q),l:L3(l0,l1,q)};};
return K;}
