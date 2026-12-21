#!/bin/bash
# shoot.sh — 4 real headless-Chromium renders 1024x640 -> screenshots/
# (root) + dashboard/screenshots/ byte-identical copies + sheet mocks
# into the packet dir passed as $1 (default /tmp).
# SPDX-License-Identifier: MIT
set -e
cd "$(dirname "$0")"
CHROME=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
PACKET=${1:-/tmp/porter-sheet}
mkdir -p screenshots dashboard/screenshots "$PACKET"
names=(01-cover 02-tags 03-hatch 04-escaped)
for i in 1 2 3 4; do
  $CHROME --no-sandbox --disable-gpu --hide-scrollbars --window-size=1024,640 \
    --virtual-time-budget=3000 --screenshot=/tmp/porter-shot$i.png \
    "file://$PWD/game/index.html?shot=$i&still=1" 2>/dev/null
done
python3 - "$PACKET" <<'PYEOF'
import sys
from PIL import Image
packet = sys.argv[1]
names = ['01-cover', '02-tags', '03-hatch', '04-escaped']
shots = []
for i, name in enumerate(names, 1):
    im = Image.open(f'/tmp/porter-shot{i}.png').convert('RGB')
    assert im.size == (1024, 640), im.size
    shots.append(im)
    im.save(f'screenshots/{name}.jpg', quality=88, optimize=True)
    im.save(f'dashboard/screenshots/{name}.jpg', quality=88, optimize=True)
sheet = Image.new('RGB', (768, 640), (10, 10, 12))
sheet.paste(shots[0].resize((768, 480), Image.LANCZOS), (0, 0))
for i in range(3):
    sheet.paste(shots[i + 1].resize((256, 160), Image.LANCZOS), (i * 256, 480))
sheet.save(f'{packet}/sheet768.png', optimize=True)
sheet.resize((384, 320), Image.LANCZOS).save(f'{packet}/sheet384.png', optimize=True)
sheet.resize((192, 160), Image.LANCZOS).save(f'{packet}/sheet192.png', optimize=True)
for w in (768, 384, 192):
    shots[0].resize((w, int(w * 640 / 1024)), Image.LANCZOS).save(
        f'{packet}/eye-cover-{w}.png', optimize=True)
PYEOF
ls -l screenshots/
sha256sum screenshots/*.jpg dashboard/screenshots/*.jpg | cut -c1-12,67-
