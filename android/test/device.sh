#!/usr/bin/env bash
set -euo pipefail
mkdir -p checks
app=studio.rafli.sela.android
adb install android/out/*.apk
adb shell am start -W -n "$app/.MainActivity"
sleep 4
adb exec-out screencap -p > checks/start.png
adb shell uiautomator dump /sdcard/start.xml
adb pull /sdcard/start.xml checks/
# Pixel 5 emulator, 1080 x 2340. WebView is a single node on headless Android.
grep -q 'android.webkit.WebView' checks/start.xml
adb shell input tap 540 1620
sleep 2
adb exec-out screencap -p > checks/demo.png
adb shell input tap 950 175
sleep 1
adb exec-out screencap -p > checks/prefs.png
adb shell input keyevent 4
adb shell dumpsys activity activities | grep -F "$app/.MainActivity" > /dev/null
bash android/test/session.sh
