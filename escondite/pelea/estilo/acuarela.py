# Prueba de acuarela: los dos personajes pintados + golpe que salpica. Uso: acua.py rainn.png jd.png salida.png
import cv2,numpy as np,sys
rng=np.random.default_rng(7)
W,H=1920,1080
def noise(h,w,s,o=4,seed=0):
    r=np.random.default_rng(seed);n=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(o):
        c=max(s/2**k,1);g=r.random((int(h/c)+3,int(w/c)+3)).astype(np.float32)
        n+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return n/t
G=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
paper=1-.028*(noise(H,W,3,2,1)-.5)*2-.022*(noise(H,W,300,3,2)-.5)*2
paper=np.stack([paper*.955,paper*.98,paper*.99],2).astype(np.float32)   # BGR calido
grain=noise(H,W,4,2,3)
def cut(f,rojo):
    a=cv2.imread(f).astype(np.float32);b=a/255
    B,Gc,R=b[...,0],b[...,1],b[...,2]
    if rojo: bg=(R>.70)&(Gc<.135)&(B<.045)
    else: bg=(R<.10)&(Gc<.13)&(B>.42)
    bg=bg.astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(bg)
    m=np.isin(l,[i for i in range(1,n) if s[i,4]>(260 if rojo else 120)])
    fg=1-m.astype(np.float32)
    fg=cv2.morphologyEx(cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((5,5))),cv2.MORPH_OPEN,np.ones((3,3)))
    # sombra del piso fuera
    n,l,s,_=cv2.connectedComponentsWithStats((fg>.5).astype(np.uint8))
    fg=np.isin(l,[i for i in range(1,n) if s[i,4]>120]).astype(np.float32)
    
    # sombra del piso: colores del fondo oscurecidos, abajo
    h=fg.shape[0];y=np.mgrid[:h,:fg.shape[1]][0]
    s_=((R>2.6*Gc+.02)&(B<.12*R+.03)&(R>.05) if rojo else (B>2.2*R+.03)&(B>2.6*Gc)&(Gc<.12))&(y>.84*h)
    if not rojo:
        z=np.zeros(fg.shape,np.uint8);cv2.fillPoly(z,[np.array(p,np.int32) for p in([(214,985),(300,985),(300,1005),(214,1005)],[(430,1000),(538,1022),(552,1050),(575,1058),(638,1056),(640,1075),(430,1075)])],1);s_=s_&(z>0)
    s_=cv2.morphologyEx(s_.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));s_=G(s_.astype(np.float32),1)
    return b,np.clip(fg-s_,0,1)
def paint(b,fg,elem,seed):
    """b BGR 0-1 -> capa de pigmento (transmitancia) con borde de acuarela"""
    h,w=fg.shape
    # color de base: sin el tinte del fondo, mas claro (acuarela = papel que se ve)
    c=(b*255).astype(np.uint8)
    for _ in range(3): c=cv2.bilateralFilter(c,7,26,7)
    q=c.astype(np.float32)/255
    L=q.max(2,keepdims=True)
    # aguadas: pocos escalones de valor, borde suave
    lum=(q@np.array([.114,.587,.299],np.float32))+.10*(noise(h,w,60,4,seed)-.5)
    st=np.zeros_like(lum);N=5
    for k in range(1,N): st+=ss(lum,k/N-.03,k/N+.03)/N
    q=q*((st+.12)/(lum+.05))[...,None].clip(.6,1.6)
    q=np.clip(q,0,1)**.62
    q=1-(1-q)*.93
    # pigmento que se acumula en los bordes internos y externos
    e=np.zeros((h,w),np.float32)
    for k in range(3):
        g=G(q[...,k],1.2);gx=cv2.Sobel(g,5,1,0);gy=cv2.Sobel(g,5,0,1);e=np.maximum(e,np.hypot(gx,gy))
    e=G(np.clip(e*.55,0,1),.8)
    a=G(fg,1.3);inn=np.clip(a-G(fg,7),0,1)
    l0=G(b@np.array([.114,.587,.299],np.float32),.7);dt=np.clip((G(l0,5)-l0)*(a>.97)*4.5,0,1.3)
    den=1+dt+1.1*e+1.5*inn+.9*(noise(h,w,90,5,seed+1)-.5)+.35*(noise(h,w,3,2,seed+2)-.5)
    T=np.clip(q,.02,1)**den[...,None]
    # flores de agua: zonas lavadas
    fl=ss(noise(h,w,130,4,seed+3),.62,.76)[...,None]*.20
    T=T+(1-T)*fl
    return 1-(1-T)*a[...,None]
def warp(im,amp,sc,seed):
    h,w=im.shape[:2];yy,xx=np.mgrid[:h,:w].astype(np.float32)
    return cv2.remap(im,xx+amp*(noise(h,w,sc,3,seed)-.5)*2,yy+amp*(noise(h,w,sc,3,seed+9)-.5)*2,cv2.INTER_LINEAR,borderValue=(1,1,1))
def wash(m,col,seed,k=1.0):
    """mancha de acuarela: m campo 0..1 -> transmitancia"""
    a=ss(m,.47,.53);ed=np.clip(a-G(a,9),0,1);ed2=np.clip(a-G(a,2.5),0,1)
    d=a*(.42+.95*(noise(H,W,170,5,seed)-.35)+.25*(grain-.5))+ed*1.0+ed2*.7
    d=np.clip(d,0,1.9)*k
    return np.clip(np.array(col[::-1],np.float32)/255,.02,1)**d[...,None]
def splash(cx,cy,r,seed,a0=0,a1=360,sp=26,drops=90):
    rr=np.random.default_rng(seed);m=np.zeros((H,W),np.float32)
    pts=[]
    cv2.circle(m,(int(cx),int(cy)),int(r*.46),1,-1)
    for _ in range(sp):
        t=np.radians(rr.uniform(a0,a1));L=r*rr.uniform(.55,1.35);w=r*rr.uniform(.05,.14)
        n=26
        for i in range(n):
            u=i/(n-1);x=cx+np.cos(t+.12*np.sin(u*3))*L*u;y=cy+np.sin(t)*L*u*.85
            cv2.circle(m,(int(x),int(y)),max(1,int(w*(1-u)**.8+ (w*.55 if i==n-1 else 0))),1,-1)
    for _ in range(drops):
        t=np.radians(rr.uniform(a0,a1));L=r*rr.uniform(.9,2.1);s=max(1.5,r*.05*rr.random()**2.2+1.5)
        cv2.ellipse(m,(int(cx+np.cos(t)*L),int(cy+np.sin(t)*L*.8)),(int(s*rr.uniform(1,1.9))+1,int(s)+1),np.degrees(t),0,360,1,-1)
    m=G(m,2.2)+.34*(noise(H,W,34,4,seed+5)-.5)*(G(m,14)>.02)
    return G(m,1.0)
def place(T,s,x,y,flip):
    if flip:T=T[:,::-1]
    T=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);h,w=T.shape[:2];o=np.ones((H,W,3),np.float32)
    X0,Y0=max(x,0),max(y,0);X1,Y1=min(x+w,W),min(y+h,H);o[Y0:Y1,X0:X1]=T[Y0-y:Y1-y,X0-x:X1-x];return o
br,fr=cut(sys.argv[1],0);bj,fj=cut(sys.argv[2],1)
cv2.imwrite('c1.png',np.hstack([fr,fj])*255)
Tr=warp(paint(br,fr,0,20),2.6,26,50);Tj=warp(paint(bj,fj,1,30),2.6,26,60)
S=.92
R_=place(Tr,S,70,40,False);J_=place(Tj,S,1030,40,True)
o=paper.copy()
AZ=(24,120,226);CY=(60,190,240);RO=(232,60,24);NA=(255,150,30);VI=(110,60,150)
cx,cy=965,470
# fondo: aguadas muy claras de cada lado
f1=G(np.pad(np.zeros((1,1)),0).astype(np.float32).repeat(1,0),1) if 0 else None
yy,xx=np.mgrid[:H,:W].astype(np.float32)
o*=wash(1.05-np.hypot((xx-420)/560,(yy-560)/430)+.9*(noise(H,W,240,5,70)-.5),(150,200,245),71,.33)
o*=wash(1.05-np.hypot((xx-1490)/560,(yy-560)/430)+.9*(noise(H,W,240,5,72)-.5),(255,180,140),73,.33)
# piso: un solo brochazo
o*=wash(1.0-np.abs(yy-985-14*np.sin(xx/300))/34*.5-ss(np.abs(xx-960),820,930)+.5*(noise(H,W,60,5,74)-.5),(90,92,110),75,.55)
w=ss((xx-(cx+8))/46+5.5*(noise(H,W,80,5,90)-.5)+.9*np.sin(yy/23),-.35,.35)
mk=lambda a,k: G((a*k).astype(np.float32),1.2)
sp=wash(mk(np.maximum(splash(cx+40,cy,230,81,-75,75,26,80),splash(cx+30,cy-10,190,83,-80,80,14,40)),w),AZ,82,.95)*wash(mk(splash(cx+85,cy-20,120,93,-60,60,10,30),w),CY,84,.7)
sj=wash(mk(np.maximum(splash(cx-20,cy,215,85,112,248,24,60),splash(cx-10,cy+10,180,87,100,260,14,40)),1-w),RO,86,.85)*wash(mk(splash(cx-70,cy,110,95,130,230,10,30),1-w),NA,88,.7)
lp,lj=-np.log(sp),-np.log(sj)
D=lp+lj
halo=G(D.astype(np.float32),26)*.55*(.4+1.2*noise(H,W,120,4,91))[...,None]
o*=np.exp(-(D+halo))
cov=lambda T:1-T.min(2)
for T in(R_,J_):
    k=ss(cov(T),.03,.2)[...,None]*.82;o=o*(1-k)+paper*k   # el papel queda reservado bajo la figura
    o*=T
o=np.clip(o,0,1)*(1-.05*(grain[...,None]-.5))
cv2.imwrite(sys.argv[3],(o*255).clip(0,255).astype(np.uint8))
