set -e
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,pix_fmt,r_frame_rate,color_range,color_space,color_transfer,color_primaries,bit_rate,nb_frames,sample_rate,channels -of default=nw=1 src.mp4 | tee look/probe.txt
ffmpeg -v error -i src.mp4 -vf "fps=1/2,scale=384:-2,tile=6x8" -q:v 3 look/sheet%d.jpg
cut(){ ffmpeg -v error -ss $1 -t $2 -i src.mp4 -an -vf "scale=1920:1080,crop=$4" -c:v libx264 -preset slow -crf 10 -pix_fmt yuv444p look/$3.mp4; }
cut 5 9 w1 880:200:20:360; cut 53 10 w2 1040:200:740:580; cut 71 13 w3 1280:200:620:740
ls -l look; cp look/probe.txt out/
