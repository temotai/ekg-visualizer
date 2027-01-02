// Quiz hides the 3D heart, 2D default, phone, dark, blocked library, resizing, playing
const l = require('./shot3.js');
(async () => {
  let { b, p, er, go } = await l();
  await p.waitForTimeout(400);
  console.log('default 2D:', (await p.$$('.h3 canvas')).length == 0, await p.evaluate(() => typeof THREE), 'toolbar visible', await p.isVisible('#b3'));
  await p.screenshot({ path: '/tmp/j0.png' });
  await p.click('#d3');
  await p.waitForSelector('.h3 canvas');
  console.log('on, toolbar', await p.isVisible('#b3'), await p.$eval('#d3', e => e.textContent));
  const bx = await (await p.$('.h3 canvas')).boundingBox();
  await p.mouse.move(bx.x + 200, bx.y + 100);
  await p.mouse.down();
  await p.mouse.move(bx.x + 300, bx.y + 140, { steps: 5 });
  await p.mouse.up();
  const views = await p.$$eval('#v3 option', o => o.map(x => x.value));
  for (const o of views) if (o) { await p.selectOption('#v3', o); await p.waitForTimeout(30); }
  for (let k = 0; k < 2; k++) for (const x of await p.$$('#b3 button')) { await x.click(); await p.waitForTimeout(30); }
  await p.click('#quiz');
  await p.waitForTimeout(200);
  console.log('quiz: heart hidden', !(await p.isVisible('.h3')), 'toolbar hidden', !(await p.isVisible('#b3')));
  await p.screenshot({ path: '/tmp/j1.png' });
  await p.click('.ch button:nth-child(1)');
  await p.waitForTimeout(300);
  console.log('answered: heart shown', await p.isVisible('.h3'));
  await p.screenshot({ path: '/tmp/j2.png' });
  await p.click('#quiz');
  await p.waitForTimeout(200);
  await p.click('#d3');
  await p.waitForTimeout(200);
  console.log('back to 2D', !(await p.isVisible('.h3')), await p.isVisible('main svg'));
  await p.click('#d3');
  await p.waitForTimeout(200);
  const fr = await p.evaluate(async () => {
    const a = [];
    document.querySelector('#play').click();
    let last = performance.now();
    for (let i = 0; i < 25; i++) {
      await new Promise(requestAnimationFrame);
      const n = performance.now();
      a.push(n - last);
      last = n;
    }
    document.querySelector('#play').click();
    return a.sort((x, y) => x - y)[12];
  });
  console.log('median frame ms (software GL)', fr.toFixed(0), er);
  await b.close();
  ({ b, p, er, go } = await l({ scheme: 'dark' }));
  await go({ a: 'lafb', b: 'ant', two: true, o3: { open: false, art: true } }, 200, 'front', '/tmp/j3.png');
  await b.close();
  ({ b, p, er, go } = await l({ w: 375, h: 740 }));
  await go({ a: 'n', b: 'lbbb', two: true }, 220, '', '/tmp/j4.png', true);
  console.log('phone width', await p.evaluate(() => document.documentElement.scrollWidth));
  await go({ a: 'lbbb', two: false, o3: { map: true } }, 220, 'V1', '/tmp/j5.png');
  console.log(er);
  await b.close();
  ({ b, p, er, go } = await l({ block: true }));
  await go({ a: 'n', b: 'lbbb', two: true }, 220, '', '/tmp/j6.png');
  console.log('blocked:', await p.innerText('#m3'), er.filter(e => !/ERR_FAILED/.test(e)));
  await b.close();
})();
// Lead axes: off by default, each button shows its own axes, and chest axes bring their electrodes
(async () => {
  const { b, p, er, go } = await l();
  await go({ a: 'n', two: false }, 210, 'front');
  const seen = s => p.$$eval('section:first-of-type .mk' + s, e => e.filter(x => x.style.display != 'none').length);
  console.log('axes off', await seen('.ax') == 0);
  await p.click('[data-t=axl]');
  console.log('limb axes', await seen('.axl'), 'of 12, chest', await seen('.axc'));
  await p.click('[data-t=axc]');
  console.log('chest axes', await seen('.axc'), 'of 6, electrodes', await seen('.el'), 'of 6');
  console.log(er);
  await b.close();
})();
// Light and dark page: the button switches, the choice survives a reload, the ECG paper stays pink with a black trace
(async () => {
  const { b, p, er } = await l();
  const look = () => p.evaluate(() => { const c = (q, k) => getComputedStyle(document.querySelector(q))[k]; return [c('body', 'backgroundColor'), c('.strip', 'backgroundColor'), c('.strip path[clip-path]', 'stroke'), document.querySelector('#theme').textContent].join(' | '); });
  console.log('light:', await look());
  await p.click('#theme');
  console.log('dark:', await look());
  await p.reload();
  console.log('dark after reload:', await look());
  await p.click('#theme');
  console.log('light again:', await look(), er);
  await b.close();
})();
