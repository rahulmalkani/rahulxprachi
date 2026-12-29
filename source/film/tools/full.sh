#!/bin/bash
# Renders the whole film: tools/full.sh <name> <seconds> [music file] [music start]
#   -> out/<name>.mp4 (full quality) and out/<name>-phone.mp4. A film that exists is never overwritten. out/ and frames/ stay on this computer, not in git.
# 60 frames a second, each frame averaged over 7 moments of a half-open shutter for real motion blur.
cd "$(dirname "$0")/.."; NAME=$1; SECS=$2; N=$((SECS*60)); J=8; D=out; F=$D/$NAME; mkdir -p frames
# ONLY="94-102 106-122" tools/full.sh V7 122 ... : after a small change to the version just rendered, draws only those seconds again; the other frames are still in frames/
if [ -n "$ONLY" ]; then R=($ONLY); [ "$(ls frames/f*.jpg | wc -l)" -eq $N ] || { echo "EXC the other frames are gone, render it all"; exit 1; }
else R=(0-$SECS); [ -e "$F.mp4" ] && { echo "$NAME already exists, pick the next number"; exit 1; }; rm -f frames/f*.jpg; fi; rm -f frames/log*.txt
TOT=0; for r in "${R[@]}"; do TOT=$((TOT+(${r#*-}-${r%-*})*60)); done; i=0
for r in "${R[@]}"; do A=$((${r%-*}*60)); L=$(((${r#*-}-${r%-*})*60)); K=$(((L*J+TOT/2)/TOT)); [ $K -lt 1 ] && K=1
  for j in $(seq 0 $((K-1))); do BLUR=7,0.0083 PAGE=${PAGE:-film.html} JQ=95 node tools/render.mjs frames frames 60 $SECS $((A+L*j/K)) $((A+L*(j+1)/K)) > frames/log$i.txt 2>&1 & i=$((i+1)); sleep .3; done; done; wait
grep -h "EXC\|LOG\|not ready" frames/log*.txt; echo "frames: $(ls frames/f*.jpg | wc -l) of $N"
[ "$(ls frames/f*.jpg | wc -l)" -eq $N ] || { echo "EXC frames missing, not encoding"; exit 1; }
# MIXED=1: the music file is already levelled and faded for the film, use it as it is
AF="loudnorm=I=-15:TP=-1.5,afade=t=in:d=1.2,afade=t=out:st=$((SECS-4)):d=4"; [ -n "$MIXED" ] && AF=anull
A=(); M=(); [ -n "$3" ] && { A=(-ss ${4:-0} -t $SECS -i "$3"); M=(-map 0:v -map 1:a -af "$AF" -ar 48000 -c:a aac); }
mkdir -p $D
enc() { ffmpeg -v error -y -framerate 60 -i frames/f%05d.jpg "${A[@]}" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" "${M[@]}" "${@:2}" -c:v libx264 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart "$1"; }
enc $F.mp4 -b:a 192k -preset medium -crf 17 &
enc $F-phone.mp4 -b:a 128k -preset medium -crf 25 -maxrate 6M -bufsize 12M & wait
for f in $F.mp4 $F-phone.mp4; do echo "$f $(ffprobe -v error -show_entries stream=codec_name,r_frame_rate:format=duration,size -of csv=p=0 $f | tr '\n' ' ')"; done
