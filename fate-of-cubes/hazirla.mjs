import fs from "node:fs";
import path from "node:path";

const kok = import.meta.dirname;
const oyunKlasoru = path.resolve(kok, "..");
const oyun = JSON.parse(fs.readFileSync(path.join(oyunKlasoru, "oyun.json"), "utf8"));
const kaynak = path.resolve(oyunKlasoru, oyun.kaynak);
const www = path.join(kok, "www");
const reklam = JSON.parse(fs.readFileSync(path.join(kok, "reklam.json"), "utf8"));

const kopyala = ["index.html", "i18n.js", "fonts", "legal"];
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of kopyala) {
  const k = path.join(kaynak, f);
  if (!fs.existsSync(k)) {
    console.error("Oyun kaynağında eksik: " + f);
    process.exit(1);
  }
  fs.cpSync(k, path.join(www, f), { recursive: true });
}

fs.writeFileSync(
  path.join(www, "reklam.js"),
  "window.__REKLAM__ = " +
    JSON.stringify({
      uygulamaKimligi: reklam.uygulamaKimligi,
      odullu: reklam.odullu,
      arareklam: reklam.arareklam,
    }) +
    ";\nwindow.FADE_BUILD = true;\n",
);
fs.copyFileSync(path.join(kok, "kopru.js"), path.join(www, "kopru.js"));

const html = path.join(www, "index.html");
let h = fs.readFileSync(html, "utf8");
h = h.replace(/<script src="\/sdk\.js"><\/script>\s*/g, "");
if (!h.includes('src="kopru.js"')) {
  h = h.replace(
    /<head([^>]*)>/i,
    '<head$1>\n    <script src="reklam.js"></script>\n    <script src="kopru.js"></script>',
  );
}
fs.writeFileSync(html, h);

console.log("✓ www hazır → " + path.relative(kok, www));
