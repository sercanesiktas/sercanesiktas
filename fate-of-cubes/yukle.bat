@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
cd /d "%~dp0"
title Fate of Cubes - Android AAB

echo.
echo === Fate of Cubes: Android AAB uretiliyor ===
echo.

where node >nul 2>nul || (echo [HATA] Node.js yok. https://nodejs.org adresinden 24 veya uzeri kur. & goto :hata)
for /f "tokens=1 delims=." %%v in ('node -v') do set NODEV=%%v
set NODEV=%NODEV:v=%
if %NODEV% LSS 24 (echo [HATA] Node 24 veya uzeri gerekli. Su an: & node -v & goto :hata)
where java >nul 2>nul || (echo [HATA] JDK yok. JDK 21 kur: https://adoptium.net & goto :hata)
where keytool >nul 2>nul || (echo [HATA] keytool yok. JDK kurulumunu kontrol et. & goto :hata)
if "%ANDROID_HOME%"=="" if "%ANDROID_SDK_ROOT%"=="" (
  if exist "%LOCALAPPDATA%\Android\Sdk" (set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk") else (
    echo [HATA] Android SDK bulunamadi. Android Studio kur ^(SDK dahil gelir^) veya ANDROID_HOME tanimla.
    goto :hata
  )
)
if "%ANDROID_HOME%"=="" set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
echo Android SDK: %ANDROID_HOME%

if not exist node_modules (
  echo [1/4] npm paketleri kuruluyor...
  call npm ci || goto :hata
) else (
  echo [1/4] npm paketleri hazir.
)

echo [2/4] Web dosyalari Android'e kopyalaniyor...
call npx cap sync android || goto :hata

if not exist android\keystore.properties (
  echo [3/4] Ilk calistirma: imza anahtari uretiliyor...
  set "SIFRE=%RANDOM%%RANDOM%%RANDOM%Fc!"
  keytool -genkeypair -v -keystore android\upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000 -storepass !SIFRE! -keypass !SIFRE! -dname "CN=Fate of Cubes, O=Fate of Cubes, C=TR" || goto :hata
  (
    echo storeFile=upload-keystore.jks
    echo storePassword=!SIFRE!
    echo keyAlias=upload
    echo keyPassword=!SIFRE!
  ) > android\keystore.properties
  echo.
  echo  ONEMLI: android\upload-keystore.jks ve android\keystore.properties dosyalarini
  echo  YEDEKLE. Kaybedersen Play Store'a guncelleme yukleyemezsin.
  echo.
) else (
  echo [3/4] Imza anahtari hazir.
)

set /p VC=<android\versioncode.txt
set /a VC=%VC%+0
echo [4/4] AAB derleniyor ^(versionCode %VC%^)...
set VERSION_CODE=%VC%
pushd android
call gradlew.bat bundleRelease --no-daemon
if errorlevel 1 (popd & goto :hata)
popd

if not exist dist mkdir dist
copy /y android\app\build\outputs\bundle\release\app-release.aab "dist\FateOfCubes-1.0.2-%VC%.aab" >nul
set /a NEXT=%VC%+1
echo %NEXT%>android\versioncode.txt

echo.
echo === TAMAM ===
echo AAB: %~dp0dist\FateOfCubes-1.0.2-%VC%.aab
echo Play Console ^> Uygulama ^> Production/Internal testing ^> Yeni surum ^> bu dosyayi yukle.
echo.
pause
exit /b 0

:hata
echo.
echo *** Islem basarisiz oldu. Yukaridaki hatayi oku. ***
pause
exit /b 1
