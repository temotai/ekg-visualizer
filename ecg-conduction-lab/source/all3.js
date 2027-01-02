// Every pattern in 3D: errors, broken text, overflow; contact sheets of the heart mid-QRS (open) and from the front
const l=require('./shot3.js'),{R}=require('./sheet.js'),cp=require('child_process');
const only=process.argv[2]&&process.argv[2].split(',');(async()=>{const{b,p,er,go}=await l();await go({a:'n',two:false,o3:{open:true,art:true}},0);const files={open:[],front:[]};
for(const v of['open','front'])for(const r of R.filter(r=>!only||only.includes(r.id))){await p.selectOption('#pick-a',r.id);const on=await p.$eval('#b3 [data-t=open]',e=>e.classList.contains('on')||e.getAttribute('aria-pressed')=='true');if(on!=(v=='open')){await p.click('#b3 [data-t=open]')}await p.selectOption('#v3',v);
const a=r.acts.filter(a=>a.r=='V').pop(),t=a&&a.t<3700?a.t+a.end*.5:1000;await p.evaluate(t=>{const s=document.getElementById('scrub');s.value=t;s.dispatchEvent(new Event('input'))},t);await p.waitForTimeout(80);
const x=await p.evaluate(()=>[/NaN|undefined/.test(document.querySelector('main').innerHTML),document.documentElement.scrollWidth>innerWidth]);if(x[0]||x[1])console.log('bad',r.id,x);
const f=`/tmp/c_${v}_${r.id}.png`;await(await p.$('.h3')).screenshot({path:f});files[v].push([f,r.id])}
console.log('errors',er.length,er.slice(0,3));await b.close();
require('fs').writeFileSync('/tmp/c.json',JSON.stringify(files))})()
