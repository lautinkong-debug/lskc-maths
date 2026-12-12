// Maths Rally: inlines the engines into template.html and writes one self-contained page
// to public/games/maths-rally/index.html. Run: node games/maths-rally/build.cjs
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', '..', 'public', 'games', 'maths-rally', 'index.html');

function buildHtml() {
  const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
  const eng = ['engine.js', 'engine-hcf.js', 'engine-pri.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
  if (!tpl.includes('/*ENGINE*/')) throw new Error('template.html: /*ENGINE*/ placeholder missing');
  return tpl.replace('/*ENGINE*/', () => eng);
}

module.exports = { buildHtml, OUT };

if (require.main === module) {
  const out = buildHtml();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, out);
  console.log(path.relative(process.cwd(), OUT), out.length, 'bytes');
}
