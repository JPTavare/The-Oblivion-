// Uso (na pasta do projeto):  node tools/gerar-art.js
// Cada arquivo em assets/art/ cujo nome (sem extensão) é o id de uma carta vira a ilustração dela.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'art');
const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f)).sort();
const map = {}; files.forEach((f) => { map[f.replace(/\.[^.]+$/, '')] = 'assets/art/' + f; });
const body = Object.keys(map).map((k) => "  " + k + ": '" + map[k] + "',").join('\n');
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'art.js'), 'window.CARD_ART = {\n' + body + '\n};\n');
console.log(files.length + ' ilustrações registradas em assets/art.js');
