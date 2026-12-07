# Builds Holdfast.apk, the Android app, without Gradle: the Android SDK's aapt2, javac, d8, zipalign and apksigner, nothing downloaded.
#   python build-apk.py             -> joins the parts into holdfast.html (as build.sh does), then Holdfast.apk beside this file
#   python build-apk.py --install   -> the same, then installs it on the phone plugged in by USB (adb; USB debugging on) and starts it
#   --debug    Holdfast-debug.apk instead, with web debugging on (chrome://inspect, adb forward ... webview_devtools_remote_<pid>), for testing; never hand it out
#   --plain    the page not shrunk (pack.cjs); --no-join uses holdfast.html as it is
# The app is android/: one full-screen WebView (MainActivity.java). The APK holds no holdfast.html, only assets/holdfast.bin (pack.cjs: shrunk, gzipped,
# AES), which MainActivity opens in memory with this build's key (Pack.java, written into build-apk/gen). The signing key is android/holdfast.keystore (not
# in the repo), made on the first build with the password in HF_KS_PASS, which every build needs; keep the keystore, because an update only installs over
# the old app when it is signed with the same key. The version code counts up in android/version.txt.
import os, sys, glob, shutil, subprocess, zipfile, re
import apppack
DEBUG = '--debug' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.join(HERE, 'android'); OUT = os.path.join(HERE, 'build-apk')
SDK = os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Android', 'Sdk')
def newest(pattern):
    c = sorted(glob.glob(os.path.join(SDK, pattern)), key=lambda p: [int(x) for x in re.findall(r'\d+', os.path.basename(p))])
    if not c: sys.exit('not found in the Android SDK: ' + pattern)
    return c[-1]
BT = newest('build-tools/*'); JAR = os.path.join(newest('platforms/android-*'), 'android.jar')
EXE = '.exe' if os.name == 'nt' else ''; BAT = '.bat' if os.name == 'nt' else ''
# a whole JDK (keytool is not on every PATH): JAVA_HOME, Android Studio's own, or one in Program Files
JDK = next((d for d in [os.environ.get('JAVA_HOME', ''), r'C:\Program Files\Android\Android Studio\jbr'] + sorted(glob.glob(r'C:\Program Files\Java\jdk-*'), reverse=True)
            if d and os.path.exists(os.path.join(d, 'bin', 'keytool' + EXE))), None)
if not JDK: sys.exit('no JDK found: set JAVA_HOME')
JBIN = lambda t: os.path.join(JDK, 'bin', t + EXE)
os.environ['JAVA_HOME'] = JDK; os.environ['PATH'] = os.path.join(JDK, 'bin') + os.pathsep + os.environ['PATH']
def run(cmd, **kw):
    print('>', ' '.join(os.path.basename(cmd[0]) if i == 0 else c for i, c in enumerate(cmd))[:160])
    r = subprocess.run(cmd, shell=(os.name == 'nt' and cmd[0].endswith('.bat')), **kw)
    if r.returncode: sys.exit('failed: ' + cmd[0])

# 1. the page, joined from its parts in the order build.sh gives (apppack.py)
if '--no-join' not in sys.argv: apppack.join()

# 2. version, key
vf = os.path.join(APP, 'version.txt'); code = int(open(vf).read().strip()) + 1 if os.path.exists(vf) else 1; open(vf, 'w').write(str(code))
ks = os.path.join(APP, 'holdfast.keystore')
if not os.environ.get('HF_KS_PASS'): sys.exit('set HF_KS_PASS to the keystore password (a new keystore is made with it the first time)')
if not os.path.exists(ks):
    run([JBIN('keytool'), '-genkeypair', '-keystore', ks, '-storepass:env', 'HF_KS_PASS', '-keypass:env', 'HF_KS_PASS', '-alias', 'holdfast', '-keyalg', 'RSA', '-keysize', '2048',
         '-validity', '20000', '-dname', 'CN=Holdfast, O=Holdfast'])

# 3. resources and the page as an asset, locked (pack.cjs), with this build's key and debug switch in Pack.java beside aapt2's R.java
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, 'assets')); os.makedirs(os.path.join(OUT, 'gen')); os.makedirs(os.path.join(OUT, 'classes'))
key = apppack.pack(os.path.join(OUT, 'assets', 'holdfast.bin'), plain='--plain' in sys.argv)
os.makedirs(os.path.join(OUT, 'gen', 'com', 'holdfast', 'td'))
open(os.path.join(OUT, 'gen', 'com', 'holdfast', 'td', 'Pack.java'), 'w', encoding='utf-8').write(
    '// written by build-apk.py for this build only (not in android/src): whether web debugging is on (--debug), and the key of assets/holdfast.bin (pack.cjs)\n'
    'package com.holdfast.td;\nfinal class Pack {\n    static final boolean DEBUG = %s;\n    static byte[] key() { return new byte[] { %s }; }\n}\n'
    % ('true' if DEBUG else 'false', ', '.join('(byte) 0x%02x' % b for b in key)))
run([os.path.join(BT, 'aapt2' + EXE), 'compile', '--dir', os.path.join(APP, 'res'), '-o', os.path.join(OUT, 'res.zip')])
run([os.path.join(BT, 'aapt2' + EXE), 'link', '-o', os.path.join(OUT, 'base.apk'), '-I', JAR, '--manifest', os.path.join(APP, 'AndroidManifest.xml'),
     '-R', os.path.join(OUT, 'res.zip'), '-A', os.path.join(OUT, 'assets'), '-0', 'bin', '--java', os.path.join(OUT, 'gen'), '--auto-add-overlay',
     '--min-sdk-version', '26', '--target-sdk-version', '35', '--version-code', str(code), '--version-name', '1.0.%d' % code])

# 4. code
srcs = glob.glob(os.path.join(APP, 'src', '**', '*.java'), recursive=True) + glob.glob(os.path.join(OUT, 'gen', '**', '*.java'), recursive=True)
run([JBIN('javac'), '-encoding', 'UTF-8', '--release', '11', '-classpath', JAR, '-d', os.path.join(OUT, 'classes')] + srcs)
run([os.path.join(BT, 'd8' + BAT), '--release', '--min-api', '26', '--lib', JAR, '--output', OUT] + glob.glob(os.path.join(OUT, 'classes', '**', '*.class'), recursive=True))
with zipfile.ZipFile(os.path.join(OUT, 'base.apk'), 'a', zipfile.ZIP_DEFLATED) as z: z.write(os.path.join(OUT, 'classes.dex'), 'classes.dex')

# 5. align, sign
run([os.path.join(BT, 'zipalign' + EXE), '-p', '-f', '4', os.path.join(OUT, 'base.apk'), os.path.join(OUT, 'aligned.apk')])
apk = os.path.join(HERE, 'Holdfast-debug.apk' if DEBUG else 'Holdfast.apk')
run([os.path.join(BT, 'apksigner' + BAT), 'sign', '--ks', ks, '--ks-pass', 'env:HF_KS_PASS', '--key-pass', 'env:HF_KS_PASS', '--out', apk, os.path.join(OUT, 'aligned.apk')])
run([os.path.join(BT, 'apksigner' + BAT), 'verify', apk])
print('%s: version 1.0.%d%s, %.1f MB' % (os.path.basename(apk), code, ' (debug: web debugging on)' if DEBUG else '', os.path.getsize(apk) / 1e6))

if '--install' in sys.argv:
    adb = os.path.join(SDK, 'platform-tools', 'adb' + EXE)
    # with an emulator running as well, adb needs to be told which device: the phone (ANDROID_SERIAL picks one by hand)
    if not os.environ.get('ANDROID_SERIAL'):
        devs = [l.split()[0] for l in subprocess.run([adb, 'devices'], capture_output=True, text=True).stdout.splitlines()[1:] if l.strip().endswith('device')]
        phones = [d for d in devs if not d.startswith('emulator-')] or devs
        if len(devs) > 1 and phones: os.environ['ANDROID_SERIAL'] = phones[0]; print('installing on', phones[0])
    run([adb, 'install', '-r', apk])
    run([adb, 'shell', 'am', 'start', '-n', 'com.holdfast.td/.MainActivity'])
