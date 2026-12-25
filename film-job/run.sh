set -e
ls -l src.mp4; file src.mp4
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,pix_fmt,r_frame_rate,color_range,color_space,color_transfer,color_primaries,bit_rate,nb_frames,sample_rate,channels -of default=nw=1 src.mp4 | tee out/probe.txt
ffmpeg -v error -i src.mp4 -vf "fps=1/2,scale=384:-2,tile=6x8" -q:v 3 out/sheet%d.jpg
cut(){ ffmpeg -v error -ss $1 -t $2 -i src.mp4 -an -c:v libx264 -preset fast -crf 12 out/$3.mp4; }
cut 5 9 w1; cut 53 10 w2; cut 71 13 w3
ls -l out
