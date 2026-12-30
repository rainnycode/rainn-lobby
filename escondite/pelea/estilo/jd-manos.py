# Le pone a JD las manos bien hechas de rainn, en rojo. Uso: manos.py jd.png rainn.png salida.png
import cv2,numpy as np,sys
J=cv2.imread(sys.argv[1]).astype(np.float32);R=cv2.imread(sys.argv[2]).astype(np.float32);H,W=J.shape[:2]
def sat(a): return a.max(2)-a.min(2)
def hand(J):
    # mano derecha de la imagen (la izquierda se hace en espejo)
    yy,xx=np.mgrid[:H,:W].astype(np.float32)
    A=np.array([796.,441.]);a1=np.deg2rad(AJ);d=np.array([np.cos(a1),np.sin(a1)])
    box=(xx>765)&(xx<925)&(yy>395)&(yy<600)
    old=(sat(J)>45)&box&(((xx-A[0])*d[0]+(yy-A[1])*d[1])>-16)
    olds=cv2.dilate(old.astype(np.uint8),np.ones((7,7)))>0
    # fondo limpio
    ring=box&~(cv2.dilate(old.astype(np.uint8),np.ones((15,15)))>0)&(((xx-A[0])*d[0]+(yy-A[1])*d[1])>30)
    bgc=J[ring].mean(0);rng=np.random.default_rng(1)
    out=J.copy();far=((xx-A[0])*d[0]+(yy-A[1])*d[1])>9
    clean=(olds&far)|old;m=cv2.GaussianBlur(clean.astype(np.float32),(0,0),.7)[...,None]
    out=out*(1-m)+(bgc+rng.normal(0,1.2,(H,W,1)))*m
    # mano nueva
    B=np.array([812.,433.]);s=SC;th=np.deg2rad(ROT);c,q=np.cos(th)*s,np.sin(th)*s
    P=A+d*OFF;M=np.array([[c,-q,P[0]-c*B[0]+q*B[1]],[q,c,P[1]-q*B[0]-c*B[1]]],np.float32)
    dr=np.abs(R-np.median(R[400:560,900:1000].reshape(-1,3),0)).max(2);w0=((dr>14)|(sat(R)>18))&(xx>775)&(yy>395)&(xx<925)&(yy<560)
    n_,l_,s_,_=cv2.connectedComponentsWithStats(w0.astype(np.uint8));w0=l_==1+np.argmax(s_[1:,4]);w0=cv2.morphologyEx(w0.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)));rs=np.clip(cv2.GaussianBlur(cv2.erode(w0,np.ones((2,2))).astype(np.float32),(0,0),.8)*1.6-.3,0,1);q_=np.clip((sat(R)-22)/22,0,1)*(xx>775)*(yy>395);f_=np.clip((yy-448)/6,0,1);rs=np.maximum(q_,rs*(1-f_))
    # color: misma distribucion de luz que la piel roja de JD
    hot=old&(sat(J)>120);lj=J[hot]@np.array([.114,.587,.299],np.float32);o=np.argsort(lj);cj=J[hot][o]
    er=(rs>.99)&(xx>800)&(yy>425);lr=R@np.array([.114,.587,.299],np.float32);sr=np.sort(lr[er])
    pc=np.clip(np.searchsorted(sr,lr)/len(sr),.01,.985);k=(pc*(len(cj)-1)).astype(int)
    n=61;sm=np.stack([np.convolve(np.pad(cj[:,i],(n//2,n//2),'edge'),np.ones(n)/n,'valid') for i in range(3)],1)
    red=sm[k].astype(np.float32)
    h=cv2.warpAffine(red,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=cv2.warpAffine(rs.astype(np.float32),M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)
    t=(xx-A[0])*d[0]+(yy-A[1])*d[1];u=-(xx-A[0])*d[1]+(yy-A[1])*d[0]
    allow=np.maximum(cv2.GaussianBlur(old.astype(np.float32),(0,0),.6),np.clip(t-(2-u*u*.012),0,1))
    wd=17.5+np.clip(t-1,0,99)*.80+np.clip(t-1,0,99)**2*.03;a=a*np.clip(wd-np.abs(u)+.5,0,1)
    a=(a*allow)[...,None]
    sh=(1-.28*np.exp(-np.clip(t+4,0,99)/7))[...,None]
    return out*(1-a)+h*sh*a
AJ=47;SC=1.10;ROT=-10;OFF=-3
J=hand(J);J=hand(J[:,::-1].copy())[:,::-1]
cv2.imwrite(sys.argv[3],J.clip(0,255).astype(np.uint8))
