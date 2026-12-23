// 試し用の util.js（Mac の本物と同じ関数だけ）
export const pop=(K,o,a,t,d=0.5,s0=1)=>{o.userData.popA=a;const q=K.cl((t-a)/d);o.visible=q>0;o.scale.setScalar(Math.max(0.001,s0*K.ss(q)*(1+0.18*Math.sin(q*Math.PI))));};
export function stage(K,g,O,r,seed,col='#efe3cc'){K.mk(K.cyl(r,r+0.2,0.3,72),K.M(col,{roughness:0.95}),O[0],0.15,O[2],g);K.decor(g,O[0],O[2],r+1.5,r+30,150,seed,{clear:[0.5,2.65],hills:10,clouds:9});}
export const at=O=>(x,y,z)=>[O[0]+x,y,O[2]+z];
export function person(K,par,o={}){const d=K.doll(par,{h:1.0,body:'#7fb3e8',hair:'short',hairC:'#2a2523',...o});K.DYN.push(d);return d;}
export function seq(K,P,C,rows,base={}){const out=[];for(const [id,cams] of rows){const a=K.R(id,0),b=K.RE(id,0);const ws=cams.map(c=>(c[c.length-1]&&c[c.length-1].w)||1);const W=ws.reduce((x,y)=>x+y,0);let acc=0;cams.forEach((c,i)=>{const t0=a+(b-a)*acc/W;acc+=ws[i];const t1=a+(b-a)*acc/W;out.push(cam(K,P,C,c,t0,t1,base));});}return out;}
function cam(K,P,C,c,t0,t1,base){let f,sc,ss,o;
 if(c[0]==='o'){const [,cc,r0,r1,h0,h1,a0,a1,op]=c;o=op||{};f=K.orbit(P(...cc),r0,r1,h0,h1,a0,a1);sc=P(cc[0],0,cc[2]);ss=Math.max(8,Math.max(r0,r1)*1.4);}
 else if(c[0]==='l'){const [,p0,p1,l0,l1,op]=c;o=op||{};f=K.lin(P(...p0),P(...p1),P(...l0),P(...l1));sc=P(l0[0],0,l0[2]);ss=Math.max(8,Math.hypot(p0[0]-l0[0],p0[1]-l0[1],p0[2]-l0[2])*1.2);}
 else{const [,fn,op]=c;o=op||{};f=(k,t)=>{const v=fn(k,t);return{p:P(...v.p),l:P(...v.l)};};sc=P(0,0,0);ss=16;}
 const {w,...rest}={...base,...o};return{t0,t1,sets:C,fov:44,...rest,f,sc:rest.sc?P(...rest.sc):sc,ss:rest.ss||ss};}
export const hideAt=(K,o,a,t,d=0.5)=>{const q=K.cl((t-a)/d);if(q>0){o.scale.multiplyScalar(Math.max(0.001,1-K.ss(q)));if(q>=1)o.visible=false;}};
export function bar(K,par,x,z,w,h,col){const b=K.mk(K.rbox(w,1,w,Math.min(0.12,w*0.15)),K.M(col,{roughness:0.6}),x,0,z,par);K.DYN.push(b);return b;}
export function barSet(b,h,y0=0){h=Math.max(0.02,h);b.scale.y=h;b.position.y=y0+h/2;}
export function roadZ(K,par,z0,z1,x,w=2.4,y=0.31){K.mk(K.rbox(w,0.04,z1-z0,0.02),K.M('#cfc8de',{roughness:0.9}),x,y,(z0+z1)/2,par,false);for(let z=z0+0.6;z<z1-0.5;z+=1.6)K.mk(K.rbox(0.1,0.02,0.8,0.01),K.M('#ffffff'),x,y+0.025,z,par,false);}
export function roadX(K,par,x0,x1,z,w=2.4,y=0.31){K.mk(K.rbox(x1-x0,0.04,w,0.02),K.M('#cfc8de',{roughness:0.9}),(x0+x1)/2,y,z,par,false);for(let x=x0+0.6;x<x1-0.5;x+=1.6)K.mk(K.rbox(0.8,0.02,0.1,0.01),K.M('#ffffff'),x,y+0.025,z,par,false);}
export function roomBox(K,par,x,z,W,D,H,o={}){const {mk,M,rbox}=K;const g=K.grp(par,x,o.y0??0.3,z);mk(rbox(W,0.16,D,0.05),M(o.floor||'#e7c79c',{roughness:0.9}),0,-0.068,0,g);[-1,1].forEach(k=>mk(rbox(0.18,H,D,0.05),M(o.side||o.wall||'#f6efe4',{roughness:0.95}),k*W/2,H/2,0,g));return g;}
export function desk(K,par,x,z,w=1.6,d=0.8,hy=0.75,col='#d8b58c'){const g=K.grp(par,x,0,z);K.mk(K.rbox(w,0.07,d,0.03),K.M(col),0,hy,0,g);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.mk(K.cyl(0.035,0.035,hy-0.03,8),K.M('#b9ab98'),a*(w/2-0.1),(hy-0.03)/2,b*(d/2-0.1),g));return g;}
export function car(K,par,o={}){const {mk,M,rbox,grp,cyl}=K;const g=grp(par);const c=o.col||'#e8603c';mk(rbox(1.7,0.42,0.86,0.14),M(c,{roughness:0.5}),0,0.38,0,g);mk(rbox(1.0,0.42,0.78,0.14),M('#a9d4ee',{roughness:0.15}),-0.12,0.78,0,g,false);mk(rbox(1.04,0.06,0.8,0.03),M('#ffffff'),-0.12,1.0,0,g);[[-0.55,1],[0.55,1],[-0.55,-1],[0.55,-1]].forEach(([x,k])=>{const w=mk(cyl(0.17,0.17,0.12,18),M('#3a3a42'),x,0.17,k*0.42,g);w.rotation.x=Math.PI/2;});K.DYN.push(g);return g;}
