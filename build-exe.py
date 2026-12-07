# Builds Holdfast.exe, the Windows app, with the .NET SDK (dotnet) and nothing else installed by hand.
#   python build-exe.py           -> joins the parts into holdfast.html, then Holdfast.exe beside this file (the game locked inside: pack.cjs)
#   python build-exe.py --run     -> the same, then opens it
#   --debug    Holdfast-debug.exe instead: developer tools (F12, right-click) and DevTools on port 9229, for testing; never hand this one out
#   --plain    the page not shrunk (to rule pack.cjs's shrinking out when something breaks only in the apps); --no-join uses holdfast.html as it is
# The app is pc/ (GameForm.cs: a window with WebView2 in it; Program.cs; Pack.cs). Each build: pc/ is copied to build-exe/src with Pack.g.cs (the version,
# the new key, --debug), game.bin, and the WebView2 SDK's Microsoft.Web.WebView2.Core.dll and WebView2Loader.dll in ref/ (downloaded once from NuGet into
# build-pack/), all embedded in the one exe. The version counts up in pc/version.txt. The icon is pc/holdfast.ico.
import os, sys, glob, shutil, subprocess, zipfile, urllib.request
import apppack
HERE = os.path.dirname(os.path.abspath(__file__)); PC = os.path.join(HERE, 'pc'); OUT = os.path.join(HERE, 'build-exe'); SRC = os.path.join(OUT, 'src')
WV2 = '1.0.4258.31'   # the WebView2 SDK (NuGet Microsoft.Web.WebView2); any 1.0.x from 2022 on has every call GameForm.cs makes
DEBUG = '--debug' in sys.argv
if not shutil.which('dotnet'): sys.exit('dotnet not found: install the .NET SDK (8 or newer) from https://dotnet.microsoft.com/download')

# 1. the page
if '--no-join' not in sys.argv: apppack.join()

# 2. version; the WebView2 SDK's two files
vf = os.path.join(PC, 'version.txt'); code = int(open(vf).read().strip()) + 1 if os.path.exists(vf) else 1; open(vf, 'w').write(str(code))
ver = '1.0.%d' % code
nupkg = os.path.join(HERE, 'build-pack', 'microsoft.web.webview2.%s.nupkg' % WV2)
if not os.path.exists(nupkg):
    print('fetching the WebView2 SDK', WV2, 'from NuGet')
    os.makedirs(os.path.dirname(nupkg), exist_ok=True)
    urllib.request.urlretrieve('https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/%s/microsoft.web.webview2.%s.nupkg' % (WV2, WV2), nupkg + '.part')
    os.replace(nupkg + '.part', nupkg)

# 3. the project, with this build's page, key and version
shutil.rmtree(SRC, ignore_errors=True); os.makedirs(os.path.join(SRC, 'ref'))
for f in os.listdir(PC):
    if f.endswith(('.cs', '.csproj', '.manifest', '.ico')): shutil.copy(os.path.join(PC, f), SRC)
if not os.path.exists(os.path.join(SRC, 'holdfast.ico')): sys.exit('pc/holdfast.ico is missing: python pc/make-icon.py')
with zipfile.ZipFile(nupkg) as z:
    for inner, name in [('lib/net462/Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.Core.dll'), ('runtimes/win-x64/native/WebView2Loader.dll', 'WebView2Loader.dll')]:
        open(os.path.join(SRC, 'ref', name), 'wb').write(z.read(inner))
key = apppack.pack(os.path.join(SRC, 'game.bin'), plain='--plain' in sys.argv)
open(os.path.join(SRC, 'Pack.g.cs'), 'w', encoding='utf-8').write(
    '// written by build-exe.py for this build only (not in pc/): the version, whether it is a --debug build, and the key of game.bin (pack.cjs)\n'
    'namespace Holdfast { static partial class Pack {\n'
    '    internal const string Version = "%s";\n    internal const bool Debug = %s;\n'
    '    static byte[] Key() { return new byte[] { %s }; }\n} }\n' % (ver, 'true' if DEBUG else 'false', apppack.key_list(key)))

# 4. build
r = subprocess.run(['dotnet', 'build', os.path.join(SRC, 'Holdfast.csproj'), '-c', 'Release', '-nologo', '-v', 'q', '-p:Version=' + ver, '-o', os.path.join(OUT, 'bin')])
if r.returncode: sys.exit('dotnet build failed')
exe = os.path.join(HERE, 'Holdfast-debug.exe' if DEBUG else 'Holdfast.exe')
shutil.copy(os.path.join(OUT, 'bin', 'Holdfast.exe'), exe)
print('%s: version %s%s, %.1f MB' % (os.path.basename(exe), ver, ' (debug: F12 and DevTools on port 9229)' if DEBUG else '', os.path.getsize(exe) / 1e6))
if '--run' in sys.argv: subprocess.Popen([exe], close_fds=True)
