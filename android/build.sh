#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:?Set ANDROID_HOME first}
tools="$sdk/build-tools/35.0.0"
platform="$sdk/platforms/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{res/drawable-nodpi,assets,classes,dex} out
cp ../src-tauri/icons/icon.png "$work/res/drawable-nodpi/sela.png"
cp -R ../ui/fonts ../ui/{timing,sync}.js ../ui/mark.svg assets/* "$work/assets/"
cp ../LICENSE "$work/assets/LICENSE"
javac -encoding UTF-8 --release 8 -classpath "$platform" -d "$work/classes" src/*.java
"$tools/d8" --min-api 29 --lib "$platform" --output "$work/dex" "$work"/classes/studio/rafli/sela/android/*.class
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$platform" -A "$work/assets" --manifest AndroidManifest.xml --version-code 1 --version-name 0.1-alpha "$work/res.zip" -o "$work/raw.apk"
apk="$PWD/out/SELA-Lyrics-Android-0.1-Alpha.apk"
(cd "$work/dex" && zip -q "$work/raw.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/raw.apk" "$work/aligned.apk"
# This disposable debug key is only for testing, never for a store release.
keytool -genkeypair -alias test -keystore "$work/test.p12" -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 365 -dname "CN=SELA Android Test"
"$tools/apksigner" sign --ks "$work/test.p12" --ks-pass pass:android --out "$apk" "$work/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
sha256sum "$apk"
