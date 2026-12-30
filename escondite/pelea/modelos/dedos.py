# Agrega huesos de dedos (4 dedos de 3 huesos + pulgar de 2; extras.fist = giro con el puno cerrado) y de la bota del pantalon a un modelo con esqueleto de Meshy. 
# Uso: dedos.py rig.glb sale.glb
import sys
from sk import *
J,B=rd(sys.argv[1]);B=bytearray(B);A=J['meshes'][0]['primitives'][0]['attributes'];P=acc(J,B,A['POSITION']);JO=acc(J,B,A['JOINTS_0']).astype(np.uint8);WE=acc(J,B,A['WEIGHTS_0']);W=world(J);NO=acc(J,B,A['NORMAL']);FT=[(.62,-.02,.78),(.12,-.98,-.06)];sk=J['skins'][0];IB=acc(J,B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
print('ibm ok',max(np.abs(IB[i]@W[j]-np.eye(4)).max() for i,j in enumerate(sk['joints'])))
nm={n['name']:i for i,n in enumerate(J['nodes'])};ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));un=lambda v:v/np.linalg.norm(v)
def quat(R):
    w=np.sqrt(max(0,1+R[0,0]+R[1,1]+R[2,2]))/2
    if w>1e-3: return [(R[2,1]-R[1,2])/4/w,(R[0,2]-R[2,0])/4/w,(R[1,0]-R[0,1])/4/w,w]
    v,V=np.linalg.eigh(R);a=V[:,np.argmax(v)];return [*a,0]
DW=[np.zeros((len(P),0))];new=[]
def bone(name,par,M):
    L=np.linalg.inv(W[par])@M;i=len(J['nodes']);R=L[:3,:3]/np.linalg.norm(L[:3,:3],axis=0);J['nodes'].append(dict(name=name,rotation=[float(x) for x in quat(R)],translation=L[:3,3].astype(float).tolist()));J['nodes'][par].setdefault('children',[]).append(i);W[i]=M;sk['joints'].append(i);new.append(np.linalg.inv(M));return i,len(sk['joints'])-1
for s in('Left','Right'):
    H=nm[s+'Hand'];h=W[H][:3,3];d=un(W[nm[s+'Hand_End']][:3,3]-h);n=np.array([0,0,1.]);n=un(n-d*(n@d));b=np.cross(n,d);q=(P-h)@np.c_[d,b,n];sg=1 if s=='Left' else -1
    q[:,1]*=sg;Rh=np.c_[d,b*sg,n];pt=lambda v:h+Rh@np.array(v,float);dr=lambda v:un(Rh@np.array(v,float));nl=(NO@(b*sg))
    jh=sk['joints'].index(H);wh=(WE*(JO==jh)).sum(1);m=(wh>.8)&(q[:,0]>.045)&(np.abs(q[:,1:])<.13).all(1);x,y,z=q[m].T;yc=y-nl[m]*.011
    # dedos: base, punta (d, lateral, normal)
    FG=[((.116,.026,-.003),(.240,.027,.002)),((.120,-.003,-.003),(.250,-.013,.002)),((.116,-.032,-.004),(.235,-.048,-.003)),((.106,-.056,-.005),(.196,-.078,-.006))]
    D=[];pos=[]
    for a,e in FG:
        a,e=np.array(a),np.array(e);v=e-a;l=np.linalg.norm(v[:2]);t=((x-a[0])*v[0]+(yc-a[1])*v[1])/l/l;D.append(np.abs((x-a[0])*v[1]-(yc-a[1])*v[0])/l);pos.append(t*l)
    own=np.argmin(D,0);th=(z>.032)*(x>.1)*1.+(x<=.1)*ss(.022,.040,z)*ss(.052,.085,x)
    jj=[jh];cs=[np.zeros(len(x))]
    def rot(ax,a): K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
    def fila(nombre,pts,rest,fist,ws,flat):
        par,Rp,Rpf=H,W[H][:3,:3],W[H][:3,:3];Rpl=Rp
        for k,(p0,r0,rf,w,rl) in enumerate(zip(pts,rest,fist,ws,flat)):
            M=np.eye(4);M[:3,:3]=r0;M[:3,3]=pt(p0);par,ji=bone(nombre+str(k+1),par,M);J['nodes'][par]['extras']=dict(fist=[float(v) for v in quat(Rpf.T@rf)],flat=[float(v) for v in quat(Rpl.T@rl)]);Rp,Rpf,Rpl=r0,rf,rl;jj.append(ji);cs.append(w)
    for f,(a,e) in enumerate(FG):
        a,e=np.array(a),np.array(e);L=np.linalg.norm(e-a);v=(e-a)/L;u=dr(v);ax=un(np.cross(u,n));R0=np.c_[ax,u,np.cross(ax,u)];ax2=un(np.cross(d,n));Rs=np.c_[ax2,d,np.cross(ax2,d)]
        AN=np.radians([[84,186,244],[88,190,250],[90,192,252],[90,190,248]][f]);t=pos[f];me=(own==f)*(1-th);g=[ss(-.013,.013,t),ss(L*.42-.009,L*.42+.009,t),ss(L*.72-.007,L*.72+.007,t)]
        fila(s+'F%d_'%f,[a,a+v*L*.42,a+v*L*.72],[R0]*3,[rot(ax2,c)@Rs for c in AN],[me*g[0]*(1-g[1]),me*g[1]*(1-g[2]),me*g[2]],[rot(ax2,-.03)@Rs]*3)
    p1,p2,p3=np.array([.050,.024,.026]),np.array([.106,.047,.058]),np.array([.160,.060,.084])
    def fr(v,up): v=dr(v);xx=un(np.cross(v,dr(up)));return np.c_[xx,v,np.cross(xx,v)]
    g=ss(.095,.118,x);fila(s+'T',[p1,p2],[fr(p2-p1,(.2,-1,.3)),fr(p3-p2,(.2,-1,.3))],[fr(FT[0],(.2,-1,.0)),fr(FT[1],(-.6,-.3,-.6))],[th*(1-g),th*g],[fr((.90,.42,.10),(.2,-1,.3)),fr((.985,.16,-.05),(.2,-1,.3))])
    c=np.array(cs).T;c[:,0]=1-c[:,1:].sum(1);jj=np.array(jj);o=np.argsort(-c,1)[:,:4];cw=np.take_along_axis(c,o,1);cw/=cw.sum(1)[:,None];JO[m]=jj[o];WE[m]=cw;print(s,m.sum(),'por dedo',np.bincount(own),'pulgar',(th>.5).sum())
for sd,o in((1,'Right'),(-1,'Left')):
    ot=[sk['joints'].index(nm[o+x]) for x in('UpLeg','Leg','Foot','ToeBase')];k=ss(.0,.035,P[:,0]*sd)*ss(.93,.80,P[:,1]);f=np.where(np.isin(JO,ot),1-k[:,None],1.)*WE;t=f.sum(1);g=t>.05;print('cruce limpio',o,(g&(np.abs(f-WE).sum(1)>.02)).sum());WE[g]=f[g]/t[g][:,None]
# quijada
hd=sk['joints'].index(nm['Head']);M=np.eye(4);M[:3,3]=[0,1.592,.035];_,jq=bone('Jaw',nm['Head'],M);hm=(JO==hd);wh=(WE*hm).sum(1);jw=ss(1.572,1.560,P[:,1])*ss(.045,.085,P[:,2])*(np.abs(P[:,0])<.09);n_=0
for v in np.where((jw>0)&(wh>.3))[0]:
    i=np.where(hm[v])[0][np.argmax(WE[v][hm[v]])];z=np.argmin(WE[v]);mv=WE[v,i]*jw[v];rest=WE[v,z] if z!=i else 0
    if z==i: continue
    WE[v,i]-=mv;WE[v,i]+=rest;JO[v,z]=jq;WE[v,z]=mv;n_+=1
print('quijada',n_)
# bota del pantalon: un hueso por pierna que cuelga de la rodilla y se atrasa al moverse
for s in('Left','Right'):
    L=nm[s+'Leg'];k=W[L][:3,3];a=W[nm[s+'Foot']][:3,3];M=np.eye(4);M[:3,3]=k;c_,jc=bone(s+'Cuff',L,M);jl=sk['joints'].index(L);u=un(a-k);t=(P-k)@u/np.linalg.norm(a-k)
    lj=JO==jl;w=(WE*lj).sum(1);g=ss(.0,.75,t)*(P[:,1]>.10);full=(w>0)&(g>0)
    for v in np.where(full)[0]:
        i=np.where(lj[v]&(WE[v]>0))[0][0];z=np.where((WE[v]<=0))[0];mv=WE[v,i]*g[v]
        if len(z): WE[v,z[0]]=mv;JO[v,z[0]]=jc;WE[v,i]-=mv
        elif g[v]>.5: JO[v,i]=jc
    print(s,'bota',full.sum())
def add(arr,typ,ct,tgt=None):
    while len(B)%4:B.append(0)
    v=dict(buffer=0,byteOffset=len(B),byteLength=arr.nbytes);B.extend(arr.tobytes());J['bufferViews'].append(v);J['accessors'].append(dict(bufferView=len(J['bufferViews'])-1,componentType=ct,count=len(arr),type=typ));return len(J['accessors'])-1
A['JOINTS_0']=add(JO.astype(np.uint8),'VEC4',5121);A['WEIGHTS_0']=add(WE.astype(np.float32),'VEC4',5126);sk['inverseBindMatrices']=add(np.concatenate([IB,np.array(new)]).transpose(0,2,1).reshape(-1,16).astype(np.float32),'MAT4',5126)
# calcomanias: boca y lente, pegadas a la superficie
Fc=acc(J,bytes(B),J['meshes'][0]['primitives'][0]['indices']).reshape(-1,3);nj=len(sk['joints']);DE=np.zeros((len(P),nj),np.float32);np.add.at(DE,(np.arange(len(P))[:,None],JO),WE)
def calco(nombre,x0,x1,y0,y1,nx,ny,off):
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny));X,Y=X.ravel(),Y.ravel();bz=np.full(len(X),-9.);tri=np.zeros(len(X),int);bc=np.zeros((len(X),3));T=P[Fc]
    for t in np.where((T[:,:,0].max(1)>x0)&(T[:,:,0].min(1)<x1)&(T[:,:,1].max(1)>y0)&(T[:,:,1].min(1)<y1)&(T[:,:,2].min(1)>-.05))[0]:
        a,b,c=T[t];D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if D<=1e-12: continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/D;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/D;z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);k=(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0001)&(z>bz);bz[k]=z[k];tri[k]=t;bc[k]=np.c_[1-u-v,u,v][k]
    ho=bz<-1;print(nombre,'huecos',ho.sum(),np.c_[X,Y][ho][:12].round(3).tolist())
    for v in np.where(ho)[0]: q=np.where(~ho)[0][np.argmin((X[~ho]-X[v])**2+(Y[~ho]-Y[v])**2)];bz[v]=bz[q];tri[v]=tri[q];bc[v]=bc[q]
    nn=(NO[Fc[tri]]*bc[...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1)[:,None];pp=np.c_[X,Y,bz]+nn*off;d=(DE[Fc[tri]]*bc[...,None]).sum(1);o=np.argsort(-d,1)[:,:4];w=np.take_along_axis(d,o,1);w/=w.sum(1)[:,None]
    uv=np.c_[(X-x0)/(x1-x0),1-(Y-y0)/(y1-y0)];i=np.arange(nx*ny).reshape(ny,nx);q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1)
    m=json.loads(json.dumps(J['materials'][0]));m['name']=nombre;J['materials'].append(m);ap=add(pp.astype(np.float32),'VEC3',5126);J['accessors'][ap].update(min=pp.min(0).tolist(),max=pp.max(0).tolist())
    J['meshes'][0]['primitives'].append(dict(attributes=dict(POSITION=ap,NORMAL=add(nn.astype(np.float32),'VEC3',5126),TEXCOORD_0=add(uv.astype(np.float32),'VEC2',5126),JOINTS_0=add(o.astype(np.uint8),'VEC4',5121),WEIGHTS_0=add(w.astype(np.float32),'VEC4',5126)),indices=add(q.astype(np.uint16),'SCALAR',5123),material=len(J['materials'])-1))
calco('boca',-.05,.05,1.536,1.596,41,31,.0010);calco('lente',-.028,.028,1.6225,1.6635,21,17,.0012)
while len(B)%4:B.append(0)
J['buffers'][0]['byteLength']=len(B);js=json.dumps(J).encode();js+=b' '*(-len(js)%4)
open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x4E4942)+bytes(B))
