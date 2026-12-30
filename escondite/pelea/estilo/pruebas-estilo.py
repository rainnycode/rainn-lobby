import numpy as np,cv2,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1920,1080; GY=905
def font(z,w=900):
    f=ImageFont.truetype('exo.ttf',z);f.set_variation_by_axes([w]);return f
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def load(n,h,x,flip=0):
    i=Image.open(n+'_f.png');i=i.crop(i.getbbox());i=i.resize((int(i.width*h/i.height),h),3)
    if flip:i=i.transpose(0)
    c=Image.new('RGBA',(W,H));c.paste(i,(x,GY+18-h));a=np.asarray(c).astype(np.float32)/255;return a[...,:3],a[...,3]
R,Ra=load('rainn',705,290);J,Ja=load('jd',750,960)
lum=lambda c:c@np.array([.3,.59,.11],np.float32)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(4)
def noise(s,seed=0):
    r=np.random.default_rng(seed);n=sum(cv2.resize(r.random((int(H/(s/2**i))+3,int(W/(s/2**i))+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)/2**i for i in range(4));return (n-n.mean())/n.std()
def over(b,c,a):return b*(1-a[...,None])+np.array(c,np.float32)*a[...,None]
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def edges(c,a,t=.05):
    g=bl(lum(c),1.2);g2=bl(lum(c),3.6);d=(g2-g);inner=sst(t*.55,t,d)
    return np.clip(inner,0,1)*a
def outline(a,r):return np.clip(cv2.dilate(a,cv2.getStructuringElement(2,(r*2+1,r*2+1)))-a,0,1)
def halft(v,p=9,ang=.5): # v 0..1 = cantidad de tinta
    u=(xx*np.cos(ang)+yy*np.sin(ang))/p*np.pi;w=(-xx*np.sin(ang)+yy*np.cos(ang))/p*np.pi
    t=(np.cos(u)*np.cos(w)+1)/2;return sst(-.09,.09,v-t)
def text(b,s,x,y,z,c,anchor='ls',stroke=0,sc=None,w=900):
    i=Image.new('L',(W,H));ImageDraw.Draw(i).text((x,y),s,255,font(z,w),anchor=anchor);a=np.asarray(i)/255.
    if stroke:b=over(b,sc,np.clip(cv2.dilate(a.astype(np.float32),cv2.getStructuringElement(2,(stroke*2+1,)*2)),0,1))
    return over(b,c,a.astype(np.float32))
def splat(cx,cy,r,seed,dirx=1,n=60,drip=1):
    rd=random.Random(seed);i=Image.new('L',(W,H));d=ImageDraw.Draw(i)
    for k in range(26):
        a=rd.uniform(0,6.28);q=r*rd.uniform(0,.6);s=r*rd.uniform(.25,.55);d.ellipse([cx+np.cos(a)*q-s,cy+np.sin(a)*q*.8-s,cx+np.cos(a)*q+s,cy+np.sin(a)*q*.8+s],fill=255)
    for k in range(n):
        a=rd.gauss(0,.75)*1. if dirx>0 else 3.14+rd.gauss(0,.75);L=r*(1+abs(rd.gauss(0,1.1)));s=max(2,r*.16*rd.random()**2*2.2)
        x,y=cx+np.cos(a)*L,cy+np.sin(a)*L*.8;d.ellipse([x-s*1.4,y-s,x+s*1.4,y+s],fill=255)
        if rd.random()<.3:d.line([cx+np.cos(a)*r*.6,cy+np.sin(a)*r*.5,x,y],fill=255,width=max(2,int(s*.8)))
    if drip:
        for k in range(9):
            x=cx+rd.uniform(-.75,.75)*r;w=rd.uniform(3,8);y=cy+r*.3;L=r*rd.uniform(.6,1.9);d.rounded_rectangle([x-w,y,x+w,y+L],w,fill=255);d.ellipse([x-w*1.5,y+L-w*3,x+w*1.5,y+L+w],fill=255)
    a=np.asarray(i).astype(np.float32)/255;return sst(.42,.58,bl(a,5)+.05*noise(14,seed))
def save(b,n):
    b=np.clip(b,0,1);Image.fromarray((b*255).astype(np.uint8)).save(n)
def mira(b,x,y,r,c,w=7):
    i=Image.new('L',(W*2,H*2));d=ImageDraw.Draw(i);X,Y=x*2,y*2
    for q in(1,.5):d.ellipse([X-r*2*q,Y-r*2*q,X+r*2*q,Y+r*2*q],outline=255,width=w*2)
    for u,v in((1,0),(-1,0),(0,1),(0,-1)):d.line([X+u*r*.6,Y+v*r*.6,X+u*r*2.7,Y+v*r*2.7],fill=255,width=w*2)
    return over(b,c,np.asarray(i.resize((W,H),1)).astype(np.float32)/255)
def slash(cx,cy,r,seed,ang,k=2.6,drip=0):
    m=splat(cx,cy,r,seed,1,90,0);M=cv2.getRotationMatrix2D((0,0),0,1);t=np.deg2rad(ang);c,q=np.cos(t),np.sin(t)
    Rm=np.array([[c,-q],[q,c]])@np.diag([k,.62]);T=np.array([cx,cy])-Rm@np.array([cx,cy]);m=cv2.warpAffine(m,np.float32(np.c_[Rm,T]),(W,H),flags=cv2.INTER_CUBIC)
    u=(-(xx-cx)*q+(yy-cy)*c);dry=np.random.default_rng(seed).random(4000).astype(np.float32).ravel()
    lane=dry[(np.clip(u/5+2000,0,3999)).astype(int)];far=sst(.7,2.2,np.abs((xx-cx)*c+(yy-cy)*q)/r)
    return m*(1-sst(.45,.6,lane*far+.06*noise(6,seed)*far))
def pct(b,a,c,d,cp,dp,**k):
    b=text(b,a,90,205,170,c,**k);w=font(170).getlength(a);b=text(b,'%',90+w+14,205,78,cp,**k)
    b=text(b,'%',1830,205,78,dp,'rs',**k);w=font(78).getlength('%');return text(b,'128',1830-w-14,205,170,d,'rs',**k)
INK=hx('#0b0b12');AZ=hx('#0a55ff');RO=hx('#ff1f30');PA=hx('#f4f1ea')

# A ─ TINTA MOJADA: negro + un color por personaje; el daño corre la tinta
def A():
    n=noise(5,9);b=np.ones((H,W,3),np.float32)*PA+n[...,None]*.008
    s1=np.maximum(slash(470,560,150,11,-24),slash(700,800,70,12,-24,3));s2=np.maximum(slash(1400,470,175,23,-24),slash(1130,760,80,24,-24,3))
    b=over(b,AZ,s1*(.93+.05*n.clip(-1,1)));b=over(b,RO,s2*(.93+.05*n.clip(-1,1)))
    # piso: una sola pincelada
    fl=sst(0,2,yy-GY-2-2*noise(50,2));b=over(b,INK,fl)
    for c,a,col,dm in((R,Ra,AZ,.35),(J,Ja,RO,1.)):
        l=lum(c);l=bl(l,1.6);
        b=over(b,PA,np.clip(cv2.dilate(a,cv2.getStructuringElement(2,(17,17))),0,1))
        b=over(b,PA,a)
        ca=np.roll(a,(5,7),(0,1)) # registro corrido
        skin=np.roll(sst(.10,.2,bl(c[...,0]-c[...,2],2)),(5,7),(0,1))
        tone=np.clip(1.02-np.roll(l,(5,7),(0,1))*1.25,0,1)
        b=over(b,col,ca*np.clip(halft(tone*.95,10),0,1)*(1-skin)); b=over(b,col,ca*skin*(1-halft(np.roll(l,(5,7),(0,1))*1.5-.62,10)))
        blk=sst(.30,.24,l+.02*n) if 0 else 1-sst(.20,.27,l+.012*n);b=over(b,INK,blk*a)
        e=edges(c,a,.035);b=over(b,INK,e)
        ol=np.clip(cv2.dilate(a,cv2.getStructuringElement(2,(9,9)))-cv2.erode(a,np.ones((3,3))),0,1);b=over(b,INK,ol)
        # chorreo según el daño
        rd=random.Random(7);i=Image.new('L',(W,H));d=ImageDraw.Draw(i);cols=np.where(a.max(0)>.5)[0]
        for k in range(int(26*dm)):
            x=rd.choice(list(cols));ys=np.where(a[:,x]>.5)[0];y=ys[rd.randrange(len(ys)//2,len(ys))];L=rd.uniform(40,190)*dm;w=rd.uniform(2.5,6);d.rounded_rectangle([x-w,y,x+w,y+L],w,fill=255);d.ellipse([x-w*1.6,y+L-w*3,x+w*1.6,y+L+w],fill=255)
        b=over(b,INK,np.asarray(i).astype(np.float32)/255)
    # lluvia en negativo
    i=Image.new('L',(W,H));d=ImageDraw.Draw(i);rd=random.Random(5)
    for k in range(120):
        x,y=rd.uniform(0,W+100),rd.uniform(-50,H);L=rd.uniform(40,150);d.line([x,y,x-L*.13,y+L],fill=int(rd.uniform(150,255)),width=rd.choice([1,2,2,3]))
    b=over(b,PA,np.asarray(i).astype(np.float32)/255*.9)
    b=pct(b,'34',AZ,RO,INK,INK,stroke=9,sc=PA)
    return b
# B ─ LIENZO BLANCO: figura 3D de cerámica mate; la pelea pinta el escenario
def B():
    b=np.ones((H,W,3),np.float32)*hx('#eef0f3');b*=(1.03-.12*sst(300,1080,yy)*1-.10*sst(500,1300,np.hypot(xx-960,yy-420)))[...,None]
    wall=GY-150
    fl=sst(0,3,yy-wall);b=over(b,hx('#e2e5ea'),fl*.9)
    P=[(420,330,150,31,1,AZ),(980,250,120,37,1,AZ),(1500,360,185,41,-1,RO),(880,560,170,43,-1,RO),(200,640,90,47,1,RO),(1740,620,110,53,1,AZ),(1180,640,120,59,1,hx('#ffd400'))]
    for x,y,r,s,dx,c in P:
        m=splat(x,y,r,s,dx)*(1-fl);n=noise(4,s);b=over(b,c,m*.97);b+=(sst(.4,.9,bl(m,3))*0)[...,None]
    # charcos en el piso
    for x,w,c in((560,300,AZ),(1330,360,RO),(960,170,hx('#ffd400'))):
        q=np.hypot((xx-x)/w,(yy-(GY+20))/(w*.17))+.09*noise(90,int(x));b=over(b,c,1-sst(.97,1,q));b=over(b,[1,1,1],(1-sst(.0,.35,np.abs(np.hypot((xx-x+w*.1)/(w*.8),(yy-(GY+17))/(w*.12))-.95)*9))*(xx<x)*.55*(1-sst(.93,.96,q)))
    for c,a,col in((R,Ra,AZ),(J,Ja,RO)):
        sh=np.roll(bl(np.roll(a,30,1),26),14,0)*fl;foot=1-sst(0,1,np.hypot((xx-(a*xx).sum()/a.sum())/330,(yy-GY-4)/34));b=over(b,hx('#1a1c2a'),np.clip(foot*.5,0,1))
        l=lum(c);sm=bl(l,2);rel=(l-bl(l,45)/np.maximum(bl(a,45),.05))*a
        g=np.clip(.80+rel*1.25+(bl(l,2)-.45)*.16,0,1.05);base=np.stack([g*1.0,g*.995,g*1.0],-1)
        # pintura solo donde "pegó": brazos/pies
        n=noise(120,3 if col is AZ else 6);pm=sst(.35,.5,n+.25*noise(18,8))
        rim=np.clip(a-bl(a,14),0,1)
        k=(1-l[...,None]*.0)*0+base; tint=np.clip(col*(.55+.62*g[...,None])+np.clip(g-.93,0,1)[...,None]*2,0,1)
        k=k*(1-pm[...,None])+tint*pm[...,None]
        dark=1-sst(.12,.3,sm);k=k*(1-dark[...,None]*.88)+np.array([.05,.05,.08])*dark[...,None]*.88
        k=k+rim[...,None]*.35;b=b*(1-a[...,None])+k*a[...,None]
    b=pct(b,'34',INK,INK,AZ,RO,stroke=9,sc=[1,1,1])
    return b
# C ─ MIRA TÉRMICA: el % es calor
def ramp(v,st):
    v=np.clip(v,0,1);p=[s[0] for s in st];return np.stack([np.interp(v,p,[hx(s[1])[i] for s in st]) for i in range(3)],-1).astype(np.float32)
def C():
    cold=[(0,'#05061a'),(.3,'#12208f'),(.55,'#0a7bff'),(.8,'#5cf0ff'),(1,'#f2ffff')];hot=[(0,'#1a0420'),(.25,'#8c0a5a'),(.48,'#ff1f30'),(.7,'#ff8a00'),(.88,'#ffe94a'),(1,'#ffffff')]
    b=ramp(.10+.07*sst(1000,0,np.hypot(xx-960,yy-600))+.012*noise(40,3),cold)
    f=sst(0,3,yy-GY);b=b*(1-f[...,None])+ramp(.24-.14*sst(GY,GY+110,yy),cold)*f[...,None]
    for y0,x0,x1 in((330,200,520),(330,1400,1720)):
        m=((yy>y0)&(yy<y0+20)&(xx>x0)&(xx<x1)).astype(np.float32);b=over(b,hx('#1b3fc4'),m*.8)
    for c,a,rp,h in((R,Ra,cold,.34),(J,Ja,hot,1.)):
        gl=bl(a,60)*.55+bl(a,22)*.35;b=b+gl[...,None]*(hx('#0a55ff') if rp is cold else hx('#ff2a10'))*(.45 if rp is cold else .85)
        l=lum(c);core=bl(a,38);sk=sst(.08,.22,bl(c[...,0]-c[...,2],4))
        v=np.clip(.16+.42*(core-.35)+.34*sk+.62*(l-bl(l,30)/np.maximum(bl(a,30),.05))+.28*h*.8,0,1);v=bl(v,1.3)
        k=ramp(v,rp);b=b*(1-a[...,None])+k*a[...,None]
        b=over(b,hx('#8ff6ff') if rp is cold else hx('#fff3a0'),np.clip(a-bl(a,2.2),0,1)*1.2)
        # estela de calor
        for s in(1,2,3):
            e=np.roll(np.clip(a-cv2.erode(a,np.ones((5,5))),0,1),(-10*s if h==1 else 0,(-34 if rp is cold else 44)*s),(0,1))*(1-a);b=b+e[...,None]*(hx('#0a7bff') if rp is cold else hx('#ff5a00'))*(.5/s)
    b*=(.86+.14*np.cos(yy*np.pi/2))[...,None];b*=(1.05-.55*sst(620,1200,np.hypot(xx-960,yy-540)))[...,None]
    b=np.stack([np.roll(b[...,0],3,1),b[...,1],np.roll(b[...,2],-3,1)],-1)
    b+=rng.normal(0,.018,(H,W,1)).astype(np.float32)
    b=mira(b,1290,450,128,hx('#ff2338'),6)
    b=pct(b,'34',hx('#5cf0ff'),hx('#ffe94a'),hx('#5cf0ff'),hx('#ffe94a'))
    return b
# D - la termica sobre el escenario blanco: el calor sube con el %
def D(pa=34,pb=128):
    b=np.ones((H,W,3),np.float32)*hx('#f3f5f8');b*=(1.02-.10*sst(500,1350,np.hypot(xx-960,yy-420)))[...,None]
    b=over(b,hx('#ffffff'),sst(0,2,yy-GY));b=over(b,hx('#c3c9d4'),sst(0,2,yy-GY)*(1-sst(4,6,yy-GY)));b=over(b,hx('#e3e7ed'),sst(0,2,yy-GY-46))
    H_=[(0,'#2a0230'),(.22,'#a3064f'),(.45,'#ff1f30'),(.68,'#ff8200'),(.86,'#ffe02e'),(1,'#ffffff')]
    for c,a,pc,col in((R,Ra,pa,AZ),(J,Ja,pb,RO)):
        q=np.clip(pc/130,0,1);foot=1-sst(0,1,np.hypot((xx-(a*xx).sum()/a.sum())/340,(yy-GY-8)/30));b=over(b,hx('#20243a'),foot*.35)
        if q>.6:
            halo=bl(a,45)*(1-a);b=over(b,hx('#ff8a3a'),np.clip(halo*.75,0,1));up=np.zeros((H,W),np.float32)
            for s_ in range(1,9):z=np.roll(a,-24*s_,0);z[H-24*s_:]=0;up=np.maximum(up,z*(1-s_/9))
            fl=np.clip(bl(up,6)*(1-a),0,1);n=cv2.GaussianBlur(noise(46,5),(0,0),sigmaX=5,sigmaY=26);n=n/n.std()*1.1;w=sst(.35,.5,fl+.13*n-.12);b=over(b,hx('#ff3a1a'),w*.92);w=sst(.55,.66,fl+.13*n-.12);b=over(b,hx('#ffd23a'),w*.95)
        l=lum(c);d=(l-bl(l,30)/np.maximum(bl(a,30),.05));core=bl(a,40)
        base=np.clip((c-.5)*1.12+.54,0,1);sk=sst(.08,.22,bl(c[...,0]-c[...,2],4))
        v=np.clip(.30*q+.50*(core-.3)*q+.25*sk*q+.75*d+.12,0,1);h=ramp(bl(v,1.2),H_)
        n=noise(150,3);m=sst(.0,.22,q*1.25-(1-core)*.75-.27+.10*n+.12*sk) if q<.9 else np.ones_like(l)
        if q<.9:
            G_=lambda x,y,s:np.exp(-((xx-x)**2+(yy-y)**2)/(2*s*s));z=.95*G_(478,470,62)+.8*G_(335,455,48);m=sst(.35,.62,z+.07*noise(40,3))
            v=np.clip(.18+.5*z+.6*d,0,1);h=ramp(bl(v,1.2),H_)
        k=base*(1-m[...,None])+h*m[...,None]
        rim=np.clip(a-bl(a,5),0,1);k=k*(1-rim[...,None]*.9)+(hx('#7be9ff') if q<.6 else hx('#fff6b0'))*rim[...,None]*.9
        b=b*(1-a[...,None])+k*a[...,None];ol=np.clip(cv2.dilate(a,cv2.getStructuringElement(2,(7,7)))-a,0,1);b=over(b,hx('#14163a') if q<.6 else hx('#7a0626'),ol)
    b=mira(b,1400,410,46,hx('#ff2338'),5) if 0 else b
    return pct(b,str(pa),INK,hx('#ff2a10'),AZ,hx('#ff8200'))
import sys
for n in sys.argv[1]:save(globals()[n](),n+'.png')
