set -e
cut(){ ffmpeg -v error -ss $1 -t $2 -i src.mp4 -an -vf "crop=$4:exact=1" -c:v libx264 -preset slow -crf 6 look/$3.mp4; }
cut 6 5 w1 880:140:20:380; cut 56.5 4.5 w2 1040:200:760:560; cut 75.5 5 w3 1300:160:620:750; cut 94 5 w4 1040:200:760:440
echo ok > out/ok.txt; ls -l look
