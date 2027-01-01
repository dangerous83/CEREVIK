#!/usr/bin/env bash
# Copies the seven Videography films from the owner's shared links into site pieces of 8 MB. Reads only the size of the other films.
set -euo pipefail
U='https://drive.usercontent.google.com/download?export=download&confirm=t&id='
mkdir -p /tmp/f; : > film-copy/report.txt
while read -r name id; do
  curl -fsSL --retry 3 -o /tmp/f/in.mp4 "$U$id"
  p() { ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of csv=p=0 /tmp/f/in.mp4 | head -1; }
  v=$(p v:0 codec_name,width,height,pix_fmt); a=$(p a:0 codec_name); how=copy
  if [[ $v == h264,*yuv420p* && ( $a == aac* || -z $a ) ]]; then ffmpeg -v error -y -i /tmp/f/in.mp4 -map 0:v:0 -map '0:a:0?' -c copy -movflags +faststart /tmp/f/out.mp4 </dev/null
  else how=encode; ffmpeg -v error -y -i /tmp/f/in.mp4 -map 0:v:0 -map '0:a:0?' -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart /tmp/f/out.mp4 </dev/null; fi
  d=assets/film-pieces/videography-$name; rm -rf "$d"; mkdir -p "$d"
  split -b 8388608 -d -a 2 --additional-suffix=.bin /tmp/f/out.mp4 "$d/"
  echo "$name $(stat -c %s /tmp/f/out.mp4) $how $v $a $(ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/f/out.mp4) $(sha256sum < /tmp/f/out.mp4 | cut -c1-16)" >> film-copy/report.txt
done < film-copy/seven.txt
echo "--- others: size only" >> film-copy/report.txt
while read -r id; do
  n=$(curl -sSL -r 0-0 -D - -o /dev/null "$U$id" | tr -d '\r' | sed -n 's#^[Cc]ontent-[Rr]ange: bytes 0-0/##p' | tail -1 || true)
  echo "$id ${n:-unknown}" >> film-copy/report.txt
done < film-copy/others.txt
