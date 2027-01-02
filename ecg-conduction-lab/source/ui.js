// ---------- signals: 12 leads, sampled every millisecond, built once per rhythm ----------
const sg=x=>1/(1+Math.exp(-x));
const NAMES=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
const signals=r=>{if(r.sig)return r.sig;
 const c=Array.from({length:8},()=>new Float32Array(W));
 for(const[t,a,s,z]of r.w){const A=full(a),box=z!==undefined,from=Math.floor(box?t-60:t-5*s),to=Math.ceil(box?z+90:t+5*s);
  for(let u=from;u<=to;u++){const v=box?sg((u-t)/s)-sg((u-z)/(s*2)):Math.exp(-(((u-t)/s)**2)/2),i=(u%W+W)%W;for(let l=0;l<8;l++)c[l][i]+=A[l]*v}}
 for(const f of r.fn)for(let i=0;i<W;i++){const A=full(f(i));for(let l=0;l<8;l++)c[l][i]+=A[l]}
 let[I,II]=c;if(r.swap){const x=I;I=x.map(v=>-v);II=II.map((v,i)=>v-x[i])}
 const mix=f=>I.map((v,i)=>f(v,II[i])),o=[I,II,mix((a,b)=>b-a),mix((a,b)=>-(a+b)/2),mix((a,b)=>a-b/2),mix((a,b)=>b-a/2),...c.slice(2)];
 return r.sig=Object.fromEntries(NAMES.map((n,i)=>[n,{y:o[i],max:Math.max(...o[i]),min:Math.min(...o[i])}]))};
const ecg=(r,t,n)=>{const y=signals(r)[n].y,i=Math.floor(t),f=t-i,a=y[(i%W+W)%W];return a+(y[((i+1)%W+W)%W]-a)*f};
// Heart vector in the frontal plane from I and aVF; aVF is scaled up because augmented leads read smaller.
const vec=(r,t)=>[ecg(r,t,'I'),ecg(r,t,'aVF')*1.1547];
const axis=r=>{if(r.ax!==undefined)return r.ax;if(!r.qs.length)return r.ax=null;let x=0,y=0;const[a,,z]=r.qs[0],b=vec(r,a);for(let t=a;t<z;t++){const v=vec(r,t);x+=v[0]-b[0];y+=v[1]-b[1]}return r.ax=Math.round(Math.atan2(y,x)*180/Math.PI/5)*5};
const axisWord=a=>a>=-30&&a<=90?'normal':a<-30&&a>=-90?'left':a>90?'right':'extreme';
// ---------- state ----------
let S={a:'n',b:'lbbb',two:true,sp:.25,win:2000,leads:'key'};
try{Object.assign(S,JSON.parse(localStorage.getItem('ecg-lab')||'{}'))}catch{}
if(!by[S.a])S.a='n';if(!by[S.b])S.b='lbbb';if(!['key','limb','chest','all'].includes(S.leads))S.leads='key';
let t=190,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,last=0,Q=null;
const save=()=>{try{localStorage.setItem('ecg-lab',JSON.stringify(Q?{...S,...Q.prev}:S))}catch{}};
const groups=[...new Set(R.map(r=>r.grp))];
const opts=groups.map(g=>`<optgroup label="${g}">${R.filter(r=>r.grp==g).map(r=>`<option value="${r.id}">${r.name}</option>`).join('')}</optgroup>`).join('');
const wall=['RA','LA','RV','S','LV'];
// Both panels always show the same leads at the same height, so they can be compared line by line.
let LAY;
const layoutLeads=()=>{const rs=S.two?[by[S.a],by[S.b]]:[by[S.a]];let L;
 if(S.leads=='limb')L=NAMES.slice(0,6);else if(S.leads=='chest')L=NAMES.slice(6);else if(S.leads=='all')L=NAMES;
 else{let ks=rs.map(r=>r.key).filter(Boolean);if(!ks.length)ks=[['II','V1','V6']];const u=[];for(let i=0;i<6;i++)for(const k of ks)if(k[i]&&!u.includes(k[i])&&u.length<9)u.push(k[i]);L=NAMES.filter(n=>u.includes(n))}
 const w=A.svg.clientWidth||320,cols=L.length>6&&w>=640?2:1,per=Math.ceil(L.length/cols),MV=L.length<=3?32:24,rows=[];let y=0;
 for(let i=0;i<per;i++){let up=0,dn=0;for(let c=0;c<cols;c++)for(const r of rs){const s=signals(r)[L[c*per+i]];up=Math.max(up,s.max);dn=Math.min(dn,s.min)}
  const h=Math.max(L.length<=3?84:50,(up-dn)*MV+14),pad=(h-(up-dn)*MV)/2;rows.push({y,h,y0:y+pad+up*MV});y+=h}
 return{L,cols,per,MV,rows,h:Math.round(y),k:L.join()+cols+MV+rows.map(r=>r.y0|0)}};
class Panel{
constructor(key){this.key=key;const k=key,s=document.createElement('section');this.el=s;
const dash=i=>i=='sa'||i=='ba';
s.innerHTML=`<select class="pick" id="pick-${k}" aria-label="Rhythm ${k=='a'?'one':'two'}">${opts}</select><div class="ser"></div>
<div class="vis"><div><svg class="heart" viewBox="20 24 280 268" role="img" aria-label="Heart with the moving impulse"><defs>${wall.map(i=>`<clipPath id="${k}${i}"><path clip-rule="evenodd" d="${REG[i][0]}"/></clipPath>`).join('')}<clipPath id="${k}cA"><path clip-rule="evenodd" d="${REG.RA[0]}${REG.LA[0]}"/></clipPath><clipPath id="${k}cV"><path d="${REG.RV[0]}${REG.S[0]}${REG.LV[0]}"/></clipPath></defs>
<path class="fluid" fill="none" stroke="var(--rec)" stroke-width="16" stroke-linejoin="round" opacity=".4" d="M46 150Q42 208 100 247Q150 276 197 290Q252 270 268 204Q276 164 262 142"/>
<path fill="var(--cav)" d="M74 151L138 148L156 232Q96 214 74 160ZM178 146L232 141Q238 200 200 252Q180 210 178 152ZM74 72Q56 92 62 120Q68 132 94 132L138 126L138 72Q104 54 74 72ZM164 72L164 126L222 122Q246 114 242 92Q236 60 202 58Q178 58 164 72Z"/>
${wall.map(i=>`<path fill="var(--muscle)" fill-rule="evenodd" d="${REG[i][0]}"/><g clip-path="url(#${k}${i})"><rect class="rc" x="20" y="20" width="280" height="280" fill="var(--rec)" opacity="0"/><circle class="ac" r="0" fill="var(--act)"/></g>`).join('')}
<g class="wl"></g><path class="hurt" fill="#4b1420" opacity=".45"/>
<path class="rim" fill="none" stroke="#e58a00" stroke-width="4" stroke-dasharray="7 5" d="M52 150Q48 204 102 241Q150 270 196 287Q246 266 263 202Q271 160 254 138Q264 112 260 88Q250 41 202 41Q172 41 150 57Q104 30 65 52Q33 84 41 126Q44 144 52 150Z"/>
${wall.map(i=>`<path fill="none" stroke="var(--edge)" stroke-width="1" d="${REG[i][0]}"/>`).join('')}<path class="hl" fill="none" stroke="#e58a00" stroke-width="5" stroke-linejoin="round"/>
${Object.entries(LINE).map(([i,d])=>`<g class="ln-${i}"><path d="${d}" fill="none" stroke="var(--wire)" stroke-width="${dash(i)?1.2:i=='la'||i=='lp'?2.4:3}" ${dash(i)?'stroke-dasharray="2 4"':''}/><path class="on" d="${d}" pathLength="100" fill="none" stroke="var(--live)" stroke-width="4" stroke-linecap="round"/><circle class="hd" r="5.5" fill="var(--live)" stroke="#fff" stroke-width="1.5"/></g>`).join('')}
<path class="lead" d="M96 24Q92 110 118 190Q132 236 152 258" fill="none" stroke="var(--ink)" stroke-width="2.5"/>
<circle class="sn" cx="76" cy="74" r="6" fill="var(--wire)" stroke="#fff" stroke-width="1"/><circle cx="146" cy="138" r="6" fill="var(--wire)" stroke="#fff" stroke-width="1"/>
<path class="spin" pathLength="100" fill="none" stroke="var(--live)" stroke-width="4" stroke-linecap="round" stroke-dasharray="30 70"/><circle class="sh" r="5.5" fill="var(--live)" stroke="#fff" stroke-width="1.5"/>
<g class="marks"></g>
<text x="24" y="60" >SA</text><text x="112" y="122">AV</text><text x="84" y="102">RA</text><text x="196" y="98">LA</text><text x="96" y="180">RV</text><text x="204" y="212">LV</text><text class="apl" x="266" y="122"><tspan x="262">Acc.</tspan><tspan x="262" dy="14">path</tspan></text></svg>
<div class="now"><div><b></b><span></span></div><div class="dial"><svg viewBox="-60 -60 120 120" role="img" aria-label="Frontal axis dial"><path d="M0 0L38.1 -22A44 44 0 0 1 0 44Z" fill="var(--g1)"/><circle r="44" fill="none" stroke="var(--g2)"/><path d="M-44 0H44M0 -44V44M-38.1 -22L38.1 22M38.1 -22L-38.1 22M-22 -38.1L22 38.1M22 -38.1L-22 38.1" stroke="var(--g2)" stroke-width=".5"/><text x="51" y="4">I</text><text x="27" y="54">II</text><text x="-27" y="54">III</text><text x="0" y="57">aVF</text><text x="47" y="-27">aVL</text><text x="-46" y="-27">aVR</text><path class="loop" fill="none" stroke="var(--act)" stroke-width="1.5"/><line class="ar" stroke="var(--live)" stroke-width="3.5" stroke-linecap="round"/><circle class="at" r="3.5" fill="var(--live)"/></svg><span class="ax"></span></div></div></div>
<svg class="strip" role="img"></svg></div><div class="info"></div>`;
$('m').append(s);const q=c=>s.querySelector(c);this.q=q;this.sel=q('select');this.svg=q('.strip');
this.reg=Object.fromEntries(wall.map(i=>{const g=q(`g[clip-path="url(#${k}${i})"]`);return[i,[g.children[0],g.children[1]]]}));
this.ln=Object.fromEntries(Object.keys(LINE).map(i=>{const g=q('.ln-'+i);return[i,{g,on:g.children[1],hd:g.children[2],len:g.children[0].getTotalLength()}]}));
this.sel.onchange=()=>this.choose(this.sel.value);
q('.ser').onclick=e=>{const v=e.target.dataset.id;if(v){this.choose(v);q(`.ser [data-id="${v}"]`).focus()}};
const drag=e=>{const b=this.svg.getBoundingClientRect(),cw=b.width/LAY.cols,x=Math.min(.9999,Math.max(0,((e.clientX-b.left)%cw)/cw));t=Math.floor(t/S.win)*S.win+x*S.win;draw()};
this.svg.onpointerdown=e=>{pause();this.svg.setPointerCapture(e.pointerId);drag(e)};this.svg.onpointermove=e=>{if(e.buttons)drag(e)};this.load()}
choose(id){S[this.key]=id;const w=by[id].win;if(w&&S.win<w){S.win=w;$('win').value=w}$('pre').value='';save();this.load();draw()}
load(){const r=this.r=by[S[this.key]],q=this.q;this.sel.value=r.id;this.page=-1;this.nt='';
const ser=SER.find(x=>x[1].some(y=>y[0]==r.id));q('.ser').innerHTML=ser?`<span>${ser[0]}</span>`+ser[1].map(([i,n])=>`<button data-id="${i}" aria-pressed="${i==r.id}">${n}</button>`).join(''):'';
q('.info').innerHTML=`<p><strong>${r.rate}.</strong> ${r.mech}</p><div><h2>Look for</h2><ul>${r.look.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h2>Clinically</h2><p>${r.act}</p></div>`;
const show=(c,v)=>this.el.querySelectorAll(c).forEach(e=>e.style.display=v?'':'none');
show('.hurt',r.hurt);if(r.hurt)q('.hurt').setAttribute('d',r.hurt);show('.rim',r.rim);show('.fluid',r.fluid);show('.hl',r.hl);if(r.hl)q('.hl').setAttribute('d',REG[r.hl][0]);show('.lead',r.lead);show('.ln-ap',r.ap);show('.apl',r.ap);
show('.spin',r.spin);show('.sh',r.spin);if(r.spin){q('.spin').setAttribute('d',r.spin[0]);this.sl=q('.spin').getTotalLength()}
q('.marks').innerHTML=(r.x||[]).map(([x,y])=>`<path d="M${x-7} ${y-7}l14 14m0 -14l-14 14" stroke="#fff" stroke-width="7"/><path d="M${x-7} ${y-7}l14 14m0 -14l-14 14" stroke="var(--act)" stroke-width="4"/>`).join('')+(r.star||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="var(--live)" stroke="#fff" stroke-width="2"/>`).join('');
q('.wl').innerHTML=r.chaos?`<g clip-path="url(#${this.key}c${r.chaos})">${Array(9).fill(`<circle fill="var(--act)" opacity=".85"/>`).join('')}</g>`:'';
this.wl=[...q('.wl').querySelectorAll('circle')];
const a=axis(r),flip=r.id=='bidi';let d='',m=.1;
if(a!==null){const pts=[];for(const[x,z]of r.qs.slice(0,flip?2:1))for(let u=x;u<=z;u+=2){const v=vec(r,u);pts.push(v);m=Math.max(m,Math.hypot(...v))}d=pts.map((v,i)=>(i?'L':'M')+(v[0]/m*42).toFixed(1)+' '+(v[1]/m*42).toFixed(1)).join('')}
else for(const n of['I','aVF'])m=Math.max(m,signals(r)[n].max,-signals(r)[n].min);
this.vm=m;q('.loop').setAttribute('d',d);
q('.ax').textContent=a===null?'No fixed QRS axis':flip?'Axis alternates':`QRS axis ${a<0?'−'+-a:a}°, ${axisWord(a)}`}
strip(p){this.page=p;this.lk=LAY.k;const{L,cols,per,MV,rows,h}=LAY,w=this.w=this.svg.clientWidth||320,win=S.win,cw=this.cw=w/cols,px=cw/win;
this.svg.setAttribute('height',h);this.svg.setAttribute('aria-label','ECG leads '+L.join(', ')+' with time cursor');let g='',G='';
for(let c=0;c<cols;c++){const x0=c*cw;if(px>=.08)for(let i=0;i*40<=win;i++)g+=`M${(x0+i*40*px).toFixed(1)} 0V${h}`;for(let i=0;i*200<=win;i++)G+=`M${(x0+i*200*px).toFixed(1)} 0V${h}`}
for(let y=0;y<=h;y+=MV/10)g+=`M0 ${y.toFixed(1)}H${w}`;
for(let y=0;y<=h;y+=MV/2)G+=`M0 ${y}H${w}`;
const tr=L.map((n,i)=>{const c=Math.floor(i/per),y0=rows[i%per].y0;let d='';for(let x=0;x<=cw;x+=.75)d+=(d?'L':'M')+(c*cw+x).toFixed(2)+' '+(y0-MV*ecg(this.r,p*win+x/px,n)).toFixed(1);return d}).join('');
const k=this.key,C=[...Array(cols).keys()],all=f=>C.map(f).join('');
this.svg.innerHTML=`<path d="${g}" stroke="var(--g1)" stroke-width=".6"/><path d="${G}" stroke="var(--g2)" stroke-width=".7" opacity=".7"/>${all(()=>`<rect class="bd" y="0" height="${h}" fill="var(--band)"/>`)}<clipPath id="${k}p">${all(c=>`<rect class="cp" x="${c*cw}" y="0" height="${h}"/>`)}</clipPath><path d="${tr}" fill="none" stroke="var(--ink)" stroke-width="1.3" opacity="${Q&&!Q.done?.95:.5}"/><path d="${tr}" clip-path="url(#${k}p)" fill="none" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>${all(()=>`<line class="cu" y1="0" y2="${h}" stroke="var(--live)" stroke-width="2"/>`)}${L.map((n,i)=>{const x=Math.floor(i/per)*cw,y=rows[i%per].y;return`<circle class="dt" r="${L.length>3?4:5}" fill="var(--live)" stroke="#fff" stroke-width="1.5"/><text paint-order="stroke" stroke="var(--paper)" stroke-width="3" x="${x+8}" y="${y+17}">${n}</text>`}).join('')}`;
const f=c=>[...this.svg.querySelectorAll(c)];this.cu=f('.cu');this.cp=f('.cp');this.bd=f('.bd');this.dt=f('.dt')}
draw(){const r=this.r,win=S.win,p=Math.floor(t/win);if(p!=this.page||this.svg.clientWidth!=this.w||this.lk!=LAY.k)this.strip(p);
const px=this.cw/win,x=(t-p*win)*px,{L,per,MV,rows}=LAY;this.cu.forEach((e,c)=>{e.setAttribute('x1',c*this.cw+x);e.setAttribute('x2',c*this.cw+x)});this.cp.forEach(e=>e.setAttribute('width',x));
this.dt.forEach((d,i)=>{d.setAttribute('cx',Math.floor(i/per)*this.cw+x);d.setAttribute('cy',rows[i%per].y0-MV*ecg(r,t,L[i]))});
const cur={},ln={};if(this.v3&&S.d3&&T3)this.v3.draw();
for(const o of[0,W])for(const e of r.e){const u=t+o-e.t;if(u<0)continue;if(e.k=='f'){if(!cur[e.id]||u<cur[e.id].u)cur[e.id]={e,u,z:t+o}}else if(!ln[e.id]||u<ln[e.id].u)ln[e.id]={e,u}}
for(const i of wall){const[rc,ac]=this.reg[i],c=cur[i];let ra=0,op=0,ro=0;if(c){const{e,u,z}=c;ac.setAttribute('cx',e.x);ac.setAttribute('cy',e.y);ra=Math.min(1,u/e.d)*REG[i][1];op=z<e.r0?1:0;if(z>=e.r0&&z<e.r1)ro=1-((z-e.r0)/(e.r1-e.r0))*.85}
ac.setAttribute('r',ra);ac.setAttribute('opacity',op);rc.setAttribute('opacity',ro)}
for(const i in this.ln){const K=this.ln[i],c=ln[i];let a=0,h=0;if(c){const{e,u}=c,m=e.stop||1,f=Math.min(1,u/e.d)*m;a=u<e.d?1:Math.max(0,1-(u-e.d)/90);h=u<e.d;if(a>0){K.on.setAttribute('stroke-dasharray',`${f*100} 200`);K.on.setAttribute('stroke-dashoffset',e.rev?-(100-f*100):0);const P=K.on.getPointAtLength(K.len*(e.rev?1-f:f));K.hd.setAttribute('cx',P.x);K.hd.setAttribute('cy',P.y)}}
K.on.setAttribute('opacity',a);K.hd.setAttribute('opacity',h?1:0)}
if(r.spin){const f=(t%r.spin[1])/r.spin[1];const s=this.q('.spin');s.setAttribute('stroke-dashoffset',30-f*100);const P=s.getPointAtLength(this.sl*f),h=this.q('.sh');h.setAttribute('cx',P.x);h.setAttribute('cy',P.y)}
const at=r.chaos=='A';this.wl.forEach((c,i)=>{const k=5+i%4*2,a=6.2832*t/W;c.setAttribute('cx',(at?150:156)+(at?100:98)*Math.sin(a*k+i*2.4));c.setAttribute('cy',(at?92:210)+(at?46:66)*Math.cos(a*(k+2)+i*1.3));c.setAttribute('r',13+8*Math.sin(a*(k+5)+i))});
let[vx,vy]=vec(r,t);const f=42/Math.max(this.vm,Math.hypot(vx,vy));vx*=f;vy*=f;const ar=this.q('.ar'),tip=this.q('.at');ar.setAttribute('x2',vx);ar.setAttribute('y2',vy);tip.setAttribute('cx',vx);tip.setAttribute('cy',vy);
let n=null;for(const o of[0,W])for(const m of r.n)if(t+o>=m[0]&&t+o<m[1]){const z=m[0]-o;if(!n||z>n[0])n=[z,m[1]-o,m[2],m[3]]}
const wide=n&&n[1]-n[0]>2500;n=n||[0,0,'TP segment','Diastole: the muscle rests and the ventricles fill'];
const a=Math.max(0,(n[0]-p*win)*px),z=Math.min(this.cw,(n[1]-p*win)*px);this.bd.forEach((e,c)=>{e.setAttribute('x',c*this.cw+a);e.setAttribute('width',wide||(Q&&!Q.done)?0:Math.max(0,z-a))});
if(this.nt!=n[2]+n[3]){this.nt=n[2]+n[3];this.q('.now b').textContent=n[2];this.q('.now span').textContent=n[3]}}}
let A,B;A=new Panel('a');B=new Panel('b');
let lkey='';
//H3VIEW
function draw(){const k=[S.a,S.b,S.two,S.leads,A.svg.clientWidth].join();if(k!=lkey){lkey=k;const e=[A,B].map(p=>p.q('.ser'));e.forEach(x=>x.style.minHeight='');if(S.two&&A.el.offsetTop==B.el.offsetTop){const h=Math.max(...e.map(x=>x.offsetHeight));e.forEach(x=>x.style.minHeight=h+'px')}LAY=layoutLeads()}A.draw();if(S.two)B.draw();$('scrub').value=t;$('clock').textContent=Math.round(t)+' ms'}
function pause(){run=false;$('play').textContent='Play'}
const toggle=()=>{run=!run;last=0;$('play').textContent=run?'Pause':'Play';if(run)requestAnimationFrame(tick)};
function tick(n){if(!run)return;if(last)t=(t+Math.min(100,n-last)*S.sp)%W;last=n;draw();requestAnimationFrame(tick)}
const step=d=>{pause();t=(Math.round(t+d)+W)%W;draw()};
const layout=()=>{$('m').className=(S.two?'':'one')+(Q?' quiz':'')+(Q&&!Q.done?' hide':'')+(S.d3&&T3?' three':'');$('cmp').textContent=S.two?'Show one rhythm':'Show two rhythms';$('cmp').style.display=$('pre').parentNode.style.display=Q?'none':'';$('quiz').textContent=Q?'End quiz':'Start quiz';$('q').className=Q?'on':'';show3();A.page=B.page=-1;draw()};
// ---------- quiz: the heart and the text stay hidden until an answer is given ----------
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Pairs that these traces cannot separate fairly are never offered against each other.
const TWINS=['anti,vt','lat,swap','lpfb,rvh','lpfb,swap','n,b1','hyk,hyk2','hyk,hyk4','hyk1,hyk2','hyk1,ant0','bifa,tri','ant0,dewin','ant,ant0','wella,wellb','hyk1,erp','lqt,hypoca','aivr,pace','aivr,vt','pace,sgar','bidi,vt'];
const twin=(a,b)=>TWINS.includes(a+','+b)||TWINS.includes(b+','+a);
function ask(){const pool=R.filter(r=>(!Q.grp||r.grp==Q.grp)&&!Q.seen.includes(r.id));if(!pool.length){Q.seen=[];return ask()}
 const r=pool[Math.floor(Math.random()*pool.length)];Q.seen.push(r.id);
 const ok=x=>x!=r.id&&!twin(x,r.id),near=shuffle([...new Set([...PRE.filter(p=>p.includes(r.id)).map(p=>p[0]==r.id?p[1]:p[0]),...R.filter(x=>x.grp==r.grp).map(x=>x.id)])].filter(ok)).slice(0,3),rest=shuffle(R.map(x=>x.id).filter(x=>ok(x)&&!near.includes(x)));
 Object.assign(Q,{id:r.id,ch:shuffle([r.id,...near,...rest.slice(0,3-near.length)]),done:false,pick:null});
 S.a=r.id;S.two=false;S.win=4000;$('win').value=4000;S.leads='all';$('leads').value='all';t=0;A.load();quizCard();layout()}
function quizCard(){const r=by[Q.id],good=Q.pick==Q.id;
 $('q').innerHTML=`<h2>${Q.done?(good?'Correct: ':'Not quite. It is: ')+r.name:'Which diagnosis fits this ECG?'}</h2>
<div class="row ch">${Q.ch.map(i=>`<button data-c="${i}" ${Q.done?'disabled':''} class="${Q.done?i==Q.id?'ok':i==Q.pick?'no':'':''}">${by[i].name}</button>`).join('')}</div>
<div class="row">${Q.done?'<button data-do="next">Next ECG</button>'+(good?'':`<button data-do="cmp">Compare with ${by[Q.pick].name}</button>`):''}<span>${Q.n?`${Q.ok} of ${Q.n} correct`:'The rate, heart and explanation appear after your answer.'}</span>
<label>Topic <select id="qg"><option value="">All</option>${groups.map(g=>`<option ${g==Q.grp?'selected':''}>${g}</option>`).join('')}</select></label></div>`;
 $('qg').onchange=e=>{Q.grp=e.target.value;Q.seen=[];ask()}}
$('q').onclick=e=>{const{c,do:d}=e.target.dataset;
 if(c&&!Q.done){Q.done=true;Q.pick=c;Q.n++;if(c==Q.id)Q.ok++;quizCard();layout();$('q').querySelector('[data-do]').focus()}
 if(d=='next')ask();
 if(d=='cmp'){S.b=Q.pick;S.two=true;B.load();S.leads='key';$('leads').value='key';layout();e.target.remove();$('q').querySelector('[data-do]').focus()}};
$('quiz').onclick=()=>{if(Q){Object.assign(S,Q.prev);Q=null;$('win').value=S.win;$('leads').value=S.leads;A.load();B.load();layout()}
 else{Q={prev:{a:S.a,b:S.b,two:S.two,win:S.win,leads:S.leads},n:0,ok:0,seen:[],grp:''};ask()}};
// ---------- controls ----------
$('pre').innerHTML='<option value="">Choose a pair</option>'+PRE.map((p,i)=>`<option value="${i}">${p[2]}</option>`).join('');
$('pre').onchange=e=>{const p=PRE[e.target.value];if(!p)return;S.a=p[0];S.b=p[1];S.two=true;S.win=Math.max(by[p[0]].win||2000,by[p[1]].win||2000);$('win').value=S.win;t=0;A.load();B.load();layout();save()};
$('cmp').onclick=()=>{S.two=!S.two;layout();save()};$('play').onclick=toggle;$('back').onclick=()=>step(-20);$('fwd').onclick=()=>step(20);
$('scrub').oninput=e=>{pause();t=+e.target.value;draw()};$('speed').value=String(S.sp).replace(/^0/,'');if(!$('speed').value)$('speed').value='.25',S.sp=.25;$('speed').onchange=e=>{S.sp=+e.target.value;save()};
$('win').value=S.win;$('win').onchange=e=>{S.win=+e.target.value;A.page=B.page=-1;draw();save()};
$('leads').value=S.leads;$('leads').onchange=e=>{S.leads=e.target.value;draw();save()};
addEventListener('keydown',e=>{if(/SELECT|INPUT|BUTTON/.test(e.target.tagName))return;if(e.key==' '){e.preventDefault();toggle()}if(e.key=='ArrowRight'){e.preventDefault();step(20)}if(e.key=='ArrowLeft'){e.preventDefault();step(-20)}});
// light or dark page: follows the device until the button is used
const dark=()=>S.theme?S.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const paint=()=>{if(S.theme)document.documentElement.dataset.theme=S.theme;$('theme').textContent=dark()?'Light mode':'Dark mode'};
$('theme').onclick=()=>{S.theme=dark()?'light':'dark';save();paint();draw()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{paint();draw()});paint();
const ro=new ResizeObserver(()=>draw());ro.observe($('m'));
layout();if(S.d3)start3();$('play').textContent=run?'Pause':'Play';if(run)requestAnimationFrame(tick);
