# Fate of Cubes — App Store paketleme

Oyun kodu ve iOS projesi hazır. Bu klasördeki `ios/` klasörü Xcode ile açılır.
Oyunun kaynağına dokunulmaz; `www/` her seferinde yeniden üretilir.

## 1. Gereken hesaplar ve programlar

- Xcode: App Store'dan kurulur (yaklaşık 10 GB). Kurulunca bir kez aç, lisansı kabul et.
- Apple Developer Program: arkadaşının hesabı. Seni ekibe almalı veya imzayı o atmalı.
- AdMob: arkadaşının hesabında **iOS uygulaması** oluşturulur. Gereken üç kimlik:
  - Uygulama kimliği: `ca-app-pub-...~...`
  - Ödüllü reklam birimi: `ca-app-pub-.../...`
  - Geçiş (interstitial) reklam birimi: `ca-app-pub-.../...`

Gerçek AdMob kimlikleri `reklam.json` içinde; uygulama kimliği `oyun.json` →
`mobil.admobIos` alanında. Değiştirirsen `npm run senkron` çalıştır.
Ödeme almak için AdMob → **Ödemeler** bölümünü de tamamla.

## 2. Projeyi açma

Terminalde bu klasörde:

```sh
npm run ios
```

Xcode açılır. Solda `App` projesini seç:

1. `Signing & Capabilities` sekmesi → `Team` alanında arkadaşının ekibini seç.
2. `Bundle Identifier` şu olmalı: `com.vektorislab.fateofcubes`
3. Üstten bir iPhone (veya simulator) seçip `Run` ile dene.

Reklamlar TestFlight'ta ve gerçek cihazda çalışır. Kendi reklamlarına tıklama;
AdMob hesabını kapatabilir. Uygulama mağazada onaylanana kadar reklamlar sınırlı
görünebilir, bu normaldir.

## 3. TestFlight ve yükleme

1. Xcode → `Product` → `Archive`.
2. Organizer açılınca `Distribute App` → `App Store Connect` → `Upload`.
3. App Store Connect'te yeni uygulama oluştur:
   - Ad: `Fate of Cubes`
   - Bundle ID: `com.vektorislab.fateofcubes`
   - Birincil dil: English (U.S.); sonra Russian ve Turkish ekle.
   - Fiyat: Ücretsiz.
4. Metinler, kategori, yaş ve gizlilik cevapları: `../cikti/app-store/YUKLE.md`
5. Görseller: `../cikti/app-store/ikon-1024.png` ve `../cikti/app-store/ekranlar/`
6. Gizlilik politikası: `https://apps.vektorislab.workers.dev/legal/privacy.html`
7. Destek adresi: `https://apps.vektorislab.workers.dev/fate-of-cubes/`
8. IDFA sorusu: **Evet** (reklamlar). ATT izni ve UMP onay formu kodda hazır.
9. Uygulama içi satın alma: **Yok**. Reklam: **Var**. Çocuklara yönelik: **Hayır**.
10. TestFlight ile telefonda bir tur oyna, sonra `Submit for Review`.

Her yeni yüklemede `CURRENT_PROJECT_VERSION` (build numarası) artmalı. Xcode bunu
genelde kendisi artırır; artmazsa `ios/App/App.xcodeproj` içinde 1'den 2'ye çıkar.

## 4. Dosyaları fabrikaya bildirme

Yükleme bitince `.ipa` dosyasını `../cikti/app-store/` içine koy ve terminalde:

```sh
node fabrika.mjs yuklendi fate-of-cubes
```

## Notlar

- `www/` ve `ios/App/App/public/` otomatik üretilir; elle düzenleme.
- Oyunun App Store sürümünde dil cihaz dilinden alınır (tr/ru/en).
- Gizlilik bağlantıları oyunun içinde de açılır; uygulama içinden kaldırılmaz.
- Bu Mac'te Xcode yok; `node fabrika.mjs magaza fate-of-cubes app-store` bu yüzden
  "Xcode kurulu değil" ve "paket yok" der. Xcode kurulunca bu iki madde kendiliğinden geçer.
- Gizlilik adresi bu ağdan (telefon hotspot) açılmıyor; adres canlı ve doğru.
  Normal internette açılır.
