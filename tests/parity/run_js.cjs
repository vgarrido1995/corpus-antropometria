// run_js.cjs — calcula resultados con el motor JS (calc.js) para los perfiles dados.
// Uso: node run_js.cjs <profiles.json> <out.json>
const fs = require("fs");
const path = require("path");
const base = path.join(__dirname, "..", "..", "js");
global.window = {};
const code = fs.readFileSync(path.join(base, "data.js"), "utf8")
  + fs.readFileSync(path.join(base, "calc.js"), "utf8");
new Function("window", code)(global.window);

const profiles = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = profiles.map(p => global.window.calcular(p.datos, p.config || {}));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
