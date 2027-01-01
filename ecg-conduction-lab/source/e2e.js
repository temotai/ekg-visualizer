const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const er=[];
const mk=async(w,h,scheme)=>{const p=await b.newPage({viewport:{width:w,height:h},colorScheme:scheme});p.on('pageerror',e=>er.push(e.stack));await p.goto('file:///home/user/ecg/index.html');return p};
const p=await mk(1280,900,'light');
for(const L of['key']){await p.selectOption('#leads',L);const ids=await p.$$eval('#pick-a option',o=>o.map(x=>x.value));for(const i of ids){await p.selectOption('#pick-a',i);await p.selectOption('#pick-b',ids[(ids.indexOf(i)+7)%ids.length]);const x=await p.evaluate(()=>[/NaN|undefined/.test(document.querySelector('main').innerHTML),document.documentElement.scrollWidth>innerWidth]);if(x[0]||x[1])console.log('bad',L,i,x)}}
const n=await p.$$eval('#pre option',o=>o.length);for(let i=0;i<n-1;i++)await p.selectOption('#pre',String(i));
await p.selectOption('#leads','limb');await p.selectOption('#pick-a','hyk1');await p.click('.ser button[data-id=hyk]');
// quiz: 80 questions, half wrong
await p.click('#quiz');await p.screenshot({path:'/tmp/q1.png'});let leaks=0;
for(let i=0;i<80;i++){const t=await p.innerText('body');if(await p.isVisible('.now'))leaks++;const ids=await p.$$eval('.ch button',x=>x.map(y=>y.dataset.c));if(ids.length!=4||new Set(ids).size!=4)console.log('choices',ids);await p.click(`.ch button:nth-child(${1+i%4})`);if(i==1)await p.screenshot({path:'/tmp/q2.png'});const c=await p.$('[data-do=cmp]');if(c&&i%3==0){await c.click();if(i<8)await p.screenshot({path:'/tmp/q3.png'})}await p.click('[data-do=next]')}
console.log('leaks',leaks,await p.innerText('#q .row:last-child span'));await p.selectOption('#qg','AV block');await p.click('#quiz');console.log('restored',await p.$eval('#pick-a',x=>x.value),await p.$eval('#leads',x=>x.value),await p.evaluate(()=>localStorage.getItem('ecg-lab')));
const m=await mk(375,740,'dark');await m.selectOption('#pre','2');await m.screenshot({path:'/tmp/m1.png',fullPage:true});await m.click('#quiz');await m.screenshot({path:'/tmp/m2.png'});console.log('overflow',await m.evaluate(()=>document.documentElement.scrollWidth));
const d=await mk(1280,900,'light');await d.selectOption('#pre','2');await d.waitForTimeout(900);await d.screenshot({path:'/tmp/d.png'});
console.log(er.slice(0,3));await b.close()})()
