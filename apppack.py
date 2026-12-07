# What build-apk.py and build-exe.py share: the parts joined into holdfast.html, and the apps' locked copy of it (pack.cjs).
import os, re, sys, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, 'holdfast.html')

def join():
    """holdfast.html from its parts, in the order build.sh gives (build.sh's cat line), with the sound data and the sim stamp made first, as build.sh does"""
    subprocess.run(['node', os.path.join(HERE, 'build-sfx.cjs')], check=True)   # assets/res0.pak (the sound pack) -> 0447-sfxdata.js (a part of the page)
    subprocess.run([sys.executable, os.path.join(HERE, 'simver.py')], check=True)   # the sim stamp -> 0500-simver.js
    parts = re.search(r'cat (.+?) > holdfast\.html', open(os.path.join(HERE, 'build.sh'), encoding='utf-8').read()).group(1).split()
    with open(PAGE, 'wb') as f:
        for p in parts: f.write(open(os.path.join(HERE, p), 'rb').read())
    print('holdfast.html: %d parts, %.1f MB' % (len(parts), os.path.getsize(PAGE) / 1e6), flush=True)

def pack(out, plain=False, html=None):
    """holdfast.html shrunk, gzipped and encrypted into out (pack.cjs, which also checks the script parses); returns the build's new 32-byte key"""
    cmd = ['node', os.path.join(HERE, 'pack.cjs'), PAGE, out] + (['--plain'] if plain else []) + (['--html', html] if html else [])
    r = subprocess.run(cmd, stdout=subprocess.PIPE, text=True, encoding='utf-8')
    lines = r.stdout.strip().splitlines()
    if r.returncode or not lines: sys.exit('pack.cjs failed')
    print('\n'.join(lines[:-1]), flush=True)
    return bytes.fromhex(json.loads(lines[-1])['key'])

def key_list(key):
    return ', '.join('0x%02x' % b for b in key)
