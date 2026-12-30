import cv2,numpy as np
from scipy.interpolate import PchipInterpolator as P
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve
a=cv2.imread('h1.png').astype(float);b=cv2.imread('i1.png').astype(float)
H,W=a.shape[:2];o=a.copy()
def poly(pts):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(pts,np.int32)],1);return m>0
def fill(img,m,ok):  # relleno suave: solo toma color de pixeles 'ok'
    ys,xs=np.nonzero(m);idx=-np.ones((H,W),int);idx[ys,xs]=np.arange(len(ys))
    A=lil_matrix((len(ys),)*2);B=np.zeros((len(ys),3))
    for k,(y,x) in enumerate(zip(ys,xs)):
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            v,u=y+dy,x+dx
            if m[v,u]: A[k,k]+=1;A[k,idx[v,u]]-=1
            elif ok[v,u]: A[k,k]+=1;B[k]+=img[v,u]
    A=A.tocsr();r=np.stack([spsolve(A,B[:,c]) for c in range(3)],1)
    img[ys,xs]=r
    return img
# --- collar
ch=poly([(347,236),(336,240),(327,248),(320,258),(318,270),(319,281),(322,292),(331,302),(343,308),(357,307),(367,298),(377,288),(385,275),(394,263),(404,254),(409,243),(418,238),(421,232),(416,226),(410,220),(400,220),(395,221),(393,232),(388,243),(378,250),(370,259),(357,266),(350,275),(340,275),(336,268),(340,254),(347,246)])
yy,xx=np.mgrid[:H,:W]
L=P([228,236,245,254,262,268,273,277],[347,346.5,344.5,340.5,334,327,319,311]) # borde izq. (x segun y)
R=P([392,395,399,405,412,420,428],[216,224,230,234,236.8,238.5,240])
sk=np.ones((H,W),bool)
z=(xx<360)&(yy<278)&(yy>=228);sk[z]=(xx>L(np.clip(yy,228,277)))[z]
z=(xx>=392)&(xx<428)&(yy<245);sk[z]=(yy>R(np.clip(xx,392,428)))[z]
bg=(o[...,1]<60)&(o[...,2]>190)&~sk
o=fill(o,ch&~sk,~sk&~ch);o=fill(o,ch&sk,sk&~ch)
# borde iluminado del hombro/cuello
for f,rng in((L,'y'),(R,'x')):
    d=(xx-L(np.clip(yy,228,277))) if rng=='y' else (yy-R(np.clip(xx,392,428)))
    w=np.exp(-((d-1.5)/1.6)**2)*(ch|cv2.dilate(ch.astype(np.uint8),np.ones((3,3))).astype(bool))*sk
    w*= ((yy<277)&(xx<360)) if rng=='y' else ((xx>392)&(xx<428)&(yy<250))
    col=np.array([110,70,235.]) if rng=='y' else np.array([60,75,240.])
    o+= (w*.55)[...,None]*(col-o)
m=cv2.GaussianBlur(ch.astype(float),(0,0),1.0);s=cv2.GaussianBlur(o,(0,0),.8);o=o*(1-m[...,None]*.7)+s*m[...,None]*.7
# clavicula suave
def stroke(pts,wd,k):
    global o
    t=np.zeros((H,W));cv2.polylines(t,[np.array(pts,np.int32)],False,1,1,cv2.LINE_AA);t=cv2.GaussianBlur(t,(0,0),wd);t/=t.max();o=o*(1-k*t[...,None])
stroke([(361,276),(372,269),(386,260),(400,252),(412,245)],3,.13)
stroke([(349,279),(340,278),(330,277),(322,277)],2.6,.10)
# --- arete: lobulo
e=np.zeros((H,W),np.uint8);cv2.ellipse(e,(353,170),(8,8),0,0,360,1,-1);e=e>0
lobe=np.zeros((H,W),np.uint8);cv2.ellipse(lobe,(351,163),(6,9),0,0,360,1,-1);lobe=lobe>0
neck=~lobe
src=o.copy();src2=o.copy()
A=src.copy();A[e&~lobe]=np.array([24,20,120.]);n=e&~lobe
A=fill(A,n,neck&~e&(yy>166));c=np.array([48,48,205.])
A=fill(A,e&lobe,lobe&~e)
q=cv2.GaussianBlur(e.astype(float),(0,0),1)[...,None];o=A*(1-q)+cv2.GaussianBlur(A,(0,0),.9)*q
# --- cadera y zapatos desde la version nueva
def paste(m,s=3):
    global o
    w=cv2.GaussianBlur(m.astype(float),(0,0),s)[...,None];o=o*(1-w)+b*w
chain=(a.min(2)>105)&poly([(405,465),(440,465),(535,545),(535,590),(480,590),(410,500)])
paste(poly([(412,462),(432,462),(470,505),(492,530),(545,545),(585,640),(560,640),(500,606),(465,590),(430,545),(412,505)]),4)
paste(poly([(10,905),(90,882),(225,882),(240,920),(300,1000),(230,1050),(10,1050)]),3)
paste(poly([(600,935),(735,900),(815,990),(840,1119),(560,1119),(560,1010)]),3)
o=np.clip(o,0,255).astype(np.uint8);cv2.imwrite('j1.png',o)
cv2.imwrite('j_z.png',cv2.resize(o[60:620,260:580],None,fx=3,fy=3,interpolation=3)[:,:])
cv2.imwrite('j_p.png',cv2.resize(o[830:1115,10:850],None,fx=1.6,fy=1.6))
