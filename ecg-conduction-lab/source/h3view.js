// ---------- 3D view (three.js is only fetched when the 3D heart is switched on) ----------
const C3={yaw:0,pitch:.05,d:28.5,to:null};
const VIEWS={front:['Front',0,3],open:['Open heart, from above and in front',22,50],left:['Left side',90,5],back:['Back',180,5],right:['Right side',-90,5],below:['Below',0,-80],above:['Above',0,80]};
// Schematic electrode positions around the chest, and limb-lead directions in the frontal plane.
const CHEST={V1:[-5.5,1.6,7.6],V2:[-1.6,1.6,8.2],V3:[1.4,.4,8.2],V4:[4.4,-.9,7.4],V5:[7.4,-1,4.4],V6:[8.7,-1,.4]},LIMBDIR={I:0,II:60,III:120,aVF:90,aVL:-30,aVR:-150};
const HC=H3.L(.9,0,.2);
const leadDir=n=>CHEST[n]?H3.nrm(H3.add(CHEST[n],HC,-1)):[Math.cos(LIMBDIR[n]*Math.PI/180),-Math.sin(LIMBDIR[n]*Math.PI/180),0];
// Heart vector in space: inverse Dower transform (Edenbrandt and Pahlm). Order I, II, V1-V6; result left, down, back.
const DOW=[[.156,-.01,-.172,-.074,.122,.231,.239,.194],[-.227,.887,.057,-.019,-.106,-.022,.041,.048],[.022,.102,-.229,-.31,-.246,-.063,.055,.108]],DL=['I','II','V1','V2','V3','V4','V5','V6'];
const vec3=(r,u)=>{if(r.id=='swap')r=R.find(x=>x.id=='n');const v=DL.map(n=>ecg(r,u,n)),[x,y,z]=DOW.map(k=>k.reduce((s,c,i)=>s+c*v[i],0));return[x,-y,-z]};
const LLOC=H3.L,PT=H3.P;
const LINE3={sa:[PT.SA,[-6.3,3,-.1],[-5.3,2.1,.1],PT.AV],ba:[PT.SA,[-4.9,4.35,-1.9],[-3.3,4.85,-3.3],[-1.2,4.4,-4]],av:[PT.AV,H3.L(2.7,.1,-3.5)],his:[H3.L(2.7,.1,-3.5),PT.HIS],
 rb:[PT.HIS,LLOC(3.05,.05,-2.2),LLOC(3.2,0,-.4),LLOC(3.15,-.05,1.6),LLOC(3.7,.15,2),PT.RVP,LLOC(4.6,.3,.2)],lb:[PT.HIS,LLOC(2.05,.05,-2.7),LLOC(1.8,.05,-1.9)],
 la:[LLOC(1.8,.05,-1.9),LLOC(1.45,1,-1.3),LLOC(.5,1.75,-.1),PT.LAF],lp:[LLOC(1.8,.05,-1.9),LLOC(1.6,-.85,-.7),LLOC(.7,-1.7,.8),PT.LPF],ap:[PT.PATHA,H3.L(-2.75,.1,-3.6),PT.PATH]};
// 2D marks to 3D places
const PL={'146,146':PT.AV,'155,162':H3.L(2.7,.1,-3.5),'157,174':LLOC(3.05,.05,-2.2),'163,171':LLOC(1.95,.05,-2.3),'183,177':LLOC(1.45,1,-1.3),'176,206':LLOC(1.6,-.85,-.7),'76,74':PT.SA,'84,78':[-6.1,4,-.7],
 '236,70':[-.2,3.3,-4.7],'62,112':[-7.4,1.4,-1.4],'186,132':[-3.4,1.6,-4.5],'153,156':H3.L(2.7,.1,-3.5),'238,220':PT.PVC,'224,238':PT.EXITP,'240,160':PT.EXITA};
const HURT={inf:[LLOC(.2,-3,.8),3],ant:[LLOC(1.1,2.3,2.3),3.5],lat:[LLOC(-2.2,2,.2),2.5],post:[LLOC(-2.5,-1.5,-1.9),2.5],rvot:[[-2,3.2,2.2],1.9]};
const hurt3=r=>r.id=='sgar'||r.id=='post'?'post':Object.keys(HU).find(k=>HU[k]==r.hurt);
// vessel at fault, where it is blocked (fraction of its path) and how to call it
const CULP={inf:['RCA',.42,'RCA blocked'],ant:['LAD',.2,'LAD blocked'],lat:['D1',.12,'Diagonal branch blocked'],post:['LCx',.45,'Circumflex blocked']};
const S3={open:true,beat:true,vec:true,art:true,lab:true,map:false,axl:false,axc:false,v:2};
// Lead axes: how far the limb axes reach on each side, and how far a chest axis runs on behind the heart (cm)
const AXL=7.4,AXB=3.6;
const shapeOf=r=>r.id=='lvh'?'lvh':r.id=='rvh'?'rvh':r.id=='pe'||r.id=='arvc'?'rv':'n';
let T3=null,t3wait=null;
const load3=()=>t3wait||(t3wait=new Promise((ok,no)=>{const src=[['https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js','SRI'],['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','']];
 const go=i=>{if(!src[i]){t3wait=null;return no()}const s=document.createElement('script');s.src=src[i][0];s.crossOrigin='anonymous';if(src[i][1])s.integrity=src[i][1];s.onload=()=>{T3=window.THREE;ok()};s.onerror=()=>{s.remove();go(i+1)};document.head.append(s)};go(0)}));
const VS=`attribute float ac,ap2,dep,hw,ph,ao,fat;attribute vec3 mv;varying vec3 vO;varying float vAO,vFat;uniform float t,tc,tp,r0c,r1c,r0p,r1p,n,mode,beat;varying vec3 vN,vP;varying float vC,vPv,vD,vH,vF;
float ten(float a,float apd){return smoothstep(20.,170.,a)*(1.-smoothstep(apd-50.,apd+70.,a));}
void main(){vO=position;vAO=ao;vFat=fat;vC=ac;vPv=ap2;vD=dep;vH=hw;vF=mode>.5?fract(n*t/4000.-ph):0.;
float a=t-tc-ac,b=t-tp-ap2,k=a>=0.?max(ten(a,r0c-tc),b>=0.?ten(b,r0p-tp):0.):(b>=0.?ten(b,r0p-tp):0.);if(mode>.5)k=.22*ten(vF*200.,120.);
vec3 p=position+mv*k*beat*(1.-.85*hw);vec4 q=modelViewMatrix*vec4(p,1.);vP=q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}`;
// Shared look of living tissue: soft key, fill and rim light, dark creases, a moist shine, and fine grain from a noise field
const LOOK=`precision highp float;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 lit(vec3 c,vec3 N,vec3 V,float ao,float wet){vec3 K=normalize(vec3(-.4,.7,.95)),F=normalize(vec3(.9,-.1,.5));float k=max(dot(N,K)*.85+.15,0.),f=max(dot(N,F),0.),u=.5+.5*N.y,o=mix(.42,1.,ao);
vec3 H=normalize(K+V);float s=pow(max(dot(N,H),0.),70.)*.34+pow(max(dot(N,H),0.),14.)*.09,e=pow(1.-max(dot(N,V),0.),3.);
return c*mix(vec3(.8,.62,.66),vec3(1.),ao)*o*(.34+.16*u+k*.62+f*.16)+(s*wet+e*.1)*o;}
`;
const FS=LOOK+`uniform mat3 normalMatrix;uniform float t,tc,tp,r0c,r1c,r0p,r1p,mode,map,endc,dead,atr,cutp;uniform vec3 rest,act,rec,hax,has,hat,fatc;varying vec3 vN,vP,vO;varying float vC,vPv,vD,vH,vF,vAO,vFat;
// Muscle fibres wind around the ventricles: one way near the outside, the other way near the cavity
float fib(vec3 p){if(atr>.5)return ns(vec3(p.x*5.,p.y*2.,p.z*5.));float a=dot(p,hax),w=(vD>.5?-.2:.2)*a,x=dot(p,has),y=dot(p,hat),c=cos(w),s=sin(w);return ns(vec3((c*x+s*y)*5.5,(c*y-s*x)*5.5,a*1.1))*.75+ns(vec3((c*x+s*y)*12.,(c*y-s*x)*12.,a*2.))*.25;}
vec4 st(float a,float ac,float t0,float r0,float r1){if(a<0.)return vec4(0.);float T=a+ac+t0,x=r0+(r1-r0)*.55*vD,e=x+(r1-r0)*.45;return vec4(1.,smoothstep(x-6.,x+6.,T),smoothstep(x+8.,e,T),1.-smoothstep(3.,13.,a));}
vec3 ramp(float x){vec3 a=vec3(.86,.1,.12),b=vec3(1.,.72,.12),c=vec3(.25,.72,.38),d=vec3(.12,.5,.88),e=vec3(.45,.2,.68);x=clamp(x,0.,1.)*4.;return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):mix(d,e,x-3.);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(-vP);
if(dot(vO,hat)>cutp)N=normalize(normalMatrix*hat);
// grain as a small tilt of the surface, taken from how the fibre pattern changes around this point
float g=fib(vO),fat=vFat*smoothstep(.3,.62,ns(vO*2.6)*.55+vFat*.55);vec2 e=vec2(.03,0.);vec3 gr=vec3(fib(vO+e.xyy),fib(vO+e.yxy),fib(vO+e.yyx))-g;float fade=1.-smoothstep(.04,.14,length(fwidth(vO)));N=normalize(N-1.1*fade*(1.-.6*fat)*(normalMatrix*gr));
float tone=1.+.2*fade*(g-.5);vec3 base=mix(rest*tone,fatc,fat*.8),c=base;float glow=0.;
if(mode>.5){float x=vF;c=x<.5?act:mix(rec,base,smoothstep(.55,.85,x));glow=1.-smoothstep(.02,.09,x);if(map>.5){c=ramp(x);glow=0.;}}
else if(map>.5&&endc>0.){float m=vC;c=ramp(floor(m/10.)*10./max(endc,1.));float w=fwidth(m);c=mix(c*.55,c,smoothstep(0.,1.4,min(fract(m/10.),1.-fract(m/10.))*10./max(w,.0001)));}
else{vec4 p=st(t-tp-vPv,vPv,tp,r0p,r1p),q=st(t-tc-vC,vC,tc,r0c,r1c);vec4 z=q.x>.5?q:p;if(z.x>.5){c=mix(mix(act,rec,z.y)*(1.+.12*fade*(g-.5)),base,z.z);c=mix(c,fatc,fat*.28*(1.-z.z));glow=z.w;}}
c=mix(c,vec3(1.,.93,.62),glow*.9);float hd=vH*(dead>.5?.85:.5);c=mix(c,dead>.5?vec3(.45,.42,.42):vec3(.2,.05,.1),hd);
gl_FragColor=vec4(lit(c,N,V,vAO,1.)+c*glow*.3,1.);}`;
const WV=`attribute float ao;varying vec3 vN,vP,vO;varying float vAO;void main(){vO=position;vAO=ao;vec4 q=modelViewMatrix*vec4(position,1.);vP=q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}`;
const WF=LOOK+`uniform mat3 normalMatrix;uniform float cutp;uniform vec3 col,hat;varying vec3 vN,vP,vO;varying float vAO;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;if(dot(vO,hat)>cutp)N=normalize(normalMatrix*hat);float n=ns(vO*1.7)*.6+ns(vO*7.)*.4;gl_FragColor=vec4(lit(col*(.93+.14*n),N,normalize(-vP),vAO,.9),1.);}`;
const TV=`varying float u;varying vec3 N;void main(){u=uv.x;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const TF=`precision highp float;uniform vec3 wire,live;uniform float a,f,rv,op;varying float u;varying vec3 N;void main(){float on=a*(rv>.5?step(1.-f,u):step(u,f));vec3 c=mix(wire,live,on);gl_FragColor=vec4(c*(.65+.4*max(normalize(N).z,0.)),op<1.?op*(.35+.65*on):1.);}`;
const css=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;document.body.append(e);const m=getComputedStyle(e).color.match(/[\d.]+/g).map(Number);e.remove();return m};
class View3{
constructor(panel){this.p=panel;const w=this.el=document.createElement('div');w.className='h3';w.innerHTML='<canvas tabindex="0" role="img" aria-label="3D heart. Drag or use the arrow keys to turn it."></canvas><div class="lay"></div><p class="cap"></p>';
panel.q('.heart').after(w);this.cv=w.firstChild;this.lay=w.children[1];this.cap=w.lastChild;const G=T3;
this.g=new G.WebGLRenderer({canvas:this.cv,antialias:true,alpha:true});this.g.setPixelRatio(Math.min(2,devicePixelRatio||1));this.g.localClippingEnabled=true;
this.sc=new G.Scene();this.cam=new G.PerspectiveCamera(28,1,5,140);this.sc.add(this.cam,new G.AmbientLight(0xffffff,.62));const l=new G.DirectionalLight(0xffffff,.6);l.position.set(-4,7,10);this.cam.add(l);
this.rot=new G.Group();this.sc.add(this.rot);this.lab=[];let last=null,pts={},pd=0;
this.cv.onpointerdown=e=>{this.cv.setPointerCapture(e.pointerId);pts[e.pointerId]=[e.clientX,e.clientY];C3.to=null;$('v3').value=''};
this.cv.onpointermove=e=>{const o=pts[e.pointerId];if(!o)return;const k=Object.values(pts);if(k.length==1){C3.yaw-=(e.clientX-o[0])*.009;C3.pitch=clampP(C3.pitch+(e.clientY-o[1])*.009)}pts[e.pointerId]=[e.clientX,e.clientY];const m=Object.values(pts);if(m.length==2){const d=Math.hypot(m[0][0]-m[1][0],m[0][1]-m[1][1]);if(pd)zoom3(pd/d);pd=d}else pd=0;turned()};
this.cv.onpointerup=this.cv.onpointercancel=e=>{delete pts[e.pointerId];pd=0};
this.cv.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom3(Math.exp(e.deltaY*.004))}},{passive:false});
this.cv.onkeydown=e=>{const m={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(m){e.preventDefault();e.stopPropagation();C3.to=null;C3.yaw+=m[0];C3.pitch=clampP(C3.pitch+m[1]);$('v3').value='';turned()}};
this.sv=S3;this.build()}
col(v){const m=css(v);return new T3.Color(m[0]/255,m[1]/255,m[2]/255)}
// e and b: how thick the tube is at its end and at its start, as a share of r
tube(pts,r,mat,seg=60,parent=this.rot,closed=false,e=1,b=1){const c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p)),closed),g=new T3.TubeGeometry(c,seg,r,r<.05?5:10,closed);if(e!=1||b!=1){const q=g.attributes.position,m=q.count/(seg+1),v=new T3.Vector3();for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),k=b+(e-b)*i/seg;for(let j=0;j<m;j++){v.fromBufferAttribute(q,i*m+j).sub(o).multiplyScalar(k).add(o);q.setXYZ(i*m+j,v.x,v.y,v.z)}}}const m=new T3.Mesh(g,mat);parent.add(m);m.curve=c;return m}
muscle(M,part,H,r){const G=T3,n=M.pos.length/3,g=new G.BufferGeometry();g.setAttribute('position',new G.BufferAttribute(M.pos,3));g.setIndex(new G.BufferAttribute(M.idx,1));g.setAttribute('normal',new G.BufferAttribute(M.N,3));g.setAttribute('ao',new G.BufferAttribute(M.ao,1));
const hk=part=='V'&&hurt3(r),key='st'+(hk||'');if(!M[key]){const dep=new Float32Array(n),mv=new Float32Array(n*3),hw=new Float32Array(n),pA=new Float32Array(n),pF=new Float32Array(n),ft=new Float32Array(n),Sx=H.S,Rr=H3.crs([0,1,0],H3.ax),ur=H3.nrm(Rr),up=H3.crs(H3.ax,ur);
 for(let i=0;i<n;i++){const p=[M.pos[i*3],M.pos[i*3+1],M.pos[i*3+2]],l=H3.loc(p);let v;
  if(part=='V'){const inL=Sx.lvI(l),inR=Math.max(Math.min(Sx.rvO(l)+Sx.rvW,Sx.oI(p)),-Sx.lvO(l)),cv=Math.max(0,Math.min(inL,inR)),hu=Math.max(0,-Sx.hull(p,l)),top=l[0]>.5?Math.max(0,Math.min(1,(p[1]-2.6)/1)):0;dep[i]=hu/(hu+cv+.03)*(1-top);
   const o=Sx.lvO(l),k=.13+.4*dep[i];if(o<.15){const q=Math.hypot(l[0],l[1])||1,z=Math.min(1,q);v=H3.L(-l[0]/q*k*z,-l[1]/q*k*z,0)}else v=H3.L(-.5,0,0).map(x=>x*Math.min(1,(o-.15)*1.5)*(1-.9*top))}
  else{const c=Sx.raO(p)<Sx.laO(p)?[-5.6,2.3,-1.3]:[-2.8,3,-3.9];v=H3.nrm(H3.add(c,p,-1)).map(x=>x*.2);dep[i]=Math.max(0,Math.min(1,(p[0]+6.5)/6))}
  // fat lies in the grooves, on the outer surface only
  if(part=='V'&&dep[i]<.3&&Sx.hull(p,l)>-.08)ft[i]=Math.min(1,1.05*H.groove(l,Sx.lvO(l),Sx.rvO(l)));
  mv.set(v,i*3);if(hk){const[c,q]=HURT[hk],d=H3.len(H3.add(p,c,-1));hw[i]=(hk!='rvot'&&Sx.lvO(l)>.12||hk=='rvot'&&Sx.lvO(l)<.1)?0:1-Math.min(1,Math.max(0,(d-q*.72)/(q*.4)))}
  // phase maps: several rotors for fibrillation, one lap around the tricuspid valve for flutter
  const[x,y,z]=p,a=Math.sin(.75*x+.5*y+1)+Math.sin(.8*z-.45*x+.3),b=Math.sin(.8*y-.5*z+2)+Math.cos(.7*x+.65*z);pA[i]=Math.atan2(b,a)/6.2832+.12*Math.sin(1.3*x+y);
  if(part=='A'){const c=H3.add(p,Sx.TV,-1),th=Math.atan2(H3.dot(c,up),H3.dot(c,ur));pF[i]=Sx.raO(p)<Sx.laO(p)+.1?th/6.2832:.1+H3.len(H3.add(p,[-3.9,1.6,-2.9],-1))/18}}
 M[key]={dep,mv,hw,pA,pF,ft}}
const K=M[key];g.setAttribute('fat',new G.BufferAttribute(K.ft,1));g.setAttribute('dep',new G.BufferAttribute(K.dep,1));g.setAttribute('mv',new G.BufferAttribute(K.mv,3));g.setAttribute('hw',new G.BufferAttribute(K.hw,1));g.setAttribute('ph',new G.BufferAttribute(r.id=='fl'?K.pF:K.pA,1));
const z=M.zero=M.zero||new G.BufferAttribute(new Float32Array(n),1);g.setAttribute('ac',z);g.setAttribute('ap2',z);
const cha=part=='V'?r.chaos=='V':r.chaos=='A'||r.id=='fl',U={t:0,tc:-1e5,tp:-1e5,r0c:-900,r1c:-800,r0p:-900,r1p:-800,n:r.id=='fl'?20:part=='V'?20:25,mode:cha?1:0,beat:1,map:0,endc:0,dead:r.id=='antq'?1:0,atr:part=='A'?1:0,cutp:S3.open?(part=='V'?.348:.548):99};
const u=Object.fromEntries(Object.entries(U).map(([k,v])=>[k,{value:v}]));u.rest={value:this.col('--rest3')};u.act={value:this.col('--act')};u.rec={value:this.col('--rec')};u.fatc={value:this.col('--fat3')};for(const[k,v]of[['hax',H3.ax],['has',H3.as],['hat',H3.at]])u[k]={value:new G.Vector3(...v)};
const m=new G.Mesh(g,new G.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,side:G.DoubleSide,extensions:{derivatives:true}}));m.u=u;m.M=M;m.part=part;this.rot.add(m);return m}
times(m,a){const H=this.H,M=m.M,f=H3.field(H,m.part,a.kind,a.end),key='a'+m.part+a.kind+Math.round(a.end);if(!M[key]){const G0=(H.full||H)[m.part=='V'?'MV':'MA'],n=M.pos.length/3,A=new Float32Array(n);for(let i=0;i<n;i++)A[i]=Math.min(a.end,(H3.sample(G0,f.T,[M.tp[i*3],M.tp[i*3+1],M.tp[i*3+2]])+(m.part=='A'&&M.ex[i]>.4?M.ex[i]/.18:0))*f.k);M[key]=new T3.BufferAttribute(A,1)}return M[key]}
build(){const r=this.r=this.p.r,G=T3;this.dark=matchMedia('(prefers-color-scheme:dark)').matches+document.documentElement.dataset.theme;
this.rot.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});this.rot.clear();this.lay.innerHTML='';this.lab=[];
const H=this.H=H3D.detail(shapeOf(r),S3.open?1:0),clip=S3.open?[new G.Plane(new G.Vector3(...H3.at).negate(),.55)]:[];
this.V=this.muscle(H.DV,'V',H,r);this.A=this.muscle(H.DA,'A',H,r);
const ph=(c,o={})=>new G.MeshPhongMaterial({color:c,side:G.DoubleSide,shininess:30,clippingPlanes:clip,...o});
const ring=ph(0xefe3cf),leaf=ph(0xf3e6d6,{shininess:45,specular:0x555555}),cord=ph(0xf6ecdd);
// great vessels: hollow, with cut ends. Left out of the open heart, where they would cover the chambers
if(!S3.open)for(const[M,c]of[[H.R,0xe2827c],[H.B,0x8497d8]]){const g=new G.BufferGeometry();g.setAttribute('position',new G.BufferAttribute(M.pos,3));g.setAttribute('normal',new G.BufferAttribute(M.N,3));g.setAttribute('ao',new G.BufferAttribute(M.ao,1));g.setIndex(new G.BufferAttribute(M.idx,1));this.rot.add(new G.Mesh(g,new G.ShaderMaterial({vertexShader:WV,fragmentShader:WF,uniforms:{col:{value:new G.Color(c)},hat:{value:new G.Vector3(...H3.at)},cutp:{value:99}},side:G.DoubleSide})))}
// ligament between pulmonary artery and aortic arch (the closed ductus)
if(!S3.open)this.tube([[-.65,6.3,-2.3],[-.95,6.75,-3],[-1.15,6.9,-3.6]],.2,ring,12);
const rg=(c,a,rx,ry,tl=.11)=>{const n=H3.nrm(a),x=H3.nrm(H3.crs([0,1,.2],n)),y=H3.crs(n,x);return this.tube([...Array(16).keys()].map(i=>{const q=i*Math.PI/8;return H3.add(H3.add(c,x,Math.cos(q)*rx),y,Math.sin(q)*ry)}),tl,ring,60,this.rot,true)};
// the mitral ring is D-shaped, flat towards the aorta
const mr=q=>1.2-.38*Math.exp(-(((((q-.56+9.4248)%6.2832+6.2832)%6.2832-3.1416)/.75)**2));this.tube([...Array(24).keys()].map(i=>{const q=i*Math.PI/12;return H3.add(H3.add(H.S.MV,H3.as,Math.cos(q)*mr(q)),H3.at,Math.sin(q)*mr(q))}),.1,ring,72,this.rot,true);
rg(H.S.TV,H3.ax,1.35,1.55);
// valve leaflets, half open, and the cords that tie their edges to the papillary muscles. Angles run from the patient's right (0) to the front (90).
const lp=(c,rx,ry,m,hw,d,sc,tips)=>{const nu=30,nv=8,ps=[],ix=[],P=(u,v)=>{const q=(m+(u*2-1)*hw)*Math.PI/180,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),3)),.6)*(sc?.86+.14*Math.abs(Math.cos(u*Math.PI*sc)):1),k=1-v*(.16+.36*e)-.1*Math.sin(v*Math.PI)*e;return H3.add(H3.add(H3.add(c,H3.as,Math.cos(q)*(rx||mr(q))*k),H3.at,Math.sin(q)*(ry||mr(q))*k),H3.ax,d*v*(.22+.78*e))};
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)ps.push(...P(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();this.rot.add(new G.Mesh(g,leaf));
 for(const[tip,us]of tips)for(const u of us){const e=P(u,.97),mid=H3.add(H3.add(tip,H3.add(e,tip,-1),.55),H3.ax,.06),b=H3.add(e,tip,-1),f=H3.add(tip,b,.7),w=P(Math.min(.95,u+.06),.9);this.tube([tip,mid,e],.022,cord,6);this.tube([f,w],.016,cord,2)}};
const tp=k=>{const c=H.pap[k];return c[c.length-1].slice(0,3)},PL_=tp('LP'),PA_=tp('LA');
lp(H.S.MV,0,0,45,62,1.75,0,[[PL_,[.12,.24,.36]],[PA_,[.64,.76,.88]]]);lp(H.S.MV,0,0,225,118,1.15,3,[[PA_,[.1,.2,.3,.42]],[PL_,[.58,.7,.8,.9]]]);
const RA_=tp('RA'),RP_=tp('RP'),RS_=tp('RS');lp(H.S.TV,1.42,1.5,60,62,1.55,2,[[RA_,[.15,.3,.45]],[RS_,[.75,.88]]]);lp(H.S.TV,1.42,1.5,180,58,1.1,0,[[RS_,[.2,.35]],[RP_,[.65,.8,.9]]]);lp(H.S.TV,1.42,1.5,-60,62,1.25,2,[[RP_,[.15,.3,.45]],[RA_,[.7,.85]]]);
// coronary arteries laid onto the outer surface
const snap=p=>{let q=p;for(let i=0;i<14;i++){const f=x=>H.S.hull(x,H3.loc(x))-.05,v=f(q),e=.05,g=[0,1,2].map(j=>{const d=[...q];d[j]+=e;return(f(d)-v)/e}),l=H3.dot(g,g)||1;q=H3.add(q,g,-v/l)}return q},dens=(a,k=6)=>{const c=new G.CatmullRomCurve3(a.map(p=>new G.Vector3(...p)));return c.getPoints(a.length*k).map(v=>snap([v.x,v.y,v.z]))};
const ART={LAD:[[-2.3,3.4,-.7],...dens([LLOC(1.3,2.75,-3),LLOC(1.75,2.6,-1.6),LLOC(1.6,2.6,.2),LLOC(1.4,2.35,2.2),LLOC(.9,1.5,4),LLOC(.4,.9,5)])],D1:dens([LLOC(1.72,2.6,-1.3),LLOC(.2,3,-.2),LLOC(-1.2,2.7,1.2),LLOC(-1.8,1.9,2.6)]),LCx:[[-2.3,3.4,-.7],...dens([LLOC(.4,2.9,-3.1),LLOC(-1.5,2.4,-3.15),LLOC(-2.7,.6,-3.15),LLOC(-2.5,-1.3,-3.1),LLOC(-1.5,-2.4,-3)])],OM:dens([LLOC(-2.65,.9,-3),LLOC(-2.95,.4,-1),LLOC(-2.7,.1,1.5)]),RCA:[[-3,3.1,.2],...dens([LLOC(3.6,2.7,-3),LLOC(5,1.3,-3),LLOC(5.1,-.5,-3),LLOC(4,-2.2,-3),LLOC(2.2,-2.8,-3),LLOC(1.7,-2.7,-1.4),LLOC(1.5,-2.5,1),LLOC(.9,-1.7,3.4)])],
 D2:dens([LLOC(1.62,2.6,.2),LLOC(.5,2.9,1.2),LLOC(-.5,2.5,2.5),LLOC(-.9,1.8,3.6)]),OM2:dens([LLOC(-2.6,-.9,-3.1),LLOC(-2.9,-1.2,-1.4),LLOC(-2.5,-1.3,.8)]),AM:dens([LLOC(5.15,-.1,-3),LLOC(5.3,-.1,-1.4),LLOC(5,.1,.6),LLOC(4.3,.3,2.2)]),CB:dens([LLOC(3.3,2.8,-3.1),LLOC(3.6,3,-2.2),LLOC(3.4,3.1,-1.1)]),PL:dens([LLOC(2,-2.8,-3.05),LLOC(.6,-3,-2.9),LLOC(-.3,-2.9,-1.6),LLOC(-.7,-2.7,.4)])};
// [thickness, parent, where it leaves the parent]; thin side twigs are added below
const AR={LAD:[.135],LCx:[.125],RCA:[.14],D1:[.09,'LAD',.25],D2:[.08,'LAD',.41],OM:[.095,'LCx',.5],OM2:[.08,'LCx',.75],AM:[.08,'RCA',.45],CB:[.06,'RCA',.1],PL:[.085,'RCA',.66]};
const hk=hurt3(r),cu=CULP[hk];this.art=[];const twig=(k,i,sd,c)=>{const q=ART[k],p=q[i],a=H3.nrm(H3.add(q[Math.min(q.length-1,i+1)],q[i-1],-1)),f=x=>H.S.hull(x,H3.loc(x)),n=H3.nrm([0,1,2].map(j=>{const e=[...p];e[j]+=.06;return f(e)-f(p)})),s=H3.crs(n,a),z=.5+.5*H3D.noise(i*1.7,k.length*3.1,sd*2.3),L=1+1.1*z;
 const b=dens([p,H3.add(H3.add(p,a,L*.45),s,sd*L*.3),H3.add(H3.add(p,a,L*.85),s,sd*L*.8),H3.add(H3.add(p,a,L*1.2),s,sd*L*1.1)],4);this.art.push(this.tube(b,.042,ph(c,{clippingPlanes:clip}),b.length*2,this.rot,false,.35))};
for(const k in ART){const[w,pa,at0]=AR[k],wel=/^well/.test(r.id)||r.id=='antq',cl=wel||!cu?2:cu[0]==k?cu[1]:cu[0]==pa&&at0>=cu[1]?0:2,N=ART[k].length-1,c0=ph(0xb01a30,{clippingPlanes:clip,shininess:60}),sub=(a,b,c)=>{const q=ART[k].slice(Math.round(a*N),Math.round(b*N)+1);if(q.length>1)this.art.push(this.tube(q,w,c,q.length*4,this.rot,false,1-.6*b,1-.6*a))};
 const gone=ph(0x8d8186,{clippingPlanes:clip});if(cl<1){if(cl>0)sub(0,cl,c0);sub(cl,1,gone)}else sub(0,1,c0);
 for(let i=k=='LAD'?15:k.length<3||k=='OM2'?7:11,sd=1;i<N-2;i+=k.length<3?6:5,sd=-sd)twig(k,i,sd,i/N>cl?0x8d8186:0xb01a30)}
// cardiac veins: great vein beside the LAD and round the left groove into the coronary sinus, middle vein in the back groove, small vein on the right
const VN=[[dens([LLOC(.75,1.1,4.3),LLOC(1.65,2.2,2.2),LLOC(1.95,2.6,.2),LLOC(2,2.65,-1.7),LLOC(1,2.95,-2.9),LLOC(-.9,2.8,-2.95),LLOC(-2.5,1.2,-2.95),LLOC(-2.75,-.9,-2.9)]),.085,1.5],[dens([LLOC(-2.75,-.9,-2.9),LLOC(-1.8,-2.3,-3.05),LLOC(-.2,-2.95,-3.15),LLOC(1.5,-2.95,-3.25)]),.13,1.9],[dens([LLOC(1.15,-1.7,3.3),LLOC(1.8,-2.45,1),LLOC(2,-2.75,-1.4),LLOC(1.6,-2.9,-3.1)]),.08,1.5],[dens([LLOC(5,.9,-2.8),LLOC(4.9,-1,-2.8),LLOC(3.6,-2.5,-2.85),LLOC(2,-2.9,-3.1)]),.06,1.5],[dens([LLOC(-2.1,-1.2,2.6),LLOC(-2.5,-1.7,.6),LLOC(-2.3,-2,-1.4),LLOC(-1.9,-2.3,-2.9)]),.065,1.5]];
this.vein=VN.map(([q,w,z])=>this.tube(q,w,ph(0x5a6fc0,{clippingPlanes:clip,shininess:50}),q.length*3,this.rot,false,z,1));
if(cu&&r.id!='pace'){const wel=/^well/.test(r.id),old=r.id=='antq',a=ART[cu[0]],p=a[Math.round(cu[1]*(a.length-1))],l=H3.loc(p),tx=wel?'LAD critically narrowed':old?'LAD occlusion, days ago':cu[2];this.cu={tx,cut:S3.open&&l[1]>.55};if(!this.cu.cut){this.mark(p,wel?'◯':'×',tx,'art',H3.nrm(H3.L(l[0]-.8,l[1],-.5)));this.cu.m=this.lab[this.lab.length-1]}}else this.cu=null;
// conduction system: solid where it is in sight, faint where muscle covers it
const wire=this.col('--wire'),live=this.col('--live');this.ln={};for(const k in LINE3){if(k=='ap'&&!r.ap)continue;const u={wire:{value:wire},live:{value:live},a:{value:0},f:{value:0},rv:{value:0}},mk=op=>new G.ShaderMaterial({vertexShader:TV,fragmentShader:TF,transparent:op<1,depthTest:op==1,depthWrite:op==1,uniforms:{...u,op:{value:op}}}),R0=k=='sa'||k=='ba'?.06:k=='la'||k=='lp'?.1:.12;
 const a=this.tube(LINE3[k],R0,mk(1)),b=this.tube(LINE3[k],R0,mk(.55));b.renderOrder=5;const s=new G.Mesh(new G.SphereGeometry(.22,14,10),new G.MeshBasicMaterial({color:live,depthTest:false,transparent:true}));s.renderOrder=6;this.rot.add(s);this.ln[k]={u,s,c:a.curve}}
const dot3=(p,q,c)=>{const s=new G.Mesh(new G.SphereGeometry(q,14,10),new G.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));s.position.set(...p);s.renderOrder=5;this.rot.add(s);return s};
dot3(PT.SA,.24,wire);dot3(PT.AV,.24,wire);
for(const[x,y]of r.x||[])this.mark(PL[x+','+y],'×','');for(const[x,y]of r.star||[])dot3(PL[x+','+y],.27,live);
this.spin=null;if(r.spin){let c,q,a;if(r.id=='fl'){c=H.S.TV;q=1.75;a=H3.ax}else if(r.id=='avnrt'){c=PT.AV;q=.5;a=[0,0,1]}else{c=snap(PT.PVC);q=1;a=H3.nrm(H3.add(c,H3.L(0,0,1),-1))}
 const u=H3.nrm(H3.crs([0,1,0],a)),v=H3.crs(a,u),P0=[...Array(24).keys()].map(i=>{const z=i*Math.PI/12,p=H3.add(H3.add(c,u,Math.cos(z)*q),v,Math.sin(z)*q);return r.id=='vt'?snap(p):p}),m=this.tube(P0,.06,new G.MeshBasicMaterial({color:live,depthTest:false,transparent:true,opacity:.75}),70,this.rot,true);m.renderOrder=5;this.spin={c:m.curve,s:dot3(c,.24,live),T:r.spin[1]}}
if(r.lead){const m=this.tube([[-5.8,7.6,-1.6],[-5.8,4,-1.3],[-5.4,2.2,-.7],H3.L(3.6,-.2,-2.5),H3.L(3.6,-.3,.6),PT.APEXRV],.09,new G.MeshPhongMaterial({color:this.col('--ink')}));dot3(PT.APEXRV,.16,live)}
if(r.rim||r.fluid){const q=H3.mesh(p=>{const l=H3.loc(p);return Math.min(H.S.hull(p,l),H.S.raO(p),H.S.laO(p))-(r.fluid?.95:.3)},[-9.4,-6,-7.6],[6.6,6.6,6.8],.4),g=new G.BufferGeometry();g.setAttribute('position',new G.BufferAttribute(q.pos,3));g.setIndex(new G.BufferAttribute(q.idx,1));g.computeVertexNormals();const m=new G.Mesh(g,new G.MeshPhongMaterial({color:r.fluid?0x7f8be0:0xe58a00,transparent:true,opacity:r.fluid?.3:.28,side:G.FrontSide,depthWrite:false,clippingPlanes:clip}));m.renderOrder=3;this.rot.add(m)}
// heart vector and QRS loop
let mx=.4;const pts=[];for(const[a,z]of r.qs.slice(0,r.id=='bidi'?2:1))for(let u=a;u<=z;u+=2){const v=vec3(r,u);pts.push(v);mx=Math.max(mx,H3.len(v))}if(!r.qs.length)for(let u=0;u<W;u+=20)mx=Math.max(mx,H3.len(vec3(r,u)));this.vk=5.2/mx;
this.vg=new G.Group();this.rot.add(this.vg);const lg=new G.BufferGeometry().setFromPoints(pts.map(v=>new G.Vector3(...H3.add(HC,v,this.vk))));const ln=new G.Line(lg,new G.LineBasicMaterial({color:this.col('--ink'),depthTest:false,transparent:true}));ln.renderOrder=7;this.vg.add(ln);
const am=new G.MeshBasicMaterial({color:this.col('--vec3'),depthTest:false,transparent:true});this.sh=new G.Mesh(new G.CylinderGeometry(.13,.13,1,12).translate(0,.5,0),am);this.tip=new G.Mesh(new G.ConeGeometry(.36,.8,16).translate(0,-.4,0),am);this.sh.renderOrder=this.tip.renderOrder=8;this.vg.add(this.sh,this.tip);
// labels sit inside the open heart, and on the side where the closed heart shows that chamber
const O=S3.open;for(const[n,p,q,d]of[['SA',PT.SA,[-6.2,4.6,-.6],[-.5,.7,.6]],['AV',H3.add(PT.AV,[-.5,-.4,0])],['RA',[-6.2,2.3,-1.2],[-7.2,2,-.6],[-1,0,.5]],['LA',[-2.4,3.3,-4.1],[-2.6,3,-5.6],[0,.1,-1]],['RV',LLOC(3.6,-.2,-.6),LLOC(5,.3,0),H3.as],['LV',LLOC(-.4,0,.6),LLOC(-2.6,.6,1.2),H3.L(-1,.45,.3)],['Aorta',0,[-3.9,6.2,-.9],[0,.5,.85]],['Pulmonary artery',0,[-.9,5.5,.4],[0,.5,.85]]])if(O?p:q)this.mark(O?p:q,'',n,'lb',O?0:d);
for(const n in CHEST)this.mark(CHEST[n],'●',n,'el');
// lead axes: solid towards the positive end, dashed towards the negative end, with a bead that follows the trace
this.ax={axl:new G.Group(),axc:new G.Group()};this.rot.add(this.ax.axl,this.ax.axc);this.bead=[];const vis=op=>({transparent:op<1,opacity:op,depthTest:op==1,depthWrite:op==1});
for(const n of NAMES){const ch=!!CHEST[n],grp=this.ax[ch?'axc':'axl'],col=this.col(ch?'--axc':'--axl'),d=leadDir(n),l=ch?H3.len(H3.add(CHEST[n],HC,-1)):AXL,b=ch?AXB:AXL,at=x=>H3.add(HC,d,x);
 for(const op of[1,.3]){const m=new G.MeshBasicMaterial({color:col,...vis(op)}),ro=op<1?4:0;this.tube([at(0),at(l-(ch?.15:.5))],.055,m,1,grp).renderOrder=ro;for(let x=.35;x<b;x+=.62)this.tube([at(-x),at(-Math.min(b,x+.34))],.04,m,1,grp).renderOrder=ro;
  if(!ch){const c=new G.Mesh(new G.ConeGeometry(.2,.6,14),m);c.position.set(...at(l-.25));c.quaternion.setFromUnitVectors(new G.Vector3(0,1,0),new G.Vector3(...d));c.renderOrder=ro;grp.add(c)}}
 if(!ch){this.mark(at(l+.5),'',n+' +','ax axl');this.mark(at(-b-.4),'','−','ax axl')}else this.mark(at(-b-.3),'','−','ax axc');
 const s=new G.Mesh(new G.SphereGeometry(.2,14,10),new G.MeshBasicMaterial({color:col,depthTest:false,transparent:true}));s.renderOrder=6;grp.add(s);this.bead.push({n,s,d,l,b})}
const ci=this.tube([...Array(32).keys()].map(i=>H3.add(HC,[Math.cos(i*Math.PI/16)*AXL,Math.sin(i*Math.PI/16)*AXL,0])),.025,new G.MeshBasicMaterial({color:this.col('--axl'),transparent:true,opacity:.5}),96,this.ax.axl,true);
this.wv=this.wa=undefined;this.view=null}
mark(p,sym,txt,cls='',dir=0){const e=document.createElement('span');e.className='mk '+cls;if(sym){const b=document.createElement('b');b.textContent=sym;e.append(b)}e.append(txt);this.lay.append(e);this.lab.push({p:new T3.Vector3(...p),e,cls,dir})}
size(){const w=this.el.clientWidth,h=this.cv.clientHeight;if(w!=this.w||h!=this.hh){this.w=w;this.hh=h;this.g.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();return true}}
act(m,part){const r=this.r;let c=null,p=null;for(const o of[0,W])for(const a of r.acts)if(a.r==part&&t+o>=a.t){const q={a,s:a.t-o};if(!c||q.s>c.s){p=c;c=q}else if(!p||q.s>p.s)p=q}
const u=m.u,g=m.geometry,set=(n,x,k)=>{u['t'+k].value=x?x.s:-1e5;u['r0'+k].value=x?x.a.r0-x.a.t+x.s:-900;u['r1'+k].value=x?x.a.r1-x.a.t+x.s:-800;const b=x?this.times(m,x.a):m.M.zero;if(g.attributes[n]!=b)g.setAttribute(n,b)};
set('ac',c,'c');set('ap2',p,'p');u.t.value=t;u.beat.value=S3.beat?1:0;u.map.value=S3.map?1:0;u.endc.value=c?c.a.end:0;return c}
draw(){if(!this.el.offsetParent)return;const dk=matchMedia('(prefers-color-scheme:dark)').matches+document.documentElement.dataset.theme;const vkey=[this.p.r.id,S3.open,dk].join();if(vkey!=this.vkey){this.vkey=vkey;this.build();this.size()}else this.size();
const r=this.r,G=T3,cV=this.act(this.V,'V'),cA=this.act(this.A,'A');
const ln={};for(const o of[0,W])for(const e of r.e){if(e.k!='l')continue;const u=t+o-e.t;if(u>=0&&(!ln[e.id]||u<ln[e.id].u))ln[e.id]={e,u}}
for(const k in this.ln){const K=this.ln[k],c=ln[k];let a=0,h=0;if(c){const{e,u}=c,m=e.stop||1,f=Math.min(1,u/e.d)*m;a=u<e.d?1:Math.max(0,1-(u-e.d)/90);h=u<e.d;K.u.f.value=f;K.u.rv.value=e.rev?1:0;if(h)K.s.position.copy(K.c.getPointAt(e.rev?1-f:f))}K.u.a.value=a;K.s.visible=!!h}
if(this.spin){const q=(t%this.spin.T)/this.spin.T;this.spin.s.position.copy(this.spin.c.getPointAt(q))}
for(const m of this.art)m.visible=S3.art||!!CULP[hurt3(r)]&&r.hurt;for(const m of this.vein)m.visible=S3.art;
this.vg.visible=S3.vec;if(S3.vec){const v=vec3(r,t),l=H3.len(v)*this.vk,d=new G.Vector3(...H3.nrm(v)),q=new G.Quaternion().setFromUnitVectors(new G.Vector3(0,1,0),d),s=l>.12;this.sh.visible=this.tip.visible=s;if(s){const hd=Math.min(1,l/1.4);this.sh.position.set(...HC);this.sh.quaternion.copy(q);this.sh.scale.set(1,Math.max(.01,l-.6*hd),1);this.tip.position.set(...HC).addScaledVector(d,l);this.tip.quaternion.copy(q);this.tip.scale.setScalar(hd)}}
let bm=.4;for(const{n}of this.bead){const s=signals(r)[n];bm=Math.max(bm,s.max,-s.min)}for(const k in this.ax)this.ax[k].visible=!!S3[k];for(const{n,s,d,l,b}of this.bead){const x=ecg(r,t,n)/bm*6;s.position.set(...H3.add(HC,d,Math.max(-b,Math.min(l,x))))}
// step back far enough to keep the axes or electrodes in the picture
const wide=S3.axc||S3.el?1.42:S3.axl?1.32:1.06,tg=S3.axc||S3.el||S3.axl?new G.Vector3(...HC).lerp(new G.Vector3(-1.5,1.9,-.7),.35):new G.Vector3(-1.5,1.9,-.7),d=C3.d*wide*Math.max(1,1.12/this.cam.aspect);this.cam.position.set(tg.x+d*Math.sin(C3.yaw)*Math.cos(C3.pitch),tg.y+d*Math.sin(C3.pitch),tg.z+d*Math.cos(C3.yaw)*Math.cos(C3.pitch));this.cam.lookAt(tg);
this.g.render(this.sc,this.cam);
const cd=[Math.sin(C3.yaw)*Math.cos(C3.pitch),Math.sin(C3.pitch),Math.cos(C3.yaw)*Math.cos(C3.pitch)];for(const{p,e,cls,dir}of this.lab){const on=dir&&H3.dot(dir,cd)<.15?false:cls=='lb'?S3.lab:cls=='el'?S3.el||S3.axc:cls=='ax axl'?S3.axl:cls=='ax axc'?S3.axc:true,q=p.clone().project(this.cam);e.style.display=on&&Math.abs(q.x)<1&&Math.abs(q.y)<1?'':'none';e.style.transform=`translate(${((q.x+1)/2*this.w).toFixed(1)}px,${((1-q.y)/2*this.hh).toFixed(1)}px)`}
const L0=$('v3').value,cha=r.chaos||r.id=='fl';let s='';if(NAMES.includes(L0)){const v=vec3(r,t),x=ecg(r,t,L0);s=`You look from ${L0}. An arrow towards you makes ${L0} go up, an arrow away makes it go down. Now: ${Math.abs(x)<.05?'near the baseline':x>0?'up':'down'}.`;if(Math.abs(x)>=.05&&x*H3.dot(v,leadDir(L0))<0)s+=r.id=='swap'?' The arm cables are swapped, so this lead does not follow the arrow.':' One arrow is a simplification of the whole heart: right now this lead does not follow it.'}
else if(S3.map)s=(r.chaos=='V'?'No fixed order: rotating waves.':cV?`Ventricles: red first, violet last, ${Math.round(cV.a.end)} ms in all. One band is 10 ms.`:'')+(cha&&r.chaos!='V'?' The atria have a rotating wave instead of a fixed order.':'');
else if(this.cu&&(this.cu.cut||this.cu.m.e.style.display=='none'))s=this.cu.tx+(this.cu.cut?'. That part is cut away in the open heart: switch off “Open heart” to see it.':', on the far side of the heart from here.');
if(!s&&(S3.axl||S3.axc))s='Lead axes: the solid end is positive, the dashed end is negative. The bead follows the trace, towards the solid end when the lead goes up.';
if(this.ct!=s){this.ct=s;this.cap.textContent=s}}}
const clampP=x=>Math.max(-1.45,Math.min(1.45,x)),turned=()=>{if(!run)draw()},zoom3=k=>{C3.d=Math.max(12,Math.min(45,C3.d*k));turned()};
const goView=(n,now)=>{let y,p;if(VIEWS[n]){y=VIEWS[n][1]*Math.PI/180;p=VIEWS[n][2]*Math.PI/180}else{const d=leadDir(n);y=Math.atan2(d[0],d[2]);p=Math.asin(d[1])}p=clampP(p);
 y=C3.yaw+((y-C3.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){C3.yaw=y;C3.pitch=p;draw();return}
 const a=C3.yaw,b=C3.pitch,t0=performance.now(),me=C3.to={};const go=n=>{if(C3.to!=me)return;const k=Math.min(1,(n-t0)/600),e=k*k*(3-2*k);C3.yaw=a+(y-a)*e;C3.pitch=b+(p-b)*e;if(!run)draw();if(k<1)requestAnimationFrame(go);else C3.to=null};requestAnimationFrame(go)};
const TOG=[['open','Open heart'],['beat','Beating'],['vec','Vector'],['map','Activation map'],['art','Coronary vessels'],['lab','Labels'],['el','Electrodes'],['axl','Limb lead axes'],['axc','Chest lead axes']];
$('b3').innerHTML=`<label>View from <select id="v3"><option value="">Free</option><optgroup label="Sides">${Object.entries(VIEWS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</optgroup><optgroup label="ECG leads">${NAMES.map(n=>`<option>${n}</option>`).join('')}</optgroup></select></label>${TOG.map(([k,n])=>`<button data-t="${k}">${n}</button>`).join('')}<button data-z=".85" aria-label="Zoom in">+</button><button data-z="1.18" aria-label="Zoom out">−</button><span id="m3" role="status"></span>`;
Object.assign(S3,S.o3||{});if(S.o3&&S.o3.v!=2){S3.art=true;S3.v=2}
const show3=()=>{const on=S.d3&&T3;$('m').classList.toggle('three',!!on);$('d3').textContent=S.d3?'2D heart':'3D heart';$('b3').className=S.d3&&!(Q&&!Q.done)?'on':'';for(const b of $('b3').querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',!!S3[b.dataset.t])};
const start3=()=>{$('m3').textContent='Loading the 3D heart';show3();load3().then(()=>new Promise(r=>setTimeout(r,30))).then(()=>{if(!S.d3)return;for(const p of[A,B])p.v3=p.v3||new View3(p);$('m3').textContent='';show3();$('v3').value=S3.open?'open':'front';goView($('v3').value,true);lkey='';draw()}).catch(()=>{S.d3=false;save();show3();$('b3').className='on fail';$('m3').textContent='The 3D heart could not start here (no connection to the 3D library, or no WebGL). The 2D heart still works.'})};
$('d3').onclick=()=>{S.d3=!S.d3;save();if(S.d3)start3();else{$('m3').textContent='';show3();lkey='';draw()}};
$('b3').onclick=e=>{const{t:k,z}=e.target.dataset;if(z)zoom3(+z);if(k){S3[k]=!S3[k];S.o3={...S3};save();show3();if(k=='open'){$('v3').value=S3.open?'open':'front';draw();goView($('v3').value)}else draw()}};
$('v3').onchange=e=>{if(!e.target.value)return;if(NAMES.includes(e.target.value)&&S.leads!='all'&&!LAY.L.includes(e.target.value)){S.leads='all';$('leads').value='all'}goView(e.target.value);draw()};
