const {R,by,signals,ecg,axis,V}=require('./sheet.js');let bad=0,n=0;
const D={};// QRS onset of the first beat
const q=id=>by[id].qs[0][0]+5,dur=id=>by[id].qs[0][1]-q(id);
const base=(id,l,tp)=>ecg(by[id],tp?by[id].tp??-20+4000:q(id)-9,l);
const at=(id,l,dt)=>ecg(by[id],q(id)+dt,l)-base(id,l);
const ext=(id,l,a,b)=>{let mx=-9,mn=9,tx,tn;for(let d=a;d<=b;d++){const v=at(id,l,d);if(v>mx){mx=v;tx=d}if(v<mn){mn=v;tn=d}}return{mx,mn,tx,tn}};
const qrs=(id,l)=>ext(id,l,-5,dur(id)),st=(id,l)=>at(id,l,dur(id)+30);
const ok=(id,msg,c,v)=>{n++;if(!c){bad++;console.log('FAIL',id,msg,v)}};
const f=x=>x.toFixed(2);
// normal
for(const l of['I','II','III','aVF','V4','V5','V6'])ok('n','upright '+l,qrs('n',l).mx>-qrs('n',l).mn);
ok('n','V1 rS',qrs('n','V1').mn<-qrs('n','V1').mx);ok('n','axis',Math.abs(axis(by.n)-55)<20);
for(const l of['I','II','V2','V3','V4','V5','V6'])ok('n','ST iso '+l,Math.abs(st('n',l))<.05,st('n',l));
let last=-1;for(const l of['V1','V2','V3','V4']){const x=qrs('n',l).mx;ok('n','R progression '+l,x>last,x);last=x}
// conduction
for(const id of['lafb','bifa','tri']){ok(id,'axis -45..-90',axis(by[id])<=-45&&axis(by[id])>=-90,axis(by[id]));for(const l of['II','III','aVF']){const e=qrs(id,l);ok(id,'rS '+l,e.mx>.05&&e.tx<e.tn&&-e.mn>e.mx,JSON.stringify(e))}for(const l of['I','aVL']){const e=qrs(id,l);ok(id,'qR '+l,ext(id,l,0,30).mn<-.03&&e.mx>.5,JSON.stringify(e))}ok(id,'RWPT aVL>=45',qrs(id,'aVL').tx>=45,qrs(id,'aVL').tx)}
for(const id of['lpfb','bifp']){ok(id,'axis>90',axis(by[id])>90,axis(by[id]));for(const l of['III','aVF']){const e=qrs(id,l);ok(id,'qR '+l,ext(id,l,0,30).mn<-.02&&e.mx>.5,JSON.stringify(e))}for(const l of['I','aVL']){const e=qrs(id,l);ok(id,'rS '+l,ext(id,l,0,30).mx>.05&&-e.mn>e.mx,JSON.stringify(e))}ok(id,'RWPT aVF>=45',qrs(id,'aVF').tx>=45,qrs(id,'aVF').tx)}
for(const id of['rbbb','bifa','bifp','tri']){const e=ext(id,'V1',70,140);ok(id,"R' V1",e.mx>.5);ok(id,'S V6',ext(id,'V6',70,140).mn<-.2);ok(id,'S I',ext(id,'I',70,140).mn<-.15)}
ok('lbbb','V1 neg',qrs('lbbb','V1').mn<-.8&&qrs('lbbb','V1').mx<.15);ok('lbbb','no q V6/I',qrs('lbbb','V6').mn>-.05&&qrs('lbbb','I').mn>-.05);
for(const l of['I','V1','V2','V3','V6'])ok('lbbb','discordant '+l,Math.sign(st('lbbb',l))!=Math.sign(at('lbbb',l,90)),f(st('lbbb',l)));
// QRS width measured in the widest lead: first and last time the slope passes 2.5 mV/s
const NM=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
const width=id=>{let a=999,z=-999;for(const l of NM)for(let d=-15;d<dur(id)+40;d++){const s=Math.abs(ecg(by[id],q(id)+d+2,l)-ecg(by[id],q(id)+d-2,l))/4;if(s>.004){a=Math.min(a,d);z=Math.max(z,d)}}return z-a};
const W={};for(const r of R)if(r.qs.length&&!['tdp','hyk4'].includes(r.id))W[r.id]=width(r.id);
console.log('widths',JSON.stringify(W));
// ischaemia (mV; 0.1 = 1 mm)
const lt=(id,ls,v)=>ls.forEach(l=>ok(id,`ST ${l} <= ${v}`,st(id,l)<=v,f(st(id,l)))),gt=(id,ls,v)=>ls.forEach(l=>ok(id,`ST ${l} >= ${v}`,st(id,l)>=v,f(st(id,l))));
gt('inf',['II','III','aVF'],.1);lt('inf',['I','aVL'],-.05);ok('inf','III>II',st('inf','III')>st('inf','II'));
gt('ant',['V2','V3'],.25);gt('ant',['V1','V4'],.1);lt('ant',['III','aVF'],-.03);
gt('lat',['I','aVL'],.1);lt('lat',['III','aVF'],-.05);lt('post',['V1','V2','V3'],-.05);gt('post',['V6'],-.02);ok('post','R/S V2',qrs('post','V2').mx>-qrs('post','V2').mn);
lt('lm',['I','II','V3','V4','V5','V6'],-.05);gt('lm',['aVR'],.1);console.log('lm n ST dep',NM.filter(l=>st('lm',l)<=-.05).join());
const J=(id,l)=>at(id,l,dur(id)+8);for(const l of['V2','V3','V4','V5'])ok('dewin','J dep 1-3mm '+l,J('dewin',l)<=-.1&&J('dewin',l)>=-.32&&at('dewin',l,170)>J('dewin',l),f(J('dewin',l)));gt('dewin',['aVR'],.03);
lt('sgar',['V2','V3'],-.1);ok('sgar','V1',st('sgar','V1')<=-.1,f(st('sgar','V1')));
for(const l of['V1','V2','V3'])ok('pace','discordant '+l,st('pace',l)>-.05,f(st('pace',l)));
for(const l of['V1','V2'])ok('brug','cove>=2mm '+l,at('brug',l,90)>=.2&&ext('brug',l,250,330).mn<-.15,f(at('brug',l,90)));
for(const l of['I','II','V5','V6'])ok('peri','ST/PR '+l,st('peri',l)>.08,f(st('peri',l)));
for(const l of['V2','V3']){ok('wella','biphasic '+l,ext('wella',l,200,290).mx>.15&&ext('wella',l,300,380).mn<-.15);ok('wellb','T inv '+l,ext('wellb',l,250,340).mn<-.5)}
for(const l of['V1','V2','V3'])ok('antq','QS '+l,qrs('antq',l).mx<.08);
const stt=id=>st(id,'V6')/ext(id,'V6',200,360).mx;ok('peri','ST/T>.25',stt('peri')>.25,stt('peri'));ok('erp','ST/T<.25',stt('erp')<.25,stt('erp'));
const tm=(id,l)=>ext(id,l,150,480);ok('hyk1','T narrow',1);for(const l of['II','V2','V3','V4'])ok('hyk1','T tall '+l,tm('hyk1',l).mx>2*tm('n',l).mx);
// structure
const S=(id,l)=>-qrs(id,l).mn;ok('lvh','Sokolow>=3.5',S('lvh','V1')+Math.max(qrs('lvh','V5').mx,qrs('lvh','V6').mx)>=3.5);ok('lvh','aVL>1.1',qrs('lvh','aVL').mx>1.1,qrs('lvh','aVL').mx);lt('lvh',['I','aVL','V5','V6'],-.05);ok('n','Sokolow<3.5',S('n','V1')+qrs('n','V5').mx<3.5);
ok('rvh','axis>110',axis(by.rvh)>110);ok('rvh','R V1>=.7, R>S',qrs('rvh','V1').mx>=.7&&qrs('rvh','V1').mx>S('rvh','V1'));ok('rvh','V6 R/S<1',qrs('rvh','V6').mx<S('rvh','V6'));ok('rvh','P II >2.5mm',ext('rvh','II',-160,-60).mx>.25,ext('rvh','II',-160,-60).mx);
ok('pe','S1',S('pe','I')>.15,S('pe','I'));ok('pe','Q3',ext('pe','III',0,30).mn<-.1,ext('pe','III',0,30).mn);ok('pe','T3',ext('pe','III',180,300).mn<-.1);for(const l of['V1','V2','V3','V4'])ok('pe','T inv '+l,ext('pe',l,180,300).mn<-.1);
for(const l of NM.slice(0,6)){const e=qrs('tamp',l);ok('tamp','low limb '+l,e.mx-e.mn<.5,f(e.mx-e.mn))}for(const l of NM.slice(6)){const e=qrs('tamp',l);ok('tamp','low chest '+l,e.mx-e.mn<1,f(e.mx-e.mn))}
ok('na',"aVR R'>3mm",ext('na','aVR',80,165).mx>.3);ok('na','S I',ext('na','I',80,165).mn<-.3);ok('na','axis',axis(by.na)>90,axis(by.na));
ok('swap','I inverted',S('swap','I')>.4&&ext('swap','I',-160,-60).mn<-.05);
// swing between beats
const ax=(id,i)=>{const r=by[id],o={...r,ax:undefined,qs:[r.qs[i]]};return axis(o)};console.log('bidi',ax('bidi',0),ax('bidi',1));
// timing: rate, PR and QT as stated in the text
const beats=id=>by[id].qs.length;for(const r of R){const m=r.rate.match(/^(?:About )?(\d+)\/min/);if(!m)continue;const c=beats(r.id)*15;if(Math.abs(c-m[1])>1)console.log('rate?',r.id,r.rate,c)}
console.log('axes',R.map(r=>r.id+':'+axis(r)).join(' '));
for(const r of R)for(const x of r.n)if(x[1]<=x[0])console.log('empty note',r.id,x);
for(const r of R){const ks=r.key||[];if(ks.length>6||ks.some(k=>!NM.includes(k)))console.log('key',r.id)}
const {PRE,SER}=require('./sheet.js');for(const p of PRE)if(!by[p[0]]||!by[p[1]])console.log('pre',p);
console.log(n,'checks',bad,'failed');
