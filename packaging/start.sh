#!/bin/sh
# EW Tutorial - local web server for macOS and Linux. Nothing to install:
# uses Python 3 if the machine has a working one, otherwise the Perl that ships with macOS and Linux.
cd "$(dirname "$0")" || exit 1
ROOT="$(pwd)/app"
if [ ! -f "$ROOT/index.html" ]; then
  echo "Cannot find the tutorial files in: $ROOT"
  echo "Extract the whole zip first, then run this file from the extracted folder."
  exit 1
fi

# A fixed port keeps the browser's saved progress (it is stored per address). Fall back to the next ones if busy.
PORT=""
for p in 8173 8174 8175 8176 8177 8178 8179 8180 8181 8182 8183; do
  if command -v nc >/dev/null 2>&1; then
    nc -z 127.0.0.1 "$p" >/dev/null 2>&1 || { PORT=$p; break; }
  else
    PORT=$p; break
  fi
done
[ -n "$PORT" ] || { echo "Ports 8173-8183 are all in use. Close other copies of the tutorial and try again."; exit 1; }

URL="http://localhost:$PORT/learn/lessons/"
open_browser() {
  sleep 1
  if command -v open >/dev/null 2>&1; then open "$URL"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1
  else echo "Open $URL in your browser."; fi
}

echo ""
echo "  EW Tutorial is running at $URL"
echo "  Keep this window open while you use the tutorial. Close it (or press Ctrl+C) to stop."
echo ""

# On a Mac without developer tools, /usr/bin/python3 is only an installer stub, so test that it really runs.
if command -v python3 >/dev/null 2>&1 && python3 -c 'import http.server' >/dev/null 2>&1; then
  open_browser &
  exec python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT"
elif command -v perl >/dev/null 2>&1; then
  open_browser &
  exec perl "$(pwd)/server.pl" "$ROOT" "$PORT"
else
  echo "Neither Python 3 nor Perl was found. Serve the 'app' folder with any static web server and open /learn/lessons/."
  exit 1
fi
