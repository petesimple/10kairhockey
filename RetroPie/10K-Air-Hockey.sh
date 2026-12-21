#!/bin/bash
set -eu
cd "$HOME/RetroPie/roms/ports/10KHours"
browser=$(command -v chromium || command -v chromium-browser)
python3 RetroPie/port.py &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$server"
"$browser" --user-data-dir="$HOME/.config/10k-airhockey" --no-first-run --disable-session-crashed-bubble --kiosk http://127.0.0.1:8765/
