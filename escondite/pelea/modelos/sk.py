import json,struct,numpy as np
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def rd(p):
    raw=open(p,'rb').read();jl=struct.unpack_from('<I',raw,12)[0];J=json.loads(raw[20:20+jl]);bo=20+jl;bl=struct.unpack_from('<I',raw,bo)[0];return J,raw[bo+8:bo+8+bl]
def acc(J,B,i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);w=n*np.dtype(t).itemsize
    if st and st!=w: return np.stack([np.frombuffer(B,t,n,o+k*st) for k in range(a['count'])])
    return np.frombuffer(B,t,n*a['count'],o).reshape(-1,n).copy()
def qm(q): x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def world(J):
    W={};N=J['nodes']
    def go(i,P):
        n=N[i];M=np.eye(4);M[:3,:3]=qm(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);W[i]=P@M
        for c in n.get('children',[]):go(c,W[i])
    for r in J['scenes'][0]['nodes']:go(r,np.eye(4))
    return W
