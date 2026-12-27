#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
ports="$HOME/RetroPie/roms/ports"
mkdir -p "$ports/10KHours/RetroPie"
cp ./*.html ./*.js ./*.png ./*.json ./*.webmanifest "$ports/10KHours/"
cp -R icons music "$ports/10KHours/"
cp RetroPie/port.py "$ports/10KHours/RetroPie/"
launcher="$ports/10K-Air-Hockey.sh"
if [ -e "$launcher" ]; then cp "$launcher" "$launcher.backup.$(date +%s)"; fi
install -m 755 RetroPie/10K-Air-Hockey.sh "$launcher"
echo "Installed. Restart EmulationStation and select 10K Air Hockey in Ports."
