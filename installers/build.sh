#!/bin/bash
# 설치 파일 3종을 download/ 에 만든다 (Ubuntu 24.04).
# apt install nsis apksigner aapt zipalign dalvik-exchange libandroid-23-java android-sdk-platform-23 default-jdk-headless librsvg2-bin python3-pil
# 사용: KEYSTORE=서명키.jks KEYPASS=비밀번호 installers/build.sh   (서명 키는 저장소에 올리지 않는다)
set -euo pipefail
cd "$(dirname "$0")/.."; ROOT=$PWD; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p download
: "${KEYSTORE:?}" "${KEYPASS:?}"; export KEYPASS
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar

# Android
cp -r installers/android "$T/a"; cd "$T/a"
rsvg-convert -w 192 "$ROOT/icons/icon.svg" -o res/mipmap-xxxhdpi/ic_launcher.png
sed 's/<rect[^>]*>//;s/scale(1)/scale(.5)/' "$ROOT/icons/icon.svg" | rsvg-convert -w 432 -o res/mipmap-xxxhdpi/ic_fg.png
mkdir -p assets/www gen obj
(cd "$ROOT" && cp --parents index.html app.css app.js theme.js sw.js manifest.webmanifest data/terms.json icons/*.png "$T/a/assets/www/")
aapt package -f -m -J gen -M AndroidManifest.xml -S res -A assets -I "$JAR" -F u.apk
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -encoding utf-8 -d obj $(find gen java -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex obj
aapt add u.apk classes.dex >/dev/null
zipalign -f 4 u.apk z.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out "$ROOT/download/AX-Terms-Android.apk" z.apk
rm -f "$ROOT"/download/*.idsig

# Windows
cp -r "$ROOT/installers/windows" "$T/w"; cd "$T/w"
rsvg-convert -w 256 "$ROOT/icons/icon.svg" -o i.png
python3 -c "from PIL import Image; Image.open('i.png').save('ax.ico', sizes=[(n,n) for n in (16,24,32,48,64,128,256)]); b=Image.new('RGB',(328,628),'#ffd41d'); i=Image.open('i.png').convert('RGBA'); b.paste(i,(36,186),i); b.save('side.bmp')"
makensis -V2 -INPUTCHARSET UTF8 "-DOUT=$ROOT/download/AX-Terms-Windows-Setup.exe" setup.nsi

# iPhone
cd "$ROOT"; python3 installers/iphone/make.py download/AX-Terms-iPhone.mobileconfig
(cd download && sha256sum AX-Terms-* > SHA256SUMS.txt)
