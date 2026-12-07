import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const kok = import.meta.dirname;
const ios = path.join(kok, "ios");
const plist = path.join(ios, "App", "App", "Info.plist");
if (!fs.existsSync(plist)) {
  console.error("Önce ios projesi oluşturulmalı: npx cap add ios");
  process.exit(1);
}

const oyun = JSON.parse(fs.readFileSync(path.resolve(kok, "../oyun.json"), "utf8"));
const reklam = JSON.parse(fs.readFileSync(path.join(kok, "reklam.json"), "utf8"));
const [surumDosyasi, surumKurali] = oyun.surum || ["package.json", '"version": "([\\d.]+)"'];
const surum =
  fs
    .readFileSync(path.resolve(kok, "..", oyun.kaynak, surumDosyasi), "utf8")
    .match(new RegExp(surumKurali))?.[1] || "1.0.0";

const pb = "/usr/libexec/PlistBuddy";
const calistir = (komutlar) => {
  for (const k of komutlar) {
    try {
      execFileSync(pb, ["-c", k, plist], { stdio: "pipe" });
    } catch (e) {}
  }
};

calistir([
  "Delete :GADApplicationIdentifier",
  `Add :GADApplicationIdentifier string ${reklam.uygulamaKimligi}`,
  "Delete :GADIsAdManagerApp",
  "Add :GADIsAdManagerApp bool true",
  "Delete :NSUserTrackingUsageDescription",
  "Add :NSUserTrackingUsageDescription string Your data is used to show you more relevant ads.",
  "Delete :ITSAppUsesNonExemptEncryption",
  "Add :ITSAppUsesNonExemptEncryption bool false",
  "Delete :CFBundleDisplayName",
  "Add :CFBundleDisplayName string Fate of Cubes",
  "Delete :SKAdNetworkItems",
  "Add :SKAdNetworkItems array",
]);

const skad = fs
  .readFileSync(path.join(kok, "skadnetwork.txt"), "utf8")
  .split("\n")
  .map((s) => s.trim())
  .filter(Boolean);
calistir(
  skad.flatMap((id, n) => [
    `Add :SKAdNetworkItems:${n} dict`,
    `Add :SKAdNetworkItems:${n}:SKAdNetworkIdentifier string ${id}`,
  ]),
);

const ikon = path.resolve(kok, "../gorsel/ikon-1024.png");
const ikonHedef = path.join(
  ios,
  "App",
  "App",
  "Assets.xcassets",
  "AppIcon.appiconset",
  "AppIcon-512@2x.png",
);
if (fs.existsSync(ikon) && fs.existsSync(path.dirname(ikonHedef))) {
  fs.copyFileSync(ikon, ikonHedef);
}

const proje = path.join(ios, "App", "App.xcodeproj", "project.pbxproj");
if (fs.existsSync(proje)) {
  let p = fs.readFileSync(proje, "utf8");
  p = p.replace(/TARGETED_DEVICE_FAMILY = "?1,2"?;/g, "TARGETED_DEVICE_FAMILY = 1;");
  p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${surum};`);
  p = p.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, "CURRENT_PROJECT_VERSION = 1;");
  fs.writeFileSync(proje, p);
}

console.log(`✓ iOS ayarları: sürüm ${surum}, AdMob ${reklam.uygulamaKimligi}, ${skad.length} SKAdNetwork`);
