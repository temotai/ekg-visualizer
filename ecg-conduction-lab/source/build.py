import re
s=open('/home/user/ecg/src/index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,('missing',a[:80]); 
    if n==1: assert s.count(a)==1,('multi',a[:80],s.count(a))
    s=s.replace(a,b)
def cut(a,z,b):
    global s
    i=s.index(a); j=s.index(z,i); s=s[:i]+b+s[j:]
model=open('/home/user/ecg/model.js').read()
v3=open('/home/user/ecg/h3view.js').read().replace("'SRI'","'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu'")
ui=open('/home/user/ecg/ui.js').read().replace('//H3VIEW',open('/home/user/ecg/h3core.js').read()+v3)
# model
cut("const LINE={","// ---------- model","""const LINE={
sa:'M76 74Q112 92 146 138',ba:'M76 74Q150 34 230 84',av:'M146 138L152 154',his:'M152 154L157 168',
rb:'M157 168L160 230Q146 244 110 230Q76 208 66 172',
lb:'M157 168Q167 173 171 188',la:'M171 188Q196 162 238 172',lp:'M171 188L189 254Q206 262 224 236',
ap:'M250 118L253 152'};
""")
cut("// ---------- model","const sg=x","// ---------- model: events, waves and notes on a 4 s loop ----------\n"+model+"\n")
cut("const sg=x","</script></body>",ui+"\n}\n")
# head
cut('<meta name="claude:search"','<link rel="stylesheet"','''<meta name="claude:search" content="Interactive 12-lead ECG and arrhythmia simulator with more than 60 patterns. Pick a rhythm or ECG abnormality and watch the impulse travel through a drawn heart while a cursor marks the same moment on the ECG leads and a dial shows the QRS axis. An optional 3D heart can be turned, opened and viewed from each ECG lead, with the impulse spreading through the muscle, an activation map and the heart vector. Two patterns run side by side on one clock, with slow motion, ready-made comparisons, graded stages and a quiz. Pink ECG paper look.">
''')
rep(".now{min-height:74px;padding:8px 0}",""".now{display:grid;grid-template-columns:minmax(0,1fr) 124px;gap:10px;min-height:150px;padding:8px 0}
.dial{text-align:center;font-size:13px;line-height:1.3}.dial svg{width:112px;display:block;margin:0 auto}.dial text{font:500 11px Figtree,system-ui,sans-serif;fill:var(--soft);text-anchor:middle}
.heart{overflow:visible}#b3{display:none;border-top:1px solid var(--g2);padding:8px max(3vw,14px);flex-wrap:wrap;gap:6px;align-items:center;font-size:14px}#b3.on{display:flex}#b3.fail>:not(#m3){display:none}@media(max-width:640px){main.one.three .h3 canvas{height:310px!important}#b3{flex-wrap:nowrap;overflow-x:auto}#b3>*{flex:none}#b3 label{white-space:nowrap}#b3 select{width:170px}}#b3 button{padding:0 10px;font-size:14px}#b3 button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.h3{display:none;position:relative}.three .h3{display:block}.three .heart{display:none}.h3 canvas{width:100%;height:clamp(270px,calc(100vh - 600px),520px);display:block;touch-action:pan-y;cursor:grab}.h3 .lay{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.mk{position:absolute;left:0;top:0;font-size:13px;line-height:1;font-weight:700;white-space:nowrap;text-shadow:0 0 3px var(--bg),0 0 3px var(--bg),0 0 3px var(--bg)}.mk b{color:var(--act);font:900 34px/22px Arial,sans-serif;display:inline-block;width:22px;height:22px;margin:-11px 0 0 -11px;text-align:center;vertical-align:middle;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 3px #fff}main.one.three .h3 canvas{height:clamp(300px,calc(100vh - 430px),620px)}main.three:not(.one) .vis>div{display:contents}main.three:not(.one) .h3{order:1}main.three:not(.one) .strip{order:2}main.three:not(.one) .now{order:3;min-height:130px}main.three.hide .h3,main.three.hide .now{display:none}.mk.el b{color:var(--axc);font-size:16px}.mk.el{color:var(--axc)}.mk.ax{margin:-7px 0 0 -7px}.mk.axl{color:var(--axl)}.mk.axc{color:var(--axc)}.cap{font-size:14px}
.ser{align-content:flex-start;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;font-size:14px}.ser button{padding:0 10px;font-size:14px}.ser button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.quiz .pick,.quiz .ser{display:none}.hide .vis>div,.hide .info{display:none}main.hide .vis{grid-template-columns:minmax(0,1fr)!important}
#q{display:none;border-top:1px solid var(--g2);padding:12px max(3vw,16px);gap:10px;background:var(--paper)}#q.on{display:grid}
#q h2{font-size:20px;line-height:1.2}#q .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#q .ch button{flex:1 1 200px;text-align:left;font-weight:500}
#q button:disabled{color:inherit;opacity:1;cursor:default}#q .ok{border:3px solid var(--live);font-weight:700}#q .no{border:3px solid var(--act);text-decoration:line-through}""")
rep("main.one .vis{grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:center}","main.one .vis{grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:start}main.one .vis>div{position:sticky;top:8px}")
rep("@media(max-width:620px){main,main.one .vis{grid-template-columns:minmax(0,1fr)}","@media(max-width:620px){main,main.one .vis{grid-template-columns:minmax(0,1fr)}main.one .vis>div{position:static}")
rep("--band:light-dark(#0a4fd61f,#7fb2ff33)","--band:light-dark(#0a4fd61f,#7fb2ff33);--rest3:light-dark(#eeb4b4,#a8616e);--vec3:light-dark(#0b7a4b,#6be0a6);--axl:light-dark(#6d2fb5,#c9a6ff);--axc:light-dark(#9a5200,#ffbf66)")
rep("calc(100vh - 590px)","calc(100vh - 660px)")
rep("calc(100vh - 610px)","calc(100vh - 660px)")
rep('<button id="cmp" aria-pressed="true">Show one rhythm</button></header>','<button id="cmp">Show one rhythm</button><button id="d3">3D heart</button><button id="quiz">Start quiz</button><button id="theme">Dark mode</button></header>\n<div id="b3"></div>\n<div id="q" aria-live="polite"></div>')
rep('<option value="4000">4 s</option></select></div>','''<option value="4000">4 s</option></select>
<select id="leads" aria-label="Leads shown"><option value="key">Key leads</option><option value="limb">Limb leads</option><option value="chest">V1–V6</option><option value="all">12 leads</option></select></div>''')
rep("#play,#back,#fwd,#speed,#win{order:0}","#play,#back,#fwd,#speed,#win,#leads{order:0}")
rep("Traces are simplified models for learning, not recordings; real ECGs vary.","The left bundle is drawn schematically with its anterior and posterior fascicle. The dial shows the electrical direction in the frontal plane: the arrow is the present moment, the loop is the whole QRS, the shaded part is a normal axis. With a right bundle branch block, the axis is measured in the first part of the QRS. Traces are simplified models for learning, not recordings; real ECGs vary. Not for clinical decisions.")
rep('#scrub{flex:1 1 60%}','#scrub{flex:1 1 90px}')
SRC=[('LITFL ECG library (signs and cut-offs)','https://litfl.com/ecg-library/'),('Resuscitation Council UK 2025, advanced life support','https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines'),('Resuscitation Council UK 2025, special circumstances','https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines'),('Resuscitation Council UK 2026, tachyarrhythmia algorithm','https://www.resus.org.uk/sites/default/files/2026-03/Adult%20tachyarrhythmia%20algorithm%20V3%20March%202026.pdf'),('UK Kidney Association, hyperkalaemia (consultation draft)','https://www.ukkidney.org/sites/renal.org/files/UKKA%20HYPERKALAEMIA%20GUIDELINE%20-%202023%20-%20Draft%20for%20public%20consultation_1.pdf'),('ECG signs of coronary occlusion, table','https://pmc.ncbi.nlm.nih.gov/articles/PMC10691881/table/T3'),('MSD Manual, AF with WPW','https://www.msdmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/atrial-fibrillation-and-wolff-parkinson-white-wpw-syndrome'),('MSD Manual, torsades de pointes','https://www.msdmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/torsades-de-pointes-ventricular-tachycardia'),('MSD Manual, Brugada syndrome','https://www.msdmanuals.com/professional/cardiovascular-disorders/arrhythmogenic-cardiac-disorders/brugada-syndrome'),('Syncope with bifascicular block','https://pmc.ncbi.nlm.nih.gov/articles/PMC8884493/'),('Society for Endocrinology, hypercalcaemia','https://www.endocrinology.org/media/4277/emergency-guidance_acute-hypercalcaemia-in-adults.pdf'),('Nitrates in right ventricular infarction','https://emj.bmj.com/content/40/2/108.full'),('3D: activation of the normal human heart (Ramanathan 2006)','https://pmc.ncbi.nlm.nih.gov/articles/PMC1458874'),('3D: excitation of the isolated human heart (Durrer 1970)','https://doi.org/10.1161/01.cir.41.6.899'),('3D: heart vector from the 12 leads','https://pmc.ncbi.nlm.nih.gov/articles/PMC9106114/'),('3D: flutter circuit around the tricuspid valve','https://pmc.ncbi.nlm.nih.gov/articles/PMC5522718/')]
rep("</footer>","<p id=\"n3\">3D heart: a computed model, not a scan. The impulse spreads through the muscle from the ends of the bundle branches, about four times faster in the Purkinje layer than in ordinary muscle, and the total time is matched to the QRS on the trace. The green arrow is the heart vector calculated from leads I, II and V1–V6; the thin line is its path during the QRS. The rotating waves in fibrillation, the size of the beat and the electrode positions are schematic. Limb lead axes stand at their standard angles in the frontal plane (I 0°, II 60°, III 120°, aVF 90°, aVL −30°, aVR −150°). Chest lead axes run from the middle of the heart, which stands in for the averaged limb electrodes, to each chest electrode. Drag to turn it.</p><details><summary>Sources used to check signs, treatment and the 3D heart (December 2026)</summary><ul>"+"".join(f'<li><a href="{u}">{n}</a></li>' for n,u in SRC)+"</ul></details></footer>")
rep("footer{","footer a{color:inherit}footer summary{min-height:44px;padding:10px 0;cursor:pointer}footer li{padding:4px 0}footer{")
# colours: white page, navy in dark mode; the ECG stays black on pink paper in both
for k,v in dict(bg='#fff,#0b1730',ink='#0f1b33,#e8eefb',soft='#51607a,#a9b8d6',paper='#fff,#12213f',g1='#dfe6f2,#22355c',g2='#b9c5da,#3d548a',cav='#fff8f8,#12213f',muscle='#f4c3c6,#6a3346',bar='#0f1b33,#050d1f').items():
    s,n=re.subn(r'--%s:light-dark\([^)]*\);'%k,'--%s:light-dark(%s);'%(k,v),s)
    if k=='bar':
        assert n==0; rep(':root{color-scheme:light dark;',':root{color-scheme:light dark;--bar:light-dark(%s);'%v)
    else: assert n==1,(k,n)
rep('#bar{position:sticky;bottom:0;background:var(--ink);color:var(--bg);','#bar{position:sticky;bottom:0;background:var(--bar);color:#fff;border-top:1px solid var(--g2);')
rep('</style></head>','.strip{color-scheme:light;--ink:#000;--paper:#ffe9eb;--g1:#f9c9cd;--g2:#e7838e;background:var(--paper)}</style></head>')
open('/home/user/ecg/index.html','w').write(s)
