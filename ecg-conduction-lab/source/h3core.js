// ---------- 3D heart: shape as a distance field, muscle as a grid, impulse as a travel-time map ----------
// World axes in cm: x to the patient's left, y to the head, z to the front. Origin in the left ventricle.
const H3=(()=>{
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Heart axes: ax base to apex (left, down, front), as left to right ventricle, at towards the anterior wall.
const ax=nrm([.62,-.52,.59]),as=nrm(add([-.72,0,.69],ax,-dot([-.72,0,.69],ax))),at=crs(as,ax);
const L=(s,t,a)=>[as[0]*s+at[0]*t+ax[0]*a,as[1]*s+at[1]*t+ax[1]*a,as[2]*s+at[2]*t+ax[2]*a],loc=p=>[dot(p,as),dot(p,at),dot(p,ax)];
const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z),g=Math.hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-Math.min(...r):k*(k-1)/g};
const cap=(p,a,b,r,r2=r)=>{const d=add(b,a,-1),h=Math.max(0,Math.min(1,dot(add(p,a,-1),d)/dot(d,d)));return len(add(p,add(a,d,h),-1))-r-(r2-r)*h};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const PV=[-1.9,4.1,1.1],AO=[-2.7,2.6,-1.3];
// Shapes: extra left wall, extra right wall, right ventricle size
const SHAPE={n:[0,0,1],lvh:[.5,0,1],rvh:[0,.45,1.05],rv:[0,0,1.16]};
const make=(shape,cut)=>{const[lw,rw,rs]=SHAPE[shape];
 const lvO=l=>ell(l,[0,0,-.4],[2.95+lw*.35,2.95+lw*.35,5.5+lw*.3]),lvI=l=>ell(l,[0,0,-.6],[1.95-lw*.65,1.95-lw*.65,4.8-lw*.5]);
 const rvO=l=>ell(l,[2+(rs-1)*2.4,.25,-.5],[3.3*rs+rw*.3,3.1*rs+rw*.3,4.7*rs]),rvW=.45+rw;
 const oA=L(2.8,1.4,-1),oO=p=>Math.max(cap(p,oA,PV,1.6+rw*.3,1.45),p[1]-4.05-(p[2]-1)*.3),oI=p=>cap(p,oA,add(PV,[0,.8,0]),1.15,1.05);
 const hull=(p,l)=>smin(smin(Math.max(lvO(l),-3.6-l[2]),Math.max(rvO(l),-3.5-l[2]),.35),oO(p),.5);
 const cutV=l=>cut?l[1]-.35:-9;
 const V=p=>{const l=loc(p),o=lvO(l);return Math.max(hull(p,l),-lvI(l),-Math.max(Math.min(rvO(l)+rvW,oI(p)),-o),cutV(l))};
 const RAc=[-5.6,2.3,-1.3],LAc=[-2.8,3.0,-3.9],TV=L(3.2,-.2,-3.6),MV=L(-.3,0,-3.7);
 const raO=p=>smin(smin(ell(p,RAc,[2.1,2.6,2.2]),ell(p,[-4.6,3.9,.2],[1.3,.9,1]),.7),cap(p,RAc,TV,1.7,1.5),.5),laO=p=>smin(smin(ell(p,LAc,[2.7,2,1.9]),ell(p,[-.5,3.4,-2.6],[1.1,.8,.8]),.6),cap(p,LAc,MV,1.8,1.7),.5);
 const veins=[[[-5.8,7,-1.6],[-5.8,4,-1.5],.75],[[-5.7,-2,-2.1],[-5.6,.8,-1.8],.9],[[-6.4,4.1,-5.2],[-4.3,3.7,-4.6],.45],[[-6.2,2.4,-5.4],[-4.2,2.5,-4.7],.45],[[1,4.3,-4.9],[-1,3.7,-4.5],.45],[[1,2.3,-5.1],[-1,2.4,-4.6],.45]];
 const A=p=>{const l=loc(p),r=raO(p),q=laO(p),w=.34;let c=Math.min(r+w,q+w);
  c=Math.min(c,cap(p,RAc,add(TV,ax,2),1.15),cap(p,LAc,add(MV,ax,2),1.3));for(const[a,b,k]of veins)c=Math.min(c,cap(p,a,b,k));
  // the wall between the atria stays: a thin sheet where both chambers meet
  const sep=Math.abs((r-q))/2-.15;c=Math.max(c,-Math.max(sep,r,q));
  const bach=cap(p,[-4.9,4.25,-1.9],[-3.3,4.75,-3.3],.42);
  return Math.max(Math.min(Math.max(smin(r,q,.3),-c),bach),.16-hull(p,l),-cap(p,AO,[-3.5,5.5,-1],1.3),cut?l[1]-.55:-9)};
 return{V,A,lvO,lvI,rvO,rvW,oI,hull,raO,laO,TV,MV,cut}};
// ---------- surface nets: turn a field into a smooth triangle mesh ----------
const mesh=(f,lo,hi,h,skip)=>{const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=n,F=new Float32Array(X*Y*Z),id=(x,y,z)=>x+X*(y+Y*z);
 const B=skip?4:1,far=B*h*1.35;
 // with skip, blocks of 4 cells that lie well away from the surface are filled with one value
 for(let c=0;c<Z;c+=B)for(let b=0;b<Y;b+=B)for(let a=0;a<X;a+=B){const m=skip?f([lo[0]+(a+1.5)*h,lo[1]+(b+1.5)*h,lo[2]+(c+1.5)*h]):0,e=skip&&m>far;
  for(let z=c;z<Math.min(Z,c+B);z++)for(let y=b;y<Math.min(Y,b+B);y++)for(let x=a;x<Math.min(X,a+B);x++)F[id(x,y,z)]=e?m:f([lo[0]+x*h,lo[1]+y*h,lo[2]+z*h])}
 const pos=[],idx=[],at=new Int32Array(X*Y*Z).fill(-1),E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const v=[];let m=0;for(let k=0;k<8;k++){const q=F[id(x+(k&1),y+(k>>1&1),z+(k>>2))];v.push(q);if(q<0)m|=1<<k}if(!m||m==255)continue;
  let c=[0,0,0],s=0;for(const[a,b]of E)if((v[a]<0)!=(v[b]<0)){const t=v[a]/(v[a]-v[b]);for(let i=0;i<3;i++){const p=a>>i&1,q=b>>i&1;c[i]+=p+(q-p)*t}s++}
  at[id(x,y,z)]=pos.length/3;pos.push(lo[0]+(x+c[0]/s)*h,lo[1]+(y+c[1]/s)*h,lo[2]+(z+c[2]/s)*h)}
 const st=[1,X,X*Y];for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const i=id(x,y,z),a=F[i]<0;for(let d=0;d<3;d++){if(a==F[i+st[d]]<0)continue;const u=st[(d+1)%3],v=st[(d+2)%3],q=[at[i],at[i-u],at[i-u-v],at[i-v]];if(q.some(k=>k<0))continue;a?idx.push(q[0],q[1],q[2],q[0],q[2],q[3]):idx.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
 return{pos:new Float32Array(pos),idx:new Uint32Array(idx),F,n,lo,h,id}};
// Nodes of the muscle grid and shortest travel time from the starting points (26 neighbours).
const NB=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z)NB.push([x,y,z,Math.hypot(x,y,z)]);
const travel=(M,seeds,speed)=>{const[X,Y,Z]=M.n,N=X*Y*Z,T=new Float32Array(N).fill(1e9),K=[],P=[],lim=M.h*.45;let c=0;
 const push=(t,i)=>{let k=c++;while(k){const p=k-1>>1;if(K[p]<=t)break;K[k]=K[p];P[k]=P[p];k=p}K[k]=t;P[k]=i},pop=()=>{const r=P[0],t=K[--c],i=P[c];let k=0;for(;;){let j=2*k+1;if(j>=c)break;if(j+1<c&&K[j+1]<K[j])j++;if(K[j]>=t)break;K[k]=K[j];P[k]=P[j];k=j}K[k]=t;P[k]=i;return r},done=new Uint8Array(N);
 for(const[p,t0]of seeds){let b=-1,d=1e9;const g=p.map((v,i)=>Math.round((v-M.lo[i])/M.h));for(let z=g[2]-6;z<=g[2]+6;z++)for(let y=g[1]-6;y<=g[1]+6;y++)for(let x=g[0]-6;x<=g[0]+6;x++){if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z)continue;const i=M.id(x,y,z);if(M.F[i]>=lim)continue;const q=(x-g[0])**2+(y-g[1])**2+(z-g[2])**2;if(q<d){d=q;b=i}}if(b>=0&&t0<T[b]){T[b]=t0;push(t0,b)}}
 while(c){const i=pop();if(done[i])continue;done[i]=1;const x=i%X,y=Math.floor(i/X)%Y,z=Math.floor(i/X/Y),si=speed[i];for(const[a,b,e,w]of NB){const u=x+a,v=y+b,s=z+e;if(u<0||v<0||s<0||u>=X||v>=Y||s>=Z)continue;const j=u+X*(v+Y*s);if(done[j]||M.F[j]>=lim)continue;const q=T[i]+w*M.h*2/(si+speed[j]);if(q<T[j]){T[j]=q;push(q,j)}}}
 return T};
const sample=(M,T,p)=>{const[X,Y,Z]=M.n,g=p.map((v,i)=>(v-M.lo[i])/M.h),b=g.map(Math.floor);let s=0,w=0;for(let r=0;r<3&&w==0;r++)for(let z=b[2]-r;z<=b[2]+1+r;z++)for(let y=b[1]-r;y<=b[1]+1+r;y++)for(let x=b[0]-r;x<=b[0]+1+r;x++){if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z)continue;const t=T[M.id(x,y,z)];if(t>1e8)continue;const k=1/(.05+(x-g[0])**2+(y-g[1])**2+(z-g[2])**2);s+=t*k;w+=k}return w?s/w:1e9};
// ---------- landmarks ----------
const P={SA:[-6.1,4.35,-1.1],AV:[-4.25,1.65,-1.75],HIS:L(2.55,.05,-3.05),PATHA:L(-2.5,.1,-4.3),PATH:L(-2.45,.1,-3.0),
 SEP:L(1.95,0,.1),LAFhigh:L(1.25,1.45,-1.6),LAF:L(-1.25,1.45,1.3),LPFpost:L(1.05,-1.55,1.4),LPF:L(-.95,-1.65,1.5),
 RVP:L(4.35,.3,1.5),RVS:L(3.1,-.1,1.6),APEXRV:L(3.1,-.1,3.0),LAFb:L(-1.0,1.55,-1.7),LPFb:L(-1.0,-1.6,-1.7),PVC:L(-1.9,-1.4,2.6),EXITP:L(.6,-2.2,1.6),EXITA:L(-.9,2.2,.3)};
// Ventricles: starting points with a delay in ms, and which fast Purkinje layers carry the impulse.
const SL=[['SEP',0],['LAFhigh',2],['LPFpost',2],['LAF',9],['LPF',9],['LAFb',15],['LPFb',23]],SR=[['RVP',5],['RVS',9]];
const KV={n:[[...SL,...SR],1,1],lbbb:[[['RVP',4],['RVS',4]],0,1],rbbb:[SL,1,0],
 lafb:[[['SEP',2],['LPFpost',0],['LPF',6],['LPFb',12],...SR],.3,1],lpfb:[[['SEP',2],['LAFhigh',0],['LAF',6],['LAFb',12],...SR],.3,1],
 bifa:[[['SEP',2],['LPFpost',0],['LPF',6],['LPFb',12]],.3,0],bifp:[[['SEP',2],['LAFhigh',0],['LAF',6],['LAFb',12]],.3,0],
 pace:[[['APEXRV',0]],0,0],anti:[[['PATH',0]],0,0],wpw:[[['PATH',0],...[...SL,...SR].map(([n,t])=>[n,t+48])],1,1],
 pvc:[[['PVC',0]],0,0],pvl:[[['EXITP',0]],0,0],bidi:[[['EXITA',0]],0,0]};
for(let i=0;i<10;i++)KV['tdp'+i]=[[[L(2.4*Math.cos(i*.75),2.4*Math.sin(i*.75),1),0]],0,0];
for(const k of['mod','slow','sine','na','post','antq','pe','lvh','rvh'])KV[k]=KV.n;
const KA={sa:[['SA',0],[[-3.3,4.75,-3.3],24]],av:[['AV',0]],ap:[['PATHA',0]]};
const FAST=.22,MUSCLE=.055; // cm per ms: 2.2 m/s in the Purkinje layer, 0.55 m/s in muscle
const cache={};
const heart=(shape,cut)=>{const key=shape+cut;if(cache[key])return cache[key];
 if(cut){const full=heart(shape,0);return cache[key]={S:full.S,full}}
 const S=make(shape,false),h=.19,lo=[-8.6,-5.4,-6.6],hi=[4.8,6,5];
 const MV=mesh(S.V,[-6.6,-5.6,-4.9],[5.2,4.8,6],h),MA=mesh(S.A,[-8.4,-1.4,-6.6],[1.2,6,2],h);
 const o={S,MV,MA,t:{}};
 // the outflow tract conducts at half the Purkinje speed, so the conus fires late
 // speed layers live on the uncut grid so that opening the heart never changes the timing
 {const lay=new Uint8Array(MV.F.length);for(let i=0;i<lay.length;i++)if(MV.F[i]<h*.45){const X=MV.n[0],Y=MV.n[1],p=[MV.lo[0]+i%X*h,MV.lo[1]+Math.floor(i/X)%Y*h,MV.lo[2]+Math.floor(i/X/Y)*h],l=loc(p);if(S.lvI(l)<.32)lay[i]=1;else if(p[1]>2.1&&l[1]>.8)lay[i]=3;else if(Math.min(S.rvO(l)+S.rvW,S.oI(p))<.3||(S.lvO(l)>-.32&&S.rvO(l)+S.rvW<.1))lay[i]=2}o.lay=lay}
 return cache[key]=o};
const pt=n=>typeof n=='string'?P[n]:n;
// Travel-time field for one way of activation, stretched so that the last cell fires exactly when the ECG model says the QRS (or P) is complete.
const field=(H,part,kind,end)=>{const F=H.full||H,key=part+kind+Math.round(end);if(F.t[key])return F.t[key];let T;
 const raw=part+kind+'raw';if(!F.t[raw]){const M=part=='V'?F.MV:F.MA,sp=new Float32Array(M.F.length);
  if(part=='V'){const[s,l,r]=KV[kind],g=[MUSCLE,MUSCLE+(FAST-MUSCLE)*l,MUSCLE+(FAST-MUSCLE)*r,MUSCLE+(FAST/2-MUSCLE)*r];for(let i=0;i<sp.length;i++)sp[i]=g[F.lay[i]];T=travel(M,s.map(([n,t])=>[pt(n),t]),sp)}
  else{sp.fill(.09);T=travel(M,KA[kind]?KA[kind].map(([n,t])=>[pt(n),t]):[[kind.split(',').map(Number),0]],sp)}
  let m=0;for(const t of T)if(t<1e8&&t>m)m=t;F.t[raw]={T,max:m}}
 const r=F.t[raw];return F.t[key]={T:r.T,k:end/r.max,max:r.max}};
const at3=(H,part,kind,end,p)=>{const F=H.full||H,f=field(H,part,kind,end);return sample(part=='V'?F.MV:F.MA,f.T,p)*f.k};
return{SHAPE,smin,add,dot,len,nrm,crs,ax,as,at,L,loc,P,KV,heart,field,at3,sample,mesh,PV,AO,cap,ell,FAST,MUSCLE}})();
