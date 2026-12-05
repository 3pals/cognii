#!/bin/sh
# Rebuilds devpost/cognii-teaser.mp4 from the stills in devpost/stills.
# Usage: sh devpost/make-demo.sh [workDir]
set -e
cd "$(dirname "$0")/.."
W="${1:-${TMPDIR:-/tmp}/cognii-teaser}"; mkdir -p "$W"
S=devpost/stills
# Fake camera feeds: Maya's selfie, the garden moment, and Dad with a slow push-in.
ffmpeg -loglevel error -y -loop 1 -i $S/family.jpg -t 4 -r 15 -vf "scale=960:960,crop=720:960,format=yuv420p" "$W/family.y4m"
ffmpeg -loglevel error -y -loop 1 -i $S/moment.jpg -t 4 -r 15 -vf "scale=720:960,format=yuv420p" "$W/moment.y4m"
ffmpeg -loglevel error -y -loop 1 -i $S/parent.jpg -t 14 -r 15 -vf "scale=1440:1920,zoompan=z='1+0.0006*on':x='iw/2-iw/zoom/2':y='ih/2.4-ih/zoom/2.4':d=1:s=720x960:fps=15,format=yuv420p" "$W/parent.y4m"
rm -rf "$W/rec"
node devpost/record-demo.js "$W" "$W/rec"
node devpost/make-demo.js "$W/rec" devpost/cognii-teaser.mp4
