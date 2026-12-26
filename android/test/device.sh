#!/usr/bin/env bash
set -euo pipefail
mkdir -p checks
app=studio.rafli.sela.android
adb install android/out/*.apk
adb shell am start -W -n "$app/.MainActivity"
sleep 4
for round in 1 2 3; do
  adb shell uiautomator dump /sdcard/start.xml
  adb pull /sdcard/start.xml checks/
  if grep -q 'Quickstep' checks/start.xml && grep -q 'android:id/aerr_wait' checks/start.xml; then
    adb shell input tap 310 1310
    sleep 4
  else
    break
  fi
done
adb exec-out screencap -p > checks/start.png
# Pixel 5 emulator, 1080 x 2340. WebView is a single node on headless Android.
grep -q 'android.webkit.WebView' checks/start.xml
adb shell input tap 540 1665
sleep 2
adb exec-out screencap -p > checks/demo.png
adb shell input tap 950 250
sleep 1
adb exec-out screencap -p > checks/prefs.png
adb shell input keyevent 4
adb shell dumpsys activity activities | grep -F "$app/.MainActivity" > /dev/null
bash -x android/test/session.sh
