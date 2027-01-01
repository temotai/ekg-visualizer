// ---------- detailed heart: what is drawn. The impulse is still timed on the plain grid in h3core.js ----------
const H3D=(()=>{const{add,dot,len,nrm,crs,ax,as,at,L,loc,cap,ell,smin,PV,AO,mesh}=H3;
// Smooth random field between 0 and 1, and ridges made from it
const TB=new Float32Array(4096);{let s=7;for(let i=0;i<4096;i++){s=s*16807%2147483647;TB[i]=s/2147483647}}
const hv=(x,y,z)=>TB[(x*73+y*337+z*1289)&4095],sm=x=>x*x*(3-2*x),c01=x=>x<0?0:x>1?1:x;
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k),m=(a,b,t)=>a+(b-a)*t;
 return m(m(m(hv(i,j,k),hv(i+1,j,k),u),m(hv(i,j+1,k),hv(i+1,j+1,k),u),v),m(m(hv(i,j,k+1),hv(i+1,j,k+1),u),m(hv(i,j+1,k+1),hv(i+1,j+1,k+1),u),v),w)};
const ridge=(x,y,z)=>{const r=1-Math.abs(2*noise(x,y,z)-1);return r*r};
const chain=(p,c,k=.3)=>{let d=1e9;for(let i=0;i+1<c.length;i++){const a=c[i],b=c[i+1],q=cap(p,a,b,a[3],b[3]);d=i?smin(d,q,k):q}return d};
const at4=(a,r)=>[...a,r];
// Papillary muscles: two in the left ventricle, anterior and posterior in the right, where the moderator band arrives
const paps=k=>({LA:[at4(L(-1.75*k,.5*k,2.5),.55),at4(L(-1.15*k,.3*k,.9),.42),at4(L(-.9*k,.2*k,-.45),.24)],LP:[at4(L(.75*k,-1.65*k,2.3),.55),at4(L(.5*k,-1.15*k,.9),.43),at4(L(.35*k,-.9*k,-.45),.25)],
 RA:[at4(L(4.75,.25,1.9),.42),at4(L(4.2,.15,1),.33),at4(L(3.95,0,-.5),.17)],RP:[at4(L(3.9,-2,.9),.4),at4(L(3.75,-1.45,.1),.3),at4(L(3.6,-1.1,-.9),.16)],RS:[at4(L(2.95,-.5,-1.3),.2),at4(L(3.2,-.55,-1.9),.11)],
 MB:[at4(L(2.9,-.1,.9),.3),at4(L(3.25,-.05,1.6),.19),at4(L(3.75,.1,1.95),.17),at4(L(4.4,.25,1.75),.26)]});
// Middle of the mitral ring as drawn: a little further from the aorta than on the timing grid
const MVD=L(-.45,-.15,-3.7);
const RAA=[[-5.7,3.5,-.5,1.2],[-4.9,3.95,.45,1.0],[-4.1,3.95,1.25,.72],[-3.55,3.75,1.85,.42]],LAA=[[-.7,3.3,-3,.9],[.15,3.45,-1.9,.74],[.3,3.6,-.9,.58],[.05,3.75,.05,.36]];
const ASC=[[AO[0],AO[1],AO[2]],[-3.35,4.2,-.95],[-3.85,6,-1]];
const build=(S,lw,cut)=>{const k=1-lw*.33,P=paps(k),pl=[P.LA,P.LP],pr=[P.RA,P.RP,P.RS,P.MB];
 // 0 to 1: how close a point lies to the groove between the ventricles or between atria and ventricles
 const groove=(l,o,r)=>Math.max(Math.exp(-(((o-r)/.3)**2)),.9*Math.exp(-(((l[2]+3.25)/.42)**2)));
 const hull=(p,l)=>{const h=S.hull(p,l);if(h>.9||h<-.9)return h;const o=S.lvO(l),r=S.rvO(l),g=groove(l,o,r);return h+.17*g-.1*(noise(p[0]*.9+5,p[1]*.9,p[2]*.9)-.5)-.1*g*noise(p[0]*3.1,p[1]*3.1,p[2]*3.1)};
 const V0=p=>{const l=loc(p),o=S.lvO(l),h=hull(p,l);let li=S.lvI(l),ri=Math.max(Math.min(S.rvO(l)+S.rvW,S.oI(p)),-o);
  // muscle ridges: fine in the left ventricle, coarse in the right; the outflow tracts stay smooth
  if(Math.abs(li)<.7){const w=c01((l[2]+1.6)/2)*(l[0]>.9?.55:1);li+=w*.34*ridge(l[0]*1.35,l[1]*1.35,l[2]*.55+3)}
  if(Math.abs(ri)<.8){const w=c01((l[2]+2.6)/1.6)*c01((2.4-l[1])/1);ri+=w*.42*ridge(l[0]*1.05+9,l[1]*1.05,l[2]*.5)}
  let f=Math.max(h,-li,-ri);if(li<0)for(const c of pl)f=smin(f,chain(p,c),.22);else if(ri<.1)for(const c of pr)f=smin(f,chain(p,c),.16);return f};
 const raO=p=>{const o=S.raO(p);if(o>3)return o;const a=chain(p,RAA);return smin(o,a>.8?a:a+.16*ridge(p[0]*1.5,p[1]*1.5,p[2]*1.5)-.05,.35)},laO=p=>{const o=S.laO(p);if(o>3.4)return o;const a=chain(p,LAA);return smin(o,a>.8?a:a+.2*ridge(p[0]*1.7+4,p[1]*1.7,p[2]*1.7)-.06,.3)};
 const veins=[[[-5.8,7,-1.6],[-5.8,4,-1.5],.75],[[-5.7,-2,-2.1],[-5.6,.8,-1.8],.9],[[-6.4,4.1,-5.2],[-4.3,3.7,-4.6],.45],[[-6.2,2.4,-5.4],[-4.2,2.5,-4.7],.45],[[1,4.3,-4.9],[-1,3.7,-4.5],.45],[[1,2.3,-5.1],[-1,2.4,-4.6],.45]];
 const RAc=[-5.6,2.3,-1.3],LAc=[-2.8,3,-3.9],FO=[-4.15,2.75,-2.75];
 const A0=p=>{const r=raO(p),q=laO(p);if(Math.min(r,q)>1.2)return Math.min(r,q);const l=loc(p),w=.3;let cr=r+w,cl=q+w;
  // comb-like ridges on the side and front of the right atrium, ending at the crista terminalis; the left atrium is smooth
  if(Math.abs(cr)<.6&&r<q){const u=c01((p[2]+1.9)/.8);cr+=u*.24*(.5+.5*Math.cos(p[1]*6.5+p[0]*2.2+2*noise(p[0],p[1],p[2])))**2;cr=Math.max(cr,-cap(p,[-6.55,4.3,-2],[-6.6,.9,-2.3],.3))}
  let c=Math.min(cr,cl);c=Math.min(c,cap(p,RAc,add(S.TV,ax,2),1.15),cap(p,LAc,MVD,1.05),cap(p,MVD,add(MVD,ax,2),1.05));for(const[a,b,z]of veins)c=Math.min(c,cap(p,a,b,z));
  const fo=Math.exp(-((len(add(p,FO,-1))/.62)**2)),sep=Math.abs(r-q)/2-.17+.07*fo;c=Math.max(c,-Math.max(sep,r,q));
  const bach=cap(p,[-4.9,4.25,-1.9],[-3.3,4.75,-3.3],.42);
  return Math.max(Math.min(Math.max(smin(r,q,.3),-c),bach),.1-hull(p,l),-cap(p,ASC[0],ASC[1],1.12),-cap(p,ASC[1],ASC[2],1.1),.05-cap(p,PV,[-1.5,5.1,.6],1.15))};
 // great vessels: [points with radius], open ends with direction
 const WALL=.27,tubes=(cs,ends,extra)=>p=>{let o=1e9,i=1e9;for(const c of cs){const d=chain(p,c,.5);if(d<2.5){o=smin(o,d,.35)}else o=Math.min(o,d);i=Math.min(i,d)}if(extra)o=extra(p,o);if(o>1)return o;let f=Math.max(o,-(i+WALL));for(const[e,d,r]of ends){const q=add(p,e,-1),s=Math.max(-dot(q,d),len(q)-r*2.2);f=Math.max(f,-s)}return f};
 const J=(x,y,z,r)=>[x,y,z,r],E=(c,i,j,k=1)=>{const a=c[i],b=c[j];return[a.slice(0,3),nrm(add(a,b,-1)),a[3]*k]},ao=[J(...AO,1.0),J(-3.35,4.2,-.95,1.06),J(-3.85,5.7,-.95,1.05),J(-3.55,6.9,-1.5,1.02),J(-2.5,7.45,-2.6,.98),J(-1.35,7,-4,.92),J(-.75,5.7,-5.4,.88),J(-.75,2,-7,.84),J(-1.1,-3.5,-7.1,.8)];
 const bct=[J(-3.1,7.4,-2,.5),J(-3.75,9,-1.9,.46)],lcc=[J(-2.3,7.6,-2.85,.36),J(-2.15,9.05,-2.75,.3)],lsa=[J(-1.55,7.4,-3.75,.42),J(-1,9,-3.9,.36)];
 const fork=(a,b,c,d,r)=>[[J(...a,r),J(...b,r*.95),J(...c,r*.72)],[J(...b,r*.9),J(...d,r*.7)]];
 const pvs=[...fork([-4.7,3.75,-4.75],[-6.4,4.3,-5.3],[-7.7,4.9,-5.6],[-7.7,4,-5.7],.55),...fork([-4.6,2.5,-4.8],[-6.2,2.3,-5.5],[-7.5,2.6,-6],[-7.3,1.5,-6],.53),...fork([-.8,3.8,-4.6],[1,4.3,-5],[2.3,4.9,-5.2],[2.3,4.1,-5.5],.53),...fork([-.8,2.4,-4.65],[1,2.2,-5.2],[2.2,2.4,-5.7],[2,1.4,-5.7],.5)];
 const pt=[J(-2,3.5,1.15,1.42),J(-1.95,4,1.1,1.6),J(-1.82,4.65,.85,1.2),J(-1.5,5.5,0,1),J(-1.35,5.75,-1.1,.92)],lpa=[J(-1.35,5.75,-1.1,.85),J(-.2,6,-2.6,.78),J(1.2,5.75,-3.8,.66),J(2.3,5.3,-4.3,.5)],lp2=[J(1.0,5.8,-3.6,.5),J(2.2,6.4,-3.9,.4)],rpa=[J(-1.4,5.65,-1.2,.8),J(-2.8,5.45,-2.85,.74),J(-5,5.25,-3.55,.7),J(-6.6,5.1,-4,.56),J(-7.7,4.75,-4.2,.42)],rp2=[J(-6.4,5.2,-3.9,.46),J(-7.6,6,-3.9,.38)];
 const svc=[J(-5.8,3.9,-1.5,.84),J(-5.8,7.2,-1.55,.8)],rbv=[J(-5.8,7.1,-1.55,.66),J(-6.5,8.7,-1.5,.56)],lbv=[J(-5.75,7.1,-1.5,.62),J(-4.75,8.2,-.75,.52)],ivc=[J(-5.7,-3.1,-2.2,.95),J(-5.6,.9,-1.8,.98)];
 // three bulges (sinuses) at the root of the aorta
 const AD=nrm(add(ASC[1],AO,-1)),su=nrm(crs(AD,[0,0,1])),sv=crs(AD,su),sin3=[0,1,2].map(i=>add(add(add(AO,AD,.55),su,.5*Math.cos(i*2.094+.5)),sv,.5*Math.sin(i*2.094+.5)));
 const red=tubes([ao,bct,lcc,lsa,...pvs],[E(bct,1,0),E(lcc,1,0),E(lsa,1,0),E(ao,8,7),...pvs.map(c=>E(c,c.length-1,c.length-2))],(p,o)=>{for(const s of sin3)o=smin(o,len(add(p,s,-1))-.78,.15);return o});
 const blue=tubes([pt,lpa,lp2,rpa,rp2,svc,rbv,lbv,ivc],[E(lpa,3,2),E(lp2,1,0),E(rpa,4,3),E(rp2,1,0),E(rbv,1,0),E(lbv,1,0),E(ivc,0,1)]);
 const plane=d=>cut?p=>dot(p,at)-d:null;
 return{hull,raO,laO,V0,A0,red,blue,plane,P,groove}};
// Mesh of the detailed shape (every triangle split in four if asked), then each corner moved onto the exact surface.
// For the open heart, pl is the signed distance from the cutting plane: what lies in front is cut off and the cut is closed with a flat face.
const fine=(f0,pl,lo,hi,h,split)=>{const f=pl?p=>{const d=pl(p)-.3;return d>.6?d:Math.max(f0(p),d)}:f0,M=mesh(f,lo,hi,h,true);let P=M.pos,idx=M.idx;
 if(split){const pos=Array.from(P),ix=[],mid=new Map(),half=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let i=mid.get(k);if(i===undefined){i=pos.length/3;for(let j=0;j<3;j++)pos.push((pos[a*3+j]+pos[b*3+j])/2);mid.set(k,i)}return i};
  for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2],x=half(a,b),y=half(b,c),z=half(c,a);ix.push(a,x,z,x,b,y,z,y,c,x,y,z)}P=new Float32Array(pos);idx=new Uint32Array(ix);h/=2}
 const n=P.length/3,N=new Float32Array(n*3),e=.045,K=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],q=[0,0,0],g=[0,0,0];
 for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]];if(pl&&pl(p)>.25)continue;let s=0;g[0]=g[1]=g[2]=0;for(const k of K){q[0]=p[0]+k[0]*e;q[1]=p[1]+k[1]*e;q[2]=p[2]+k[2]*e;const v=f0(q);s+=v/4;for(let j=0;j<3;j++)g[j]+=v*k[j]/(4*e)}
  let m=dot(g,g);if(m<.05)m=1;const lim=h*.8/Math.sqrt(m);P.set(add(p,g,Math.max(-lim,Math.min(lim,-s/m))),i*3);N.set(nrm(g),i*3)}
 return pl?slice(f0,pl,P,N,idx,lo,hi):{pos:P,idx,N,n}};
const slice=(f0,pl,P,N,idx,lo,hi)=>{const n=P.length/3,D=new Float32Array(n),map=new Int32Array(n).fill(-1),pos=[],nor=[],out=[],cutE=new Map();for(let i=0;i<n;i++)D[i]=pl([P[i*3],P[i*3+1],P[i*3+2]]);
 const put=(p,m)=>{pos.push(p[0],p[1],p[2]);nor.push(m[0],m[1],m[2]);return pos.length/3-1},keep=i=>map[i]<0?map[i]=put(P.subarray(i*3,i*3+3),N.subarray(i*3,i*3+3)):map[i],
  cross=(a,b)=>{if(a>b)[a,b]=[b,a];const k=a*1e6+b;let i=cutE.get(k);if(i===undefined){const t=D[a]/(D[a]-D[b]),l=A=>[0,1,2].map(j=>A[a*3+j]+(A[b*3+j]-A[a*3+j])*t);cutE.set(k,i=put(l(P),nrm(l(N))))}return i},
  fan=(v,o)=>{for(let i=1;i+1<v.length;i++)o.push(v[0],v[i],v[i+1])};
 for(let i=0;i<idx.length;i+=3){const t=[idx[i],idx[i+1],idx[i+2]],v=[];for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];if(D[a]<=0)v.push(keep(a));if(D[a]<=0!=D[b]<=0)v.push(cross(a,b))}if(v.length>2)fan(v,out)}
 // the flat face: marching squares in the cutting plane
 const r=.1,t0=-pl([0,0,0]),u0=-9,w0=-10,U=190,W=190,F=new Float32Array(U*W),at2=(u,w)=>L(u0+u*r,t0,w0+w*r),ins=p=>p.every((x,j)=>x>lo[j]&&x<hi[j]),C=new Map(),E=new Map();
 for(let w=0;w<W;w++)for(let u=0;u<U;u++){const p=at2(u,w);F[u+U*w]=ins(p)?f0(p):1}
 const cor=(u,w)=>{const k=u+U*w;let i=C.get(k);if(i===undefined)C.set(k,i=put(at2(u,w),at));return i},edg=(a,b)=>{const k0=a[0]+U*a[1],k1=b[0]+U*b[1],k=k0<k1?k0*1e6+k1:k1*1e6+k0;let i=E.get(k);if(i===undefined){let x=F[k0],y=F[k1],l=0,m=1,t=x/(x-y);for(let z=0;z<2;z++){const v=f0(at2(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));if(v<0==x<0){l=t;x=v}else{m=t;y=v}t=l+(m-l)*x/(x-y||1e-9)}E.set(k,i=put(at2(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),at))}return i};
 for(let w=0;w<W-1;w++)for(let u=0;u<U-1;u++){const c=[[u,w],[u+1,w],[u+1,w+1],[u,w+1]],v=[];for(let j=0;j<4;j++){const a=c[j],b=c[(j+1)%4],x=F[a[0]+U*a[1]]<0,y=F[b[0]+U*b[1]]<0;if(x)v.push(cor(...a));if(x!=y)v.push(edg(a,b))}if(v.length>2)fan(v,out)}
 return{pos:new Float32Array(pos),idx:new Uint32Array(out),N:new Float32Array(nor),n:pos.length/3}};
const shade=(M,fs)=>{const a=new Float32Array(M.n);for(let i=0;i<M.n;i++){const p=[0,1,2].map(j=>M.pos[i*3+j]),n=[0,1,2].map(j=>M.N[i*3+j]);let s=0;for(const[d,w]of[[.3,.5],[1,.5]]){const q=add(p,n,d);let v=d;for(const f of fs)v=Math.min(v,f(q));s+=w*c01(v/d)}a[i]=s}M.ao=a;return M};
const cache={};
// Detailed heart for one shape, whole or cut open. Each corner also remembers the nearest place on the timing grid.
const detail=(shape,cut)=>{const key=shape+cut;if(cache[key])return cache[key];const H=H3.heart(shape,cut?1:0),S=(H.full||H).S,lw=H3.SHAPE[shape][0],D=build(S,lw,cut),pv=D.plane(.35),pa=D.plane(.55),pw=D.plane(.53);
 const V=fine(D.V0,pv,[-6.8,-5.8,-5.1],[5.4,5,6.2],.2,1),A=fine(D.A0,pa,[-8.4,-1.4,-6.7],[1.6,6,3],.12),R=fine(D.red,pw,[-8.4,-3.9,-8.3],[3,9.3,.6],.12),B=fine(D.blue,pw,[-8.4,-3.5,-5.2],[3,9.1,2.8],.12);
 const fv=pv?p=>Math.max(D.V0(p),pv(p)):D.V0,fa=pa?p=>Math.max(D.A0(p),pa(p)):D.A0;shade(V,[fv,fa]);shade(A,[fa,fv]);shade(R,[pa?p=>Math.max(D.red(p),pw(p)):D.red]);shade(B,[pa?p=>Math.max(D.blue(p),pw(p)):D.blue]);
 for(const[M,f]of[[V,S.V],[A,S.A]]){const T=new Float32Array(M.pos),X=new Float32Array(M.n);for(let i=0;i<M.n;i++){let p=[T[i*3],T[i*3+1],T[i*3+2]],o=p;for(let j=0;j<4;j++){const v=f(p);if(v<.02)break;const e=.06,g=[0,1,2].map(a=>{const q=[...p];q[a]+=e;return(f(q)-v)/e}),m=Math.max(dot(g,g),.3);p=add(p,g,-Math.min(v+.04,1.2)/m)}T.set(p,i*3);X[i]=len(add(p,o,-1))}M.tp=T;M.ex=X}
 return cache[key]={...H,S:{...S,MV:MVD,hull:D.hull,raO:D.raO,laO:D.laO},groove:D.groove,pap:D.P,DV:V,DA:A,R,B}};
return{detail,noise}})();
