// Mueve un modelo con esqueleto (Meshy + dedos) a partir de poses simples.
// Espacio del cuerpo: +z = hacia donde mira, +x = su izquierda, +y = arriba, en metros (mide 1.8).
// Brazos: direccion de cada tramo. Piernas: a donde va el tobillo (la rodilla se calcula sola).
(function(){
var V=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler;
function v(a){return new V(a[0],a[1],a[2])}
function Rig(root){this.root=root;this.b={};var s=this;root.updateMatrixWorld(true);var inv=root.matrixWorld.clone().invert(),m=new THREE.Matrix4(),sc=new V();
  root.traverse(function(o){if(o.isBone||/^(Hips|Spine|neck|Head|Left|Right)/.test(o.name)&&!o.isMesh){m.multiplyMatrices(inv,o.matrixWorld);var e={o:o,p:new V(),q:new Q(),t:o.position.clone(),wq:new Q(),wp:new V(),d:new Q()};m.decompose(e.p,e.q,sc);s.b[o.name]=e}});
  for(var k in this.b){var e=this.b[k];e.par=this.b[e.o.parent.name]||null;e.pq=new Q();if(!e.par){m.multiplyMatrices(inv,e.o.parent.matrixWorld);m.decompose(sc,e.pq,new V())}}
  this.len=function(a,b){return s.b[a].p.distanceTo(s.b[b].p)}}
var q1=new Q(),q2=new Q(),a1=new V(),a2=new V(),a3=new V();
Rig.prototype.put=function(n,d){var e=this.b[n];e.d.copy(d);e.wq.copy(d).multiply(e.q);var pq=e.par?e.par.wq:e.pq;e.o.quaternion.copy(q2.copy(pq).invert()).multiply(e.wq);if(e.par)e.wp.copy(e.t).applyQuaternion(e.par.wq).add(e.par.wp)};
// apunta el hueso n (cuyo hijo es c) hacia dir, heredando el giro del padre
Rig.prototype.aim=function(n,c,dir,tw){var e=this.b[n];a1.copy(this.b[c].p).sub(e.p).normalize().applyQuaternion(e.par.d);a2.copy(dir).normalize();q1.setFromUnitVectors(a1,a2).multiply(e.par.d);if(tw)q1.premultiply(new Q().setFromAxisAngle(a2,tw));this.put(n,q1.clone())};
Rig.prototype.apply=function(P){var s=this,h=this.b.Hips,r=new Q().setFromEuler(new E(P.hr[0],P.hr[1],P.hr[2],"YXZ"));h.wp.copy(h.p).add(v(P.hp));h.o.position.copy(h.t);
  var par=h.o.parent;h.o.position.copy(h.wp);if(this.fix===undefined){this.fix=h.t.distanceTo(h.p)>1e-3}if(this.fix){a1.copy(h.wp);this.root.localToWorld(a1);par.worldToLocal(a1);h.o.position.copy(a1)}
  this.put("Hips",r);var acc=new Q().copy(r),st=new Q().slerp(new Q().setFromEuler(new E(P.sp[0],P.sp[1],P.sp[2],"YXZ")),1/3);
  ["Spine02","Spine01","Spine"].forEach(function(n){acc.multiply(st);s.put(n,acc)});
  var hd=new Q().setFromEuler(new E(P.hd[0],P.hd[1],P.hd[2],"YXZ"));s.put("neck",new Q().copy(acc).slerp(hd,.5));s.put("Head",hd);
  [["Left","l",1],["Right","r",-1]].forEach(function(S){var N=S[0],k=S[1],g=S[2],u=v(P[k+"u"]),f=v(P[k+"f"]),w=v(P[k+"w"]);
    // el hombro acompana un poco al brazo
    var rest=a1.copy(s.b[N+"ForeArm"].p).sub(s.b[N+"Arm"].p).normalize().applyQuaternion(acc);s.put(N+"Shoulder",new Q().slerp(new Q().setFromUnitVectors(rest,a2.copy(u).normalize()),.22).multiply(acc));
    s.aim(N+"Arm",N+"ForeArm",u);s.aim(N+"ForeArm",N+"Hand",f,g*P[k+"t"]*.5);s.aim(N+"Hand",N+"Hand_End",w,g*P[k+"t"]*.5);
    var c=P[k+"c"];s.curl(N+"F1",c*1.5);s.curl(N+"F2",c*2.05);s.curl(N+"F3",c*1.45);s.curl(N+"T",c*1.15);
    // pierna: tobillo a su sitio, rodilla hacia adelante
    s.put(N+"UpLeg",r);var A=s.b[N+"UpLeg"].wp.clone(),T=v(P[k+"a"]),L1=s.len(N+"UpLeg",N+"Leg"),L2=s.len(N+"Leg",N+"Foot"),D=T.clone().sub(A),L=Math.min(D.length(),(L1+L2)*.998);D.normalize();
    var pole=v(P[k+"k"]);pole.addScaledVector(D,-pole.dot(D)).normalize();var co=(L1*L1+L*L-L2*L2)/(2*L1*L),si=Math.sqrt(Math.max(0,1-co*co)),up=D.clone().multiplyScalar(co).addScaledVector(pole,si);
    s.aim(N+"UpLeg",N+"Leg",up);var K=A.clone().addScaledVector(up,L1),lo=A.clone().addScaledVector(D,L).sub(K);s.aim(N+"Leg",N+"Foot",lo);
    var fr=P[k+"r"];s.put(N+"Foot",new Q().setFromEuler(new E(fr[0],fr[1],fr[2]||0,"YXZ")));s.put(N+"ToeBase",s.b[N+"Foot"].d)})};
Rig.prototype.curl=function(n,a){var e=this.b[n];if(!e)return;e.o.quaternion.copy(e.rl||(e.rl=e.o.quaternion.clone())).multiply(q1.setFromAxisAngle(a1.set(1,0,0),a))};
function mix(A,B,t){var o={};for(var k in A){var a=A[k],b=B[k];o[k]=typeof a=="number"?a+(b-a)*t:a.map(function(x,i){return x+((b[i]||0)-x)*t})}return o}
var HX=.115,AY=.115;
// guardia: de lado, puños arriba, rodillas dobladas
var G={hp:[0,-.10,0],hr:[.06,-.55,0],sp:[.16,-.12,0],hd:[.08,-.15,0],
 lu:[.40,-.80,.45],lf:[-.34,.80,.52],lw:[-.28,.84,.5],lt:.9,lc:1, ru:[-.52,-.78,.25],rf:[.38,.66,.65],rw:[.3,.7,.65],rt:.9,rc:1,
 la:[.13,AY,.24],lk:[.25,0,1],lr:[0,-.05,0], ra:[-.20,AY,-.24],rk:[-.45,0,1],rr:[0,-.75,0]};
function P(o){return Object.assign({},G,o)}
var POSES={G:G,
 J0:P({hp:[0,-.12,-.05],hr:[.05,-.80,0],sp:[.12,-.35,0],lu:[.35,-.55,.5],ru:[-.62,-.55,-.35],rf:[.2,.45,.85],rw:[.1,.35,.9]}),
 J1:P({hp:[0,-.15,.17],hr:[.14,.35,0],sp:[.16,.55,0],hd:[.05,.05,0],ru:[.10,.05,1],rf:[.06,.05,1],rw:[.06,.03,1],rt:1.4,lu:[.55,-.75,-.1],lf:[-.25,.7,.62],ra:[-.17,AY+.05,-.24],rr:[.45,-.35,0],la:[.12,AY,.33]}),
 K0:P({hp:[0,-.02,.02],hr:[-.05,-.35,.05],sp:[.2,.1,0],ra:[-.16,.72,.12],rk:[-.2,.3,1],rr:[.6,-.1,0],la:[.09,AY,.06],lk:[.4,0,1],lr:[0,.45,0]}),
 K1:P({hp:[.02,.02,.12],hr:[-.50,.85,-.12],sp:[.30,-.35,.05],hd:[.0,.1,0],ra:[-.10,1.22,.94],rk:[-.5,.7,.4],rr:[-1.0,.5,0],la:[.09,AY+.03,.02],lk:[.7,0,.8],lr:[.15,1.1,0],
   lu:[.75,-.55,.25],lf:[-.25,.55,.75],ru:[-.65,-.65,-.45],rf:[-.3,-.5,.25],rw:[-.3,-.6,.3]}),
 D:P({hp:[0,-.10,-.16],hr:[-.32,-.25,.08],sp:[-.42,.2,.08],hd:[-.55,.1,.1],lu:[.8,-.1,.55],lf:[.35,.1,.9],lw:[.2,-.2,1],lc:.3,ru:[-.8,-.05,.5],rf:[-.3,.2,.9],rw:[-.2,-.1,1],rc:.3,la:[.15,AY+.06,.34],lr:[-.45,.1,0]})};
function idle(t){var b=Math.sin(t*4.2),o=mix(G,G,0);o.hp=[0,-.10+b*.013,0];o.sp=[.16-b*.02,-.12,0];o.lu=[.40,-.80+b*.03,.45];o.ru=[-.52,-.78+b*.03,.25];return o}
function run(t){var w=t*11.5,S=Math.sin,C=Math.cos,o={};
  function leg(f){var z=C(f),s=S(f);return [.0,AY+(s<0?-s*.40:0)+.02+(z<-.6?.05:0),z*.40+.0]}   // s<0: vuelo
  var L=leg(w),R=leg(w+Math.PI);o=P({hp:[0,-.10+.045*C(2*w+.6),0],hr:[.20,.16*C(w+Math.PI),.03*C(w)],sp:[.22,.42*C(w),0],hd:[.12,0,0],
   la:[.085,L[1],L[2]-.06],ra:[-.085,R[1],R[2]-.06],lk:[.08,.1,1],rk:[-.08,.1,1],lr:[S(w)<0?1.0*-S(w)+.1:(C(w)>.5?-.25:.25*(1-C(w))),.05,0],rr:[S(w)>0?S(w)+.1:(-C(w)>.5?-.25:.25*(1+C(w))),-.05,0],lc:.85,rc:.85,lt:.5,rt:.5});
  function arm(c,g){return {u:[g*.32,-.85,-.75*c],f:[-g*.22,.25+.35*-c*-1*(c<0?-1:-.6),1-.35*(c>0?c:0)]}}
  var a=arm(C(w),1),b=arm(-C(w),-1);o.lu=a.u;o.lf=a.f;o.lw=a.f;o.ru=b.u;o.rf=b.f;o.rw=b.f;return o}
var ez=function(x){x=Math.min(1,Math.max(0,x));return 1-Math.pow(1-x,3)};
// claves: [tiempo, pose]; entra rapido al golpe y vuelve suave
var ACT={puno:[[0,"G"],[.07,"J0"],[.12,"J1"],[.22,"J1"],[.42,"G"]],patada:[[0,"G"],[.12,"K0"],[.19,"K1"],[.32,"K1"],[.42,"K0"],[.58,"G"]],golpeado:[[0,"G"],[.05,"D"],[.22,"D"],[.55,"G"]]};
function act(n,t){var a=ACT[n];for(var i=1;i<a.length;i++)if(t<a[i][0]){var k=(t-a[i-1][0])/(a[i][0]-a[i-1][0]);return mix(POSES[a[i-1][1]],POSES[a[i][1]],ez(k))}return null}
window.Pose={Rig:Rig,mix:mix,idle:idle,run:run,act:act,ACT:ACT,POSES:POSES};
})();
