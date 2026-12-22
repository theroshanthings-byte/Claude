// Minifies dist/assets in place (run after build.py --wix). Needs terser + csso.
const fs = require('fs'), path = require('path');
const M = process.env.MINDIR;
const { minify } = require(path.join(M, 'node_modules/terser'));
const csso = require(path.join(M, 'node_modules/csso'));
(async () => {
  const js = 'dist/assets/app.js', css = 'dist/assets/style.css';
  const r = await minify(fs.readFileSync(js, 'utf8'), { compress: true, mangle: true });
  fs.writeFileSync(js, r.code);
  fs.writeFileSync(css, csso.minify(fs.readFileSync(css, 'utf8')).css);
  console.log('minified', fs.statSync(js).size, fs.statSync(css).size);
})();
