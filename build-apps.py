# Both apps from the parts in one go:
#   python build-apps.py              -> holdfast.html joined once, then Holdfast.apk (build-apk.py) and Holdfast.exe (build-exe.py), the game locked in both
#   python build-apps.py --install    -> the same, and the APK onto the phone by USB (build-apk.py --install: it also starts the app)
#   --debug    Holdfast-debug.apk and Holdfast-debug.exe instead (web debugging on, for testing; never hand them out); --plain: the page not shrunk
# After a change to the game: python build-apps.py. Each script also runs on its own (python build-apk.py, python build-exe.py) with the same flags.
import os, sys, subprocess
import apppack
HERE = os.path.dirname(os.path.abspath(__file__))
flags = [f for f in sys.argv[1:] if f in ('--debug', '--plain')]
apppack.join()
for script, extra in [('build-apk.py', ['--install'] if '--install' in sys.argv else []), ('build-exe.py', [])]:
    print('\n== ' + script, flush=True)
    if subprocess.run([sys.executable, os.path.join(HERE, script), '--no-join'] + flags + extra).returncode: sys.exit(script + ' failed')
print('\nbuilt: ' + ('Holdfast-debug.apk, Holdfast-debug.exe' if '--debug' in flags else 'Holdfast.apk, Holdfast.exe'))
