# Only the few seconds with misspelled words are rebuilt; every other frame passes straight through.
import subprocess as sp, numpy as np, cv2, sys; sys.path.insert(0,'film-job'); import words as w
W,H=1920,1080; N=W*H*3
rd=sp.Popen(['ffmpeg','-v','error','-i','src.mp4','-vf','scale=in_color_matrix=bt709:in_range=tv','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=sp.PIPE)
wr=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-i','src.mp4','-map','0:v','-map','1:a','-vf','format=gbrpf32le,lut3d=g.cube:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
 '-c:v','libx264','-preset','slow','-crf',sys.argv[1],'-maxrate',sys.argv[2],'-bufsize','16M','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[3]],stdin=sp.PIPE)
# start frame, count, crop, function, first and last frame inside the piece
J=[(144,120,(20,380,880,140),w.w1,18,91),(1356,108,(760,560,1040,200),w.w2,16,71),(1812,120,(620,680,1300,180),w.w3,22,80),(2256,120,(760,440,1040,200),w.w4,62,117)]
hold=[];job=None;i=0
def out(f): wr.stdin.write(f.tobytes())
while True:
    b=rd.stdout.read(N)
    if len(b)<N: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3)
    for j in J:
        if i==j[0]: job=j;hold=[]
    if job:
        hold.append(f.copy())
        if len(hold)==job[1]:
            x,y,cw,ch=job[2]; fixed=job[3]([h[y:y+ch,x:x+cw].copy() for h in hold],job[4],job[5])
            for h,c in zip(hold,fixed): h[y:y+ch,x:x+cw]=c
            # the very last frame before the cut still held the old spelling: it repeats the frame before
            if job[3] in (w.w2,w.w4): hold[job[5]]=hold[job[5]-1].copy()
            for h in hold: out(h)
            job=None
    else: out(f)
    i+=1
wr.stdin.close(); assert wr.wait()==0; print('frames',i)
