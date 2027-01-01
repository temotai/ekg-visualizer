// Does the 3D arrow point towards a lead whenever that lead goes up? Clear deflections only.
const fs = require('fs'), { R, ecg } = require('./sheet.js');
const H3 = new Function(fs.readFileSync(__dirname + '/h3core.js', 'utf8') + ';return H3')();
const src = fs.readFileSync(__dirname + '/h3view.js', 'utf8');
const cut = src.slice(src.indexOf('const CHEST'), src.indexOf('const LLOC'));
const { leadDir, vec3 } = new Function('H3', 'ecg', 'R', cut + ';return{leadDir,vec3}')(H3, ecg, R);
const N = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'], per = {}, bad = {};
for (const r of R) for (const [a, z] of r.qs.length ? r.qs.slice(0, 2) : [[0, 1000]]) for (const n of N) {
  let pk = 0, u = a;
  for (let t = a; t <= z; t += 2) { const x = ecg(r, t, n); if (Math.abs(x) > Math.abs(pk)) { pk = x; u = t; } }
  if (Math.abs(pk) < 0.3) continue;
  const v = vec3(r, u), c = H3.dot(v, leadDir(n)) / H3.len(v);
  per[n] = per[n] || [0, 0]; per[n][1]++;
  if (c * pk > 0) per[n][0]++; else (bad[n] = bad[n] || new Set()).add(r.id + ' ' + pk.toFixed(2) + ' cos ' + c.toFixed(2));
}
for (const n of N) console.log(n, per[n] && per[n].join('/'), [...(bad[n] || [])].slice(0, 12).join('; '));
