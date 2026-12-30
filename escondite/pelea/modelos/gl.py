import json,struct,io,numpy as np
from PIL import Image
def load(p):
    raw=open(p,'rb').read();jl=struct.unpack_from('<I',raw,12)[0];J=json.loads(raw[20:20+jl]);bo=20+jl;bl=struct.unpack_from('<I',raw,bo)[0];B=raw[bo+8:bo+8+bl]
    bv=J['bufferViews'];g=lambda i:B[bv[i].get('byteOffset',0):bv[i].get('byteOffset',0)+bv[i]['byteLength']]
    return J,np.frombuffer(g(0),np.uint32).reshape(-1,3).copy(),np.frombuffer(g(1),np.float32).reshape(-1,3).copy(),np.frombuffer(g(2),np.float32).reshape(-1,2).copy(),np.frombuffer(g(3),np.float32).reshape(-1,3).copy(),Image.open(io.BytesIO(g(4))).convert('RGB')
def save(p,J,F,P,U,N,im):
    b=io.BytesIO();im.save(b,'JPEG',quality=95,subsampling=0);L=[F.astype(np.uint32).tobytes(),P.astype(np.float32).tobytes(),U.astype(np.float32).tobytes(),N.astype(np.float32).tobytes(),b.getvalue()]
    out=bytearray()
    for i,d in enumerate(L):
        while len(out)%4: out.append(0)
        J['bufferViews'][i].update(byteOffset=len(out),byteLength=len(d));out+=d
    while len(out)%4: out.append(0)
    A=J['accessors'];A[0].update(count=int(F.size),max=[int(F.max())]);
    for k,a in((1,P),(2,U),(3,N)):A[k].update(count=len(a),min=a.min(0).astype(float).tolist(),max=a.max(0).astype(float).tolist())
    J['buffers'][0]['byteLength']=len(out);js=json.dumps(J).encode();js+=b' '*(-len(js)%4)
    open(p,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(out))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(out),0x4E4942)+bytes(out))
