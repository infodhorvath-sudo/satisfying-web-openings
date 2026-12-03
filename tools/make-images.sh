#!/bin/bash
# Test the starter, record every opening, build GIFs and render the cards.
# Run under the resource gate:  rgate run --class video --label skill-images -- bash tools/make-images.sh
set -e
cd "$(dirname "$0")"
IMG=../docs/images
mkdir -p frames "$IMG"

echo "== test"
node test-starter.js "$PWD/frames"

echo "== capture"
node capture.js "$@"

echo "== gifs"
for d in frames/*/; do
  n=$(basename "$d")
  [ -f "$d/list.txt" ] || continue
  ffmpeg -v error -y -f concat -safe 0 -i "$d/list.txt" \
    -vf "fps=25,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
    -loop 0 "$IMG/$n.gif"
  echo "$n.gif $(du -k "$IMG/$n.gif" | cut -f1) KB"
done

echo "== hero frames"
pick() { python3 - "$1" "$2" <<'EOF'
import sys
d, t = sys.argv[1], float(sys.argv[2]); acc = 0; f = None
lines = open(d + '/list.txt').read().split('\n')
for i in range(0, len(lines) - 1, 2):
    if not lines[i].startswith('file') or not lines[i+1].startswith('duration'): break
    f = lines[i].split("'")[1]; acc += float(lines[i+1].split()[1])
    if acc >= t: break
print(d + '/' + f)
EOF
}
P1=$(pick frames/o2-press "${T1:-3.0}"); P2=$(pick frames/o4-pull "${T2:-2.3}"); P3=$(pick frames/o5-switch "${T3:-2.4}")
echo "$P1 $P2 $P3"
node render-cards.js "$P1" "$P2" "$P3"
ls -la "$IMG"
