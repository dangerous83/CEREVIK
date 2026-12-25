import numpy as np, sys
N=65; a=np.linspace(0,1,N)
B,G,R=np.meshgrid(a,a,a,indexing='ij')   # red changes fastest
Y=.2126*R+.7152*G+.0722*B
Cb=(B-Y)/1.8556; Cr=(R-Y)/1.5748
r=np.clip(2*Cr,0,None)                    # how much pure red is in the colour
res=Cb+.1146*r                            # what is left over: 0 red, below 0 orange, above 0 purple
ratio=np.abs(res)/np.maximum(r,.05)
def smooth(x,lo,hi): t=np.clip((x-lo)/(hi-lo),0,1); return t*t*(3-2*t)
w=1-np.where(res<0,smooth(ratio,.16,.30),smooth(ratio,.20,.38))
re=np.minimum(r,Y/.2126)                  # no more red than the brightness allows, so edges stay clean
T=np.array([0x4F,0xDB,0xB9])/255*.80
base=np.clip(Y-.2126*re,0,1)
lb=[]
for c,t in zip((R,G,B),T):
    # natural leftovers (blue/yellow) are kept as they are only where the colour is not red
    lb.append(np.clip(c*(1-w)+w*(base+re*t),0,1))
with open(sys.argv[1],'w') as f:
    f.write(f'LUT_3D_SIZE {N}\n')
    np.savetxt(f,np.stack([x.ravel() for x in lb],1),fmt='%.5f')
