// Copies the offline OCR (Lens) and voice-search engines into electron/vendor
const fs = require('fs'), path = require('path');
const V = path.join(__dirname, '..', 'electron', 'vendor'), nm = p => path.join(__dirname, '..', 'node_modules', p);
const cp = (from, to) => { fs.mkdirSync(path.dirname(path.join(V, to)), { recursive: true }); fs.copyFileSync(nm(from), path.join(V, to)); };
cp('tesseract.js/dist/tesseract.min.js', 'tesseract/tesseract.min.js');
cp('tesseract.js/dist/worker.min.js', 'tesseract/worker.min.js');
for (const f of fs.readdirSync(nm('tesseract.js-core'))) if (/^tesseract-core.*\.(js|wasm)$/.test(f)) cp('tesseract.js-core/' + f, 'tesseract-core/' + f);
for (const l of ['eng', 'swa']) { const d = fs.readdirSync(nm('@tesseract.js-data/' + l)).find(x => /^4/.test(x)); cp(`@tesseract.js-data/${l}/${d}/${l}.traineddata.gz`, `lang/${l}.traineddata.gz`); }
cp('vosk-browser/dist/vosk.js', 'vosk.js');
console.log('vendor ready:', fs.readdirSync(V).join(', '), fs.existsSync(path.join(V, 'vosk-model.tar.gz')) ? '(voice model present)' : '(voice model not yet downloaded)');
