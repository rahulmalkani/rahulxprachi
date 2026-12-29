#!/bin/bash
# A stretch of the film: tools/clip.sh <name> <from s> <to s> [music file]   -> out/<name>.mp4
cd "$(dirname "$0")/.."; NAME=$1; A=$(($2*60)); B=$(($3*60)); N=$((B-A)); J=8; mkdir -p frames out; rm -f frames/f*.jpg frames/log*.txt
for i in $(seq 0 $((J-1))); do BLUR=7,0.0083 PAGE=${PAGE:-film.html} JQ=95 node tools/render.mjs frames frames 60 $3 $((A+N*i/J)) $((A+N*(i+1)/J)) > frames/log$i.txt 2>&1 & sleep .3; done; wait
grep -h "EXC\|LOG\|not ready" frames/log*.txt; echo "frames: $(ls frames/f*.jpg | wc -l) of $N"
M=(); [ -n "$4" ] && M=(-ss $2 -t $(($3-$2)) -i "$4" -map 0:v -map 1:a -af "loudnorm=I=-15:TP=-1.5,afade=t=in:d=0.6,afade=t=out:st=$(($3-$2-1)):d=1" -ar 48000 -c:a aac -b:a 160k)
ffmpeg -v error -y -framerate 60 -start_number $A -i frames/f%05d.jpg "${M[@]}" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 20 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart out/$NAME.mp4; ls -lh out/$NAME.mp4
