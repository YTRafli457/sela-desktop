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
grep -q 'Coba demo' checks/start.xml
python3 - <<'PY'
from xml.etree import ElementTree
import subprocess,re
for n in ElementTree.parse("checks/start.xml").iter("node"):
    if 'Coba demo' in n.get('text',''):
        x,y,r,b=map(int,re.findall(r'\d+',n.get('bounds')))
        subprocess.check_call(['adb','shell','input','tap',str((x+r)//2),str((y+b)//2)])
        break
PY
sleep 1
adb exec-out screencap -p > checks/demo.png
adb shell uiautomator dump /sdcard/demo.xml
adb pull /sdcard/demo.xml checks/
grep -q 'Rafli Studio' checks/demo.xml
adb shell input tap 945 170
sleep 1
adb exec-out screencap -p > checks/prefs.png
adb shell input keyevent 4
adb shell pm list packages | grep "$app"
