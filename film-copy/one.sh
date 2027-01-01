#!/usr/bin/env bash
# One film: reads the owner's shared copy, writes a web version (at most 1080p) in pieces of 8 MB, a report line and a few frames beside the original.
set -euo pipefail
name=$1 id=$2; W=/tmp/w; mkdir -p $W out/pieces/$name out/report out/look
curl -fsSL --speed-limit 50000 --speed-time 20 --retry 5 --retry-all-errors -o $W/in.mp4 "https://drive.usercontent.google.com/download?export=download&confirm=t&id=$id"
p() { ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of csv=p=0 $W/$3.mp4 | head -1; }
v=$(p v:0 codec_name,width,height,pix_fmt,r_frame_rate in); a=$(p a:0 codec_name in)
IFS=, read -r codec w h pix fps <<< "$v"; dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/in.mp4)
size=$(stat -c %s $W/in.mp4); rate=$(python3 -c "print(int($size*8/$dur/1000))")
# Long films get a slightly lower ceiling than short ones.
read -r crf max pre <<< "$(python3 -c "print('20 9000 slow' if $dur<130 else '21 6000 slow' if $dur<320 else '21 5000 medium')")"
short="if(gt(iw\,ih)\,-2\,min(1080\,iw)):if(gt(iw\,ih)\,min(1080\,ih)\,-2)"
enc() { ffmpeg -v error -y -i $W/in.mp4 -map 0:v:0 -map '0:a:0?' -sn -dn -map_metadata -1 -vf "scale=$short:flags=lanczos,format=yuv420p" -c:v libx264 -preset $pre -crf $crf -maxrate ${max}k -bufsize $((max*2))k -g 120 -c:a aac -b:a 192k -movflags +faststart $W/out.mp4 </dev/null; }
how=encode; clean=0; [[ $codec == h264 && $pix == yuv420p && ( $a == aac || -z $a ) && $w -le 1920 && $h -le 1920 ]] && clean=1
# The original itself goes up only when a web version would save less than a fifth.
enc; if [[ $clean == 1 && $(stat -c %s $W/out.mp4) -gt $((size*80/100)) ]]; then how=copy; fi
if [[ $how == copy ]]; then ffmpeg -v error -y -i $W/in.mp4 -map 0:v:0 -map '0:a:0?' -map_metadata -1 -c copy -movflags +faststart $W/out.mp4 </dev/null; fi
o=$(p v:0 codec_name,width,height,pix_fmt,r_frame_rate out); IFS=, read -r _ ow oh _ <<< "$o"; odur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/out.mp4)
ssim=1; if [[ $how == encode ]]; then
  ssim=$(ffmpeg -v info -i $W/out.mp4 -i $W/in.mp4 -lavfi "[1:v]scale=$ow:$oh:flags=lanczos,format=yuv420p[r];[0:v][r]ssim" -t 60 -f null - 2>&1 </dev/null | grep -oP 'All:\K[0-9.]+' | tail -1)
  for k in 2 5 8; do t=$(python3 -c "print($dur*$k/10)")
    ffmpeg -v error -y -ss $t -i $W/in.mp4 -ss $t -i $W/out.mp4 -filter_complex "[0:v]scale=$ow:$oh:flags=lanczos[a];[a][1:v]hstack" -frames:v 1 -q:v 2 out/look/$name-$k.jpg </dev/null || true; done; fi
split -b 8388608 -d -a 2 --additional-suffix=.bin $W/out.mp4 out/pieces/$name/
echo "$name $(stat -c %s $W/out.mp4) $how from=$size kbps=$rate in=$v out=$o audio=${a:-none} dur=$dur/$odur ssim=$ssim sha=$(sha256sum < $W/out.mp4 | cut -c1-16)" | tee out/report/$name.txt
