# Rebuilds five misspelled lines from their own letters. Each function gets a list of crops and returns fixed crops.
import cv2, numpy as np
K=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def paint(img,mask,r=4): return cv2.inpaint(img,mask.astype(np.uint8)*255,r,cv2.INPAINT_TELEA).astype(np.float32)
def shift(a,dx,dy=0): return cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC if (dx%1 or dy%1) else cv2.INTER_NEAREST)
def put(bg,a,c=250): a=np.clip(a,0,1)[...,None]; return bg*(1-a)+np.float32([c,c,c])*a
def alone(px):                             # keeps the letter and drops slivers of its neighbours
    n,lab,st,_=cv2.connectedComponentsWithStats((px>.2).astype(np.uint8),connectivity=8)
    if n<2: return px
    keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>=.25*st[1:,4].max()]).astype(np.uint8)
    return px*cv2.dilate(keep,np.ones((3,3),np.uint8))
u8=lambda x: np.clip(x+.5,0,255).astype(np.uint8)

def w1(F,first,last):                      # EMERATES -> EMIRATES
    lum=[f.min(2) for f in F]; fr=range(50,last); X=[]
    for f in fr:
        on=(lum[f][0:50]>150).sum(0)>0; s=np.where(np.diff(on.astype(int))==1)[0]+1; e=np.where(np.diff(on.astype(int))==-1)[0]+1
        # letters picked by nearest place: I of UNITED, M and E and R of EMERATES
        g=lambda x: np.interp(f,[44,60,75,88],x)
        pick=lambda arr,x: arr[np.argmin(abs(arr-g(x)))]
        X.append([pick(e,[139,127,115,103]),pick(s,[145,134,122,110]),pick(e,[152,140,129,117]),pick(s,[155,144,132,120]),pick(e,[430,423,416,410]),pick(s,[436,429,423,416]),pick(e,[456,450,443,436]),pick(s,[460,454,448,442])])
    P=[np.poly1d(np.polyfit(list(fr),c,2)) for c in np.array(X,float).T]
    out=list(F)
    for f in range(first,last):
        n0,i0,i1,t0,m1,e0,e1,r0=[p(f) for p in P]; img=F[f]; H=img.shape[0]; band=np.zeros(img.shape[:2],bool); band[0:62,30:775]=True
        base=cv2.medianBlur(img,5); L=img.min(2).astype(float); loc=cv2.blur(L.astype(np.float32),(161,61))
        rows=(slice(0,62),slice(30,775))
        a0=np.zeros_like(band); a0[rows]=L[rows]>np.minimum(loc[rows]*1.0+6,120) if f<46 else L[rows]>75
        mask=cv2.dilate((a0&band).astype(np.uint8),K(13))>0
        bg=paint(cv2.GaussianBlur(img,(0,0),.1),mask,6); bg=np.where(mask[...,None],cv2.GaussianBlur(bg,(0,0),3),bg)
        d=img.astype(np.float32)-bg; W=img.shape[1]; x=np.arange(W,dtype=np.float32)
        def win(a,b): return np.clip(np.minimum(x-a+.5,b-x+.5),0,1)[None,:,None]
        dl=12*(r0-e0)/25.0
        left=shift(d*win(-9,(m1+e0)/2),dl/2); right=shift(d*win((e1+r0)/2,W+9),-dl/2)
        I=d*win((n0+i0)/2+.5,(i1+t0)/2)
        amp=lambda a,b:max(np.percentile(d[5:45,max(int(a),0):int(b)+1].mean(2),97),0)
        k=min(1.05,amp(e0,e1)/max(amp(i0,i1),4))
        out[f]=u8(bg+left+right+shift(I*k,(e0+dl/2)-i0))
    return out

def w2(F,first,last):                      # LUMIAN -> LUMION
    med=np.median(np.array(F[40:68]),0).astype(np.uint8); m=med.min(2)
    t=np.zeros(m.shape,np.uint8); t[44:90,30:930]=(m[44:90,30:930]>120); mk=cv2.dilate(t,K(11))>0
    bg0=paint(med,mk); al=np.clip((m-bg0.min(2))/(250-bg0.min(2)),0,1)*mk
    on=np.zeros_like(al); on[:,296:348]=alone(al[:,296:348]); on=shift(on.astype(np.float32),544); nn=np.zeros_like(on); nn[:,889:926]=alone(al[:,889:926]); on=np.maximum(on,shift(nn,4))
    old=np.zeros_like(al); old[:,841:926]=t[:,841:926]; ref=np.zeros_like(al); ref[:,744:852]=al[:,744:852]
    out=list(F)
    for f in range(first,last):
        img=F[f]; best=(0,0,0); 
        if f>=40: dy,op,clip=0,1,99
        else:
            L=img.min(2).astype(np.float32); b=F[first-2].min(2).astype(np.float32); D=L-b; clip=99
            for y in range(0,46):
                T=shift(ref.astype(np.float32),0,y); T[clip:]=0; n=np.sqrt((T*T).sum())
                if n>1:
                    c=(T*D).sum()/n
                    if c>best[0]: best=(c,y,(T*D).sum()/(T*T*(250-b)).sum())
            dy,op=best[1],min(1,best[2])
            if best[0]<60: continue
        o=shift(old.astype(np.float32),0,dy)>.03; o[clip:]=False; mm=cv2.dilate(o.astype(np.uint8),K(11))>0; mm[100:]=False; mm[:,:841]=False
        n=shift(on,0,dy); n[clip:]=0
        out[f]=u8(put(paint(img,mm),n*op))
    return out

def w3(F,first,last):                      # DEVLOPMENT -> DEVELOPMENT, WEBFLOE -> WEBFLOW
    G=np.array([np.minimum(f[...,0],f[...,1]) for f in F[40:last-1]]); m=np.sort(G,0)[1].astype(np.float32)
    a=np.clip((m-16)/(224-16),0,1); a[:46]=0; a[84:]=0
    a[:,376:560]=np.clip((a[:,376:560]-.24)/.76,0,1)                       # the suit behind these letters is not black
    v=a[:,228:259].copy(); half=v[:,16:]; v[:,:15]=half[:,::-1][:,:15]                          # V from its clean right half
    c=lambda x0,x1:a[:,x0:x1]
    E=c(1156,1181); We=c(1057,1102)
    # glyphs: (pixels, where the left edge goes, moment it fades in)
    D1=25; D2=D1+17; g=5; items=[]
    def add(x0,x1,dx,src=None,time=None): items.append((c(x0,x1) if src is None else src,x0+dx,time if time is not None else (x0+x1)/2))
    # WEB D
    for x0,x1,s in ((62,112,(507,554)),(112,136,(553,578)),(136,163,(578,606)),(172,204,(1181,1212))): 
        px=c(*s); items.append((px,{62:64,112:111,136:136,172:173}[x0],(x0+x1)/2))
    items.append((E,204,215)); items.append((v,228,243)); items.append((E,259,250))
    for x0,x1 in ((259,279),(280,315),(315,342),(342,377),(377,403),(403,433),(433,461)): add(x0,x1,D1)
    add(478,492,D1-g)
    for x0,x1 in ((507,554),(554,578),(578,606),(606,631),(631,651),(652,687)): add(x0,x1,D1-2*g)
    items.append((We,686+D1-2*g,700))
    for x0,x1 in ((722,748),(748,778),(778,805),(805,830),(830,858),(858,886)): add(x0,x1,D2-2*g)
    add(903,917,D2-3*g)
    for x0,x1 in ((933,967),(967,977),(977,998),(998,1025),(1025,1058),(1058,1102),(1102,1126),(1126,1155),(1155,1180),(1180,1213)): add(x0,x1,D2-4*g)
    s=1145/(1145+D2-4*g); M=np.float32([[s,0,66*(1-s)],[0,s,80*(1-s)]]); lay=[]
    for px,x,t in items:
        L=np.zeros_like(a); px=alone(px); x=int(round(x)); L[:,x:x+px.shape[1]]=px; lay.append((cv2.warpAffine(L,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC),t))
    mask=np.zeros(a.shape,np.uint8); mask[47:83,63:1213]=a[47:83,63:1213]>.10
    # the first letters stand on a white stripe, so their own shape is used for the mask instead
    fix=np.zeros_like(a); 
    for px,x in ((c(507,554),64),(c(553,578),111),(c(578,606),136),(c(1181,1212),173),(E,204),(v,228)): fix[:,x:x+px.shape[1]]=np.maximum(fix[:,x:x+px.shape[1]],px)
    mask[:,60:259]=fix[:,60:259]>.10; mask=cv2.dilate(mask,K(7))>0
    # how far each letter has faded in, measured on the letters over the dark suit
    G2=[f.min(2).astype(np.float32) for f in F]; b0=np.min([G2[f] for f in range(16,22)],0)
    pts=[(507,554),(606,631),(722,748),(778,805),(830,858),(998,1025),(1025,1058),(1102,1126),(1180,1213)]
    pts=pts[1:]; op=np.array([[np.clip(((G2[f]-8)*a)[:,p:q].sum()/((G2[60]-8)*a)[:,p:q].sum(),0,1) for p,q in pts] for f in range(first,last)])
    half=[]; 
    for j in range(len(pts)):
        k=np.argmax(op[:,j]>=.5); y0,y1=op[k-1,j],op[k,j]; half.append(first+k-1+(.5-y0)/max(y1-y0,1e-3))
    tx=[88,210,430,530]+[(p+q)/2 for p,q in pts]; tf=[23.2,23.9,25.4,27.0]+half; when=lambda x: np.interp(x,tx,tf)
    # shape of the fade, averaged over the letters
    sh=np.arange(-8,14); cur=np.mean([np.interp(sh+half[j],np.arange(first,last),op[:,j],left=0) for j in range(len(pts))],0); cur=np.maximum.accumulate(np.where(cur<.03,0,cur)); cur/=cur[-1]
    out=list(F)
    for f in range(first,last):
        n=np.zeros_like(a)
        for L,t in lay: n=np.maximum(n,L*np.interp(f-when(t),sh,cur,left=0,right=1))
        if n.max()<.02: continue
        xs=np.arange(a.shape[1]); seen=np.interp(f-when(xs),sh,cur,left=0,right=1)>.005
        out[f]=u8(put(paint(F[f],mask&seen[None]),n,254))
    return out

def w4(F,first,last):                      # ESO -> SEO
    m=np.median(np.array(F[96:108]),0).astype(np.uint8); t=np.zeros(m.shape[:2],np.uint8); t[62:124,76:171]=m[62:124,76:171].min(2)>125
    ys=np.where(t.any(1))[0]; mk=cv2.dilate(t,K(11))>0; bg=paint(m,mk,6); T=(m-bg).mean(2)*mk; al=(np.clip((m-bg).mean(2)/np.maximum(248-bg.mean(2),1),0,1)*mk).astype(np.float32)
    E,S,O=[np.zeros_like(al) for _ in range(3)]; E[:,74:104]=al[:,74:104]; S[:,104:131]=al[:,104:131]; O[:,131:172]=al[:,131:172]
    E,S,O=alone(E),alone(S),alone(O); new=np.maximum(np.maximum(shift(S,-25),shift(E,26)),O); own=np.maximum(np.maximum(E,S),O)
    y0,y1=ys[0]-4,ys[-1]+5; tp=T[y0:y1,74:172].astype(np.float32); out=list(F); last_dx=0; pos={}
    for f in range(last-1,first-1,-1):
        L=F[f].min(2).astype(np.float32)[y0:y1]; hp=L-cv2.blur(L,(41,41)); th=tp-cv2.blur(tp,(41,41))
        c=cv2.matchTemplate(hp[:,max(0,74+last_dx-4):172+last_dx+8],th,cv2.TM_CCOEFF_NORMED)[0]; k=int(np.argmax(c))
        if c[k]<.45: pos[f]=None if f<first+4 else last_dx; continue
        last_dx=max(0,74+last_dx-4)+k-74; pos[f]=last_dx
    w4.info=pos
    for f in range(first,last):
        dx=pos[f]
        if dx is None: continue
        img=F[f]; M=shift(mk.astype(np.uint8),dx)>0; b=paint(img,M,6); q=shift(own,dx); d=(img.astype(np.float32)-b).mean(2); hi=min(254,max(248,np.percentile(img[q>.95].mean(1),90)))
        op=np.clip((q*d).sum()/(q*q*(hi-b.mean(2))).sum(),0,1); out[f]=u8(put(b,shift(new,dx)*op,hi))
    return out
