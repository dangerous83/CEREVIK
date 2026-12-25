set -e
python3 film-job/lut.py g.cube
python3 film-job/render.py 19 10M out/ceo-film-green.mp4
ls -l out && sha256sum out/ceo-film-green.mp4 > look/sum.txt
split -b 8388608 -d -a 2 --additional-suffix=.bin out/ceo-film-green.mp4 look/ && ls -l look
