// Run: node build.js  (needs react, react-dom and typescript installed)
const fs = require("fs"), path = require("path"), ts = require("typescript");
const dir = __dirname, site = path.join(dir, "site");
const root = n => path.dirname(require.resolve(n + "/package.json"));
const sched = path.dirname(require.resolve("scheduler/package.json", { paths: [root("react-dom")] }));
const mods = {
  "react": path.join(root("react"), "cjs/react.production.js"),
  "scheduler": path.join(sched, "cjs/scheduler.production.js"),
  "react-dom": path.join(root("react-dom"), "cjs/react-dom.production.js"),
  "react-dom/client": path.join(root("react-dom"), "cjs/react-dom-client.production.js"),
};
let v = "/* React (MIT licence) */\n(function(){var M={},C={},process={env:{NODE_ENV:'production'}};\n";
for (const [n, f] of Object.entries(mods)) v += `M[${JSON.stringify(n)}]=function(module,exports,require){\n${fs.readFileSync(f, "utf8")}\n};\n`;
v += "function req(n){if(!C[n]){C[n]={exports:{}};M[n](C[n],C[n].exports,req)}return C[n].exports}\n";
v += "window.React=req('react');window.ReactDOM=Object.assign({},req('react-dom'),req('react-dom/client'));})();\n";
fs.writeFileSync(path.join(site, "vendor.js"), v);
const out = ts.transpileModule(fs.readFileSync(path.join(dir, "src/app.jsx"), "utf8"), { compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2019 } });
fs.writeFileSync(path.join(site, "app.js"), out.outputText);
console.log("built");
