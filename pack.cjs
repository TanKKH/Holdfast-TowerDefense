// The apps' copy of the game: the PC and phone apps ship the page minified and encrypted, not as readable source. build-apk.py and build-exe.py run it.
//   node pack.cjs holdfast.html out.bin [--plain] [--html out.html]
// 1. Shrinks the page with esbuild: the game's script (the hfGame data block), the small scripts and the style blocks. Comments and spaces go, local names
//    get short; global names, properties and strings stay, so the game runs as it does from holdfast.html (and a camp with the browser page still matches).
//    HTML comments go too. --plain leaves the page as it is (to rule the shrinking out when something breaks only in the apps).
// 2. gzip, then AES-256-CBC under a key made fresh for every build: out.bin is the 16-byte IV and then the ciphertext. The last line printed is JSON with the
//    key in hex, which the build compiles into the app (MainActivity's Pack, the exe's Pack). --html also writes the shrunk page, for tests in a browser.
// esbuild is fetched once into build-pack/tools (its own package.json there, so npm never walks up to another project's).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), cp = require('child_process');
const ESBUILD = '0.24.2', TOOLS = path.join(__dirname, 'build-pack', 'tools');
const args = process.argv.slice(2), flag = f => { const i = args.indexOf(f); if (i < 0) return false; args.splice(i, 1); return true },
  opt = f => { const i = args.indexOf(f); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v };
const plain = flag('--plain'), htmlOut = opt('--html'), [src, out] = args;
if (!src || !out) { console.error('usage: node pack.cjs holdfast.html out.bin [--plain] [--html out.html]'); process.exit(2) }

function esbuild() {
  const mod = path.join(TOOLS, 'node_modules', 'esbuild');
  let ok = false; try { ok = JSON.parse(fs.readFileSync(path.join(mod, 'package.json'), 'utf8')).version === ESBUILD } catch (e) { }
  if (!ok) {
    fs.mkdirSync(TOOLS, { recursive: true });
    const pj = path.join(TOOLS, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, '{"private":true}\n');
    console.log('fetching esbuild ' + ESBUILD + ' into build-pack/tools');
    cp.execSync('npm install --prefix "' + TOOLS + '" --no-audit --no-fund --save-exact esbuild@' + ESBUILD, { stdio: 'inherit' });
  }
  return require(mod);
}

const t0 = Date.now(), html = fs.readFileSync(src, 'utf8');
let page = html, nJs = 0, nCss = 0;
if (!plain) {
  const es = esbuild(), O = { minify: true, charset: 'utf8', legalComments: 'none', logLevel: 'error' };
  // the sounds, the music and the pictures are long base64 strings (about half the page); esbuild is about three times faster with them swapped out
  if (html.includes('__HFBIG_')) { console.error('pack: the page already has __HFBIG_ in it'); process.exit(1) }
  const shrink = js => {
    const big = [], s = js.replace(/'([A-Za-z0-9+\/=]{1000,})'|"([A-Za-z0-9+\/=]{1000,})"/g, (m, a, b) => { big.push(a || b); return '"__HFBIG_' + (big.length - 1) + '__"' });
    return es.transformSync(s, Object.assign({ loader: 'js' }, O)).code.trim().replace(/__HFBIG_(\d+)__/g, (m, i) => big[+i]);
  };
  page = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>|<style\b([^>]*)>([\s\S]*?)<\/style>|<!--[\s\S]*?-->/gi, (m, sa, js, ca, css) => {
    if (js !== undefined) {
      const ty = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(sa) || [])[1];
      if (/\bsrc\s*=/i.test(sa) || !js.trim() || ty && !/^(text\/javascript|text\/x-holdfast)$/i.test(ty)) return m;
      nJs++; return '<script' + sa + '>' + shrink(js) + '</script>';
    }
    if (css !== undefined) { nCss++; return '<style' + ca + '>' + es.transformSync(css, Object.assign({ loader: 'css' }, O)).code.trim() + '</style>' }
    return '';   // an HTML comment
  });
}
// the same checks as build.sh: the game's script parses, and every block still ends where it began
const TAG = '<script id="hfGame" type="text/x-holdfast">';
if (page.split(TAG).length !== 2) { console.error('pack: the hfGame block is not there once'); process.exit(1) }
const game = page.split(TAG)[1].split('</script>')[0];
try { new Function(game); for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]) }
catch (e) { console.error('pack: SYNTAX ERR ' + e.message); process.exit(1) }
if (htmlOut) fs.writeFileSync(htmlOut, page);

const key = crypto.randomBytes(32), iv = crypto.randomBytes(16), c = crypto.createCipheriv('aes-256-cbc', key, iv);
const gz = zlib.gzipSync(Buffer.from(page, 'utf8'), { level: 9 });
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, Buffer.concat([iv, c.update(gz), c.final()]));
console.log('pack: %s -> %s (%d scripts, %d styles shrunk), gzip %s, %s s', mb(html.length), plain ? 'not shrunk' : mb(page.length), nJs, nCss,
  mb(gz.length), ((Date.now() - t0) / 1000).toFixed(1));
console.log(JSON.stringify({ key: key.toString('hex') }));
function mb(n) { return (n / 1e6).toFixed(2) + ' MB' }
