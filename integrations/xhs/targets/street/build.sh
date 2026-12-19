#!/usr/bin/env bash
set -euo pipefail
src="$(cd "$1" && pwd)/public/play/street-downstairs"
here="$(cd "$(dirname "$0")" && pwd)"
out="$2"
mkdir -p "$out"
cd "$out"
if [ -e package ]; then echo "Use a fresh output directory." >&2; exit 1; fi
cp "$here/xhs.js" .
python3 "$here/adapt.py" "$src"
node "$here/compat.cjs"
cp "$here/../../gamevado-xhs-ops.js" "$here/../../gamevado-xhs-panel.js" "$here/../../feature-video/video.js" package/
(cd package && zip -q ../street-diary-xhs-ops-preview.zip *.js index.html)
