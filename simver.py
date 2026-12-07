# the sim stamp: a hash of every part of the game that can change a battle, written to 0500-simver.js as SIM_VER.
# Two games with different stamps never share a camp. build.sh and build-apk.py both run this before joining the parts.
import hashlib, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = {'head.html', '044-tracks.js', '0447-sfxdata.js', '0500-simver.js', '0491-zh.js', '0492-zh.js', '0493-zh.js', '0494-zh.js', '0489z-zh.js', '0490z-zh.js'}
parts = re.search(r'cat (.+?) > holdfast\.html', open(os.path.join(HERE, 'build.sh'), encoding='utf-8').read()).group(1).split()
h = hashlib.sha1()
for p in parts:
    if p in SKIP: continue
    h.update(p.encode()); h.update(open(os.path.join(HERE, p), 'rb').read())
ver = h.hexdigest()[:8]
out = os.path.join(HERE, '0500-simver.js')
text = "/* the sim stamp, written by simver.py at build time: a hash of every part that can change a battle */\nconst SIM_VER='%s';\n" % ver
if not os.path.exists(out) or open(out, encoding='utf-8').read() != text:
    open(out, 'w', encoding='utf-8', newline='\n').write(text)
print('sim stamp', ver)
