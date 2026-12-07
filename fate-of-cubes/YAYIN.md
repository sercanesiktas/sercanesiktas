# Yayın

## Android (Windows)
Gerekenler: Node 24+, JDK 21, Android Studio (SDK).
`yukle.bat` çift tıkla → `dist\FateOfCubes-1.0.2-<kod>.aab`. İlk çalışmada imza anahtarı üretilir
(`android\upload-keystore.jks` + `keystore.properties`), **yedekle**; git'e girmez.
Her çalıştırmada versionCode otomatik artar (`android\versioncode.txt`).
AdMob Android kimlikleri şu an Google TEST kimliği: gerçekleri `reklam.json` (android bölümü),
`www/reklam.js` ve `android/app/src/main/res/values/strings.xml` (admob_app_id) içinde değiştir.

## iOS (GitHub Actions macOS)
Repo → Settings → Secrets → Actions: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (.p8 içeriği),
`APPLE_TEAM_ID`. App Store Connect'te uygulama kaydı açık olmalı.
`eas.ios.bat` push eder, workflow'u (`.github/workflows/ios.yml`) çalıştırır ve izler.
