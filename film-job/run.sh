set -e
ffmpeg -v error -ss 75.5 -t 5 -i src.mp4 -an -vf "crop=1300:180:620:680:exact=1" -c:v libx264 -preset slow -crf 6 look/w3.mp4
python3 film-job/lut.py g.cube
i=0; for t in 3 5 9.2 13 26 31 35 43 48 53 59 61 63 65 67 78 91 97 105 109 119 124 126 129 135 143 149 153 162 169; do i=$((i+1)); ffmpeg -v error -ss $t -i src.mp4 -frames:v 1 -vf "split[a][b];[b]format=gbrpf32le,lut3d=g.cube:interp=tetrahedral,format=rgb24[c];[a]format=rgb24[d];[d][c]hstack,scale=960:-2" $(printf t%02d.png $i); done
ffmpeg -v error -i t%02d.png -vf tile=2x15 -q:v 2 look/colour.jpg
echo ok > out/ok.txt
