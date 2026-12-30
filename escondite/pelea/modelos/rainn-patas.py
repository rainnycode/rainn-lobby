# Lentes de rainn: aplana el bulto de carne entre la oreja y el lente, borra su sombra y sigue la pata hasta la oreja.
# Uso: patas.py entra.glb sale.glb
import sys
from scipy.interpolate import RBFInterpolator as RB
from gl import *
J,F,P,U,N,im=load(sys.argv[1]);T=np.asarray(im).astype(np.float32).copy();H,W=T.shape[:2]
def samp(uv): return T[(uv[:,1]*H).astype(int).clip(0,H-1),(uv[:,0]*W).astype(int).clip(0,W-1)]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
O=P.copy()
nP,nU,nN,nF=[],[],[],[];base=len(P)
for s in(1,-1):
    x,y,z=O[:,0],O[:,1],O[:,2]*s
    skin=samp(U);sk=(skin.sum(1)>300)&(skin[:,0]>skin[:,2]*1.25)
    ring=sk&(z>.03)&(((x>.021)&(x<.050)&(y>.384)&(y<.3985))|((x>.0385)&(x<.050)&(y>.384)&(y<.408)))
    q=lambda x,y:np.c_[np.ones(len(x)),(x-.035)*50,(y-.4)*50,((x-.035)*50)**2]
    cz=np.linalg.lstsq(q(x[ring],y[ring]),z[ring],rcond=None)[0];cc=np.linalg.lstsq(q(x[ring],y[ring]),skin[ring],rcond=None)[0]
    r=q(x[ring],y[ring])@cz-z[ring];print('lado',s,'puntos',ring.sum(),'error cara',np.abs(r).mean())
    bz=q(x,y)@cz
    lump=(x>.0243)&(x<.0384)&(y>.3968)&(y<.4185)&(z>bz)&(z<.0515)&((x<.0372)|(samp(U).sum(1)>200))
    # forma y color salen de la piel de alrededor, no de una formula
    near=sk&~lump&(x>.018)&(x<.052)&(y>.383)&(y<.4105)&(np.abs(z-bz)<.0022)&~((x>.0225)&(x<.0395)&(y>.3975))
    # un punto por posicion
    _,iu=np.unique(np.round(np.c_[x,y][near],4),axis=0,return_index=True);ni=np.where(near)[0][iu]
    fz=RB(np.c_[x,y][ni]*50,z[ni],smoothing=.02,kernel='thin_plate_spline');fc=RB(np.c_[x,y][ni]*50,skin[ni],smoothing=.3,kernel='linear')
    bz=np.where(lump,0,bz);bz[lump]=fz(np.c_[x,y][lump]*50);print('vecinos',len(ni))
    print('bulto',lump.sum(),'sale',(z-bz)[lump].max());P[lump,2]=(bz[lump]-.0001)*s
    # normales de la zona alisada
    e=1e-4;Q=np.c_[x,y][lump];n=np.c_[-(fz((Q+[e,0])*50)-fz(Q*50))/e,-(fz((Q+[0,e])*50)-fz(Q*50))/e,np.ones(len(Q))];n/=np.linalg.norm(n,axis=1)[:,None];n[:,2]*=s;N[lump]=n
    # textura
    c=O[F].mean(1);cz_=c[:,2]*s;sel=np.where((c[:,0]>.0225)&(c[:,0]<.042)&(c[:,1]>.394)&(c[:,1]<.420)&(cz_>.034)&(cz_<.064))[0];k=0
    src=T.copy()
    for t in sel:
        uv=U[F[t]]*[W,H];a=np.floor(uv.min(0)-3).astype(int).clip(0);b=np.ceil(uv.max(0)+3).astype(int).clip(0,W-1)
        X,Y=np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1));M=np.array([uv[1]-uv[0],uv[2]-uv[0]]).T;D=np.linalg.det(M)
        if abs(D)<1e-6: continue
        w=np.einsum('ij,jkl->ikl',np.linalg.inv(M),np.stack([X+.5-uv[0,0],Y+.5-uv[0,1]]));pad=2.5/np.sqrt(abs(D))
        ins=(w[0]>-pad)&(w[1]>-pad)&(w[0]+w[1]<1+pad);l=np.stack([1-w[0]-w[1],w[0],w[1]])[:,ins];p=l.T@O[F[t]]
        px,py=p[:,0],p[:,1];o=src[Y[ins],X[ins]];col=fc(np.c_[px,py]*50) if len(px) else q(px,py)@cc
        arm=(px>.0368)&(o.sum(1)<170);m=ss(.0225,.0245,px)*(1-ss(.0395,.0415,px))*ss(.3945,.3975,py)*~arm;m=m*(1-ss(.0498,.052,p[:,2]*s))
        o=o*(1-m[:,None])+col*m[:,None]
        # techo entre la pata y el panuelo: negro, para que la pata llegue hasta la tela
        tp=(px>.0185)&(px<.0445)&(py>.4128)&(p[:,2]*s>.036);oo=src[Y[ins],X[ins]];tela=1-np.clip((oo[:,0]/(oo[:,2]+6)-1.06)/.14,0,1)
        g=(tp*(1-tela))[:,None];T[Y[ins],X[ins]]=o*(1-g)+np.array([24,24,29.])*g;k+=1
    print('triangulos pintados',k)
    # pata nueva: caja redondeada en 7 tramos
    pick=(x>.043)&(x<.052)&(y>.412)&(z>.0455)&(z<.05);d=samp(U).sum(1)+1e6*~pick;ref=U[np.argsort(d)[pick.sum()//3]]
    xs=np.linspace(.0405,.0185,7);sec=[(-.45,1),(0,.75),(.0,.2),(-.5,0)]
    st=base+sum(map(len,nP));R=[]
    for i,xx in enumerate(xs):
        t=i/6;zo=.0469+.0024*t**.8;lo=.4103+.0014*t;hi=.4192+.0002*t
        R.append([[xx,lo,(zo-.0060)*s],[xx,lo,(zo-.0008)*s],[xx,lo+.0008,zo*s],[xx,hi-.0008,zo*s],[xx,hi,(zo-.0008)*s],[xx,hi,(zo-.0060)*s]])
    R=np.array(R);nn=np.array([[0,-1,0],[0,-.8,.6],[0,-.35,.94],[0,.35,.94],[0,.8,.6],[0,1,0]],float)*[1,1,s]
    nP.append(R.reshape(-1,3));nN.append(np.tile(nn,(7,1)));nU.append(np.tile(ref,(42,1)));f=[]
    for i in range(6):
        for j in range(5):
            a,b,c1,d1=st+i*6+j,st+i*6+j+1,st+(i+1)*6+j+1,st+(i+1)*6+j;f+=[[a,b,c1],[a,c1,d1]]
    for i0,fl in((0,0),(6,1)):
        g=st+i0*6
        for j in range(1,5): f.append([g,g+j+1,g+j] if fl==0 else [g,g+j,g+j+1])
    f=np.array(f);nF.append(f if s<0 else f[:,::-1])
P=np.vstack([P]+nP);U=np.vstack([U]+nU);N=np.vstack([N]+nN);nf=np.vstack(nF)
# orientacion: cada cara igual que sus normales
g=np.cross(P[nf[:,1]]-P[nf[:,0]],P[nf[:,2]]-P[nf[:,0]]);bad=(g*N[nf].mean(1)).sum(1)<0;nf[bad]=nf[bad][:,::-1]
save(sys.argv[2],J,np.vstack([F,nf]),P,U,N,Image.fromarray(T.clip(0,255).astype(np.uint8)))
