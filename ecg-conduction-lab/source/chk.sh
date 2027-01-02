python3 build.py && python3 - <<'P'
s=open('/home/user/ecg/index.html').read();i=s.rindex('<script>')+8;open('/tmp/p.js','w').write(s[i:s.rindex('</script>')])
P
node --check /tmp/p.js
