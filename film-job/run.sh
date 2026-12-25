set -e
python3 film-job/lut.py g.cube
python3 film-job/render.py 19 10M out/ceo-film-green.mp4
F=out/ceo-film-green.mp4
{ ls -l $F; ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,width,height,nb_frames,duration,bit_rate -of default=nw=1 $F; } | tee look/probe.txt
i=0; for t in 3 9.2 26 31 59.5 61 78.2 97.5 119 143 153 163; do i=$((i+1)); n=$(printf %02d $i); for v in src:src.mp4 new:$F; do ffmpeg -v error -y -ss $t -i ${v#*:} -frames:v 1 -vf scale=in_color_matrix=bt709 ${v%%:*}.png; done; ffmpeg -v error -y -i src.png -i new.png -filter_complex "hstack" -q:v 2 look/pair$n.jpg; done
sel(){ echo "[0:v]trim=$1:$2,setpts=PTS-STARTPTS[v$3];[0:a]atrim=$1:$2,asetpts=PTS-STARTPTS[a$3];"; }
ffmpeg -v error -i $F -filter_complex "$(sel 2 10.2 0)$(sel 57 61 1)$(sel 76 79.3 2)$(sel 96.5 98.7 3)$(sel 142 147 4)$(sel 152 163 5)[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4][v5][a5]concat=n=6:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 21 -maxrate 6M -bufsize 10M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart look/sample.mp4
ls -l look
