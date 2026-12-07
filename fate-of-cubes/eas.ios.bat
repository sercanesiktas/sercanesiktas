@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Fate of Cubes - iOS App Store Connect

echo.
echo === Fate of Cubes: iOS build + App Store Connect yukleme ===
echo Build GitHub Actions macOS makinesinde calisir, Mac gerekmez.
echo.

where gh >nul 2>nul || (echo [HATA] GitHub CLI yok. https://cli.github.com adresinden kur, sonra: gh auth login & goto :hata)
gh auth status >nul 2>nul || (echo [HATA] GitHub'a giris yap: gh auth login & goto :hata)

git add -A >nul 2>nul
git diff --cached --quiet || git commit -m "iOS build oncesi guncelleme" >nul
git push || goto :hata

gh workflow run ios.yml || goto :hata
echo.
echo Build baslatildi. Ilerlemeyi izle:
timeout /t 5 >nul
gh run watch --exit-status
if errorlevel 1 goto :hata

echo.
echo === TAMAM ===
echo Build App Store Connect'e yuklendi. Islenmesi 10-30 dk surer, sonra TestFlight'ta gorunur.
pause
exit /b 0

:hata
echo.
echo *** Islem basarisiz oldu. ***
pause
exit /b 1
