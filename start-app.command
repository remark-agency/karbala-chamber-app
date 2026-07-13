#!/bin/zsh
# مشغّل نظام غرفة تجارة كربلاء المقدسة
# Double-click this file to start the app server and open it in your browser.

cd "$(dirname "$0")" || exit 1

PORT=8420
URL="http://localhost:$PORT"

# Find a python3 interpreter.
PY="$(command -v python3)"
if [[ -z "$PY" ]]; then
  echo "خطأ: python3 غير موجود على هذا الجهاز. الرجاء تثبيت Python 3 ثم إعادة المحاولة."
  echo "Error: python3 not found. Please install Python 3 and try again."
  read -r "?اضغط Enter للإغلاق..."
  exit 1
fi

# Start the local server only if the port is not already in use.
if ! lsof -i :"$PORT" >/dev/null 2>&1; then
  echo "بدء تشغيل الخادم المحلي على المنفذ $PORT ..."
  nohup "$PY" -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
  # Wait until the server responds (max ~5 seconds).
  for i in {1..10}; do
    if lsof -i :"$PORT" >/dev/null 2>&1; then
      break
    fi
    sleep 0.5
  done
else
  echo "الخادم يعمل بالفعل على المنفذ $PORT."
fi

echo "فتح التطبيق: $URL"
open "$URL"
