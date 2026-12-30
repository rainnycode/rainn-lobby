# Agrega huesos de dedos (F1,F2,F3 y T pulgar por mano) a un modelo con esqueleto de Meshy. Girar en X local = cerrar el puno.
# Uso: dedos.py rig.glb sale.glb
import sys
from sk import *
J,B=rd(sys.argv[1]);B=bytearray(B);A=J['meshes'][0]['primitives'][0]['attributes'];P=acc(J,B,A['POSITION']);JO=acc(J,B,A['JOINTS_0']).astype(np.uint8);WE=acc(J,B,A['WEIGHTS_0']);W=world(J);sk=J['skins'][0];IB=acc(J,B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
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
    F=np.eye(4);F[:3,:3]=np.c_[np.cross(d,n),d,n];at=lambda M,x,y,z:(lambda K:(K.__setitem__((slice(0,3),3),h+d*x+b*y+n*z),K)[1])(M.copy())
    f1,j1=bone(s+'F1',H,at(F,.118,-.01*sg,0));f2,j2=bone(s+'F2',f1,at(F,.164,-.01*sg,0));f3,j3=bone(s+'F3',f2,at(F,.203,-.01*sg,0))
    td=un(d*.068+b*sg*.016+n*.032);to=un(d*.25-b*sg*.9+n*.1);tx=un(np.cross(td,to));T=np.eye(4);T[:3,:3]=np.c_[tx,td,np.cross(tx,td)];t,jt=bone(s+'T',H,at(T,.078,.036*sg,.045))
    jh=sk['joints'].index(H);wh=(WE*(JO==jh)).sum(1);m=(wh>.8)&(q[:,0]>.05);x,y,z=q[m].T
    th=ss(.026,.042,z)*ss(.06,.092,x);g1,g2,g3=ss(.106,.130,x),ss(.154,.174,x),ss(.194,.212,x);th=np.where(x>.1,(z>.032)*1.,th)
    c=np.c_[(1-g1),g1*(1-g2),g1*g2*(1-g3),g1*g2*g3]*(1-th)[:,None];c=np.c_[c,th];jj=np.array([jh,j1,j2,j3,jt]);o=np.argsort(-c,1)[:,:4];cw=np.take_along_axis(c,o,1);cw/=cw.sum(1)[:,None];JO[m]=jj[o];WE[m]=cw;print(s,m.sum(),'pulgar',(th>.5).sum())
def add(arr,typ,ct,tgt=None):
    while len(B)%4:B.append(0)
    v=dict(buffer=0,byteOffset=len(B),byteLength=arr.nbytes);B.extend(arr.tobytes());J['bufferViews'].append(v);J['accessors'].append(dict(bufferView=len(J['bufferViews'])-1,componentType=ct,count=len(arr),type=typ));return len(J['accessors'])-1
A['JOINTS_0']=add(JO.astype(np.uint8),'VEC4',5121);A['WEIGHTS_0']=add(WE.astype(np.float32),'VEC4',5126);sk['inverseBindMatrices']=add(np.concatenate([IB,np.array(new)]).transpose(0,2,1).reshape(-1,16).astype(np.float32),'MAT4',5126)
while len(B)%4:B.append(0)
J['buffers'][0]['byteLength']=len(B);js=json.dumps(J).encode();js+=b' '*(-len(js)%4)
open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x4E4942)+bytes(B))
