// Mueve un modelo con esqueleto (Meshy + dedos) a partir de poses simples.
// Espacio del cuerpo: +z = hacia donde mira, +x = su izquierda, +y = arriba, en metros (mide 1.8).
// Brazos: direccion de cada tramo. Piernas: a donde va el tobillo (la rodilla se calcula sola).
(function(){
var V=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler;
function v(a){return new V(a[0],a[1],a[2])}
function Rig(root){this.root=root;this.b={};var s=this;root.updateMatrixWorld(true);var inv=root.matrixWorld.clone().invert(),m=new THREE.Matrix4(),sc=new V();
  root.traverse(function(o){if(o.isBone||/^(Hips|Spine|neck|Head|Left|Right)/.test(o.name)&&!o.isMesh){m.multiplyMatrices(inv,o.matrixWorld);var e={o:o,p:new V(),q:new Q(),t:o.position.clone(),wq:new Q(),wp:new V(),d:new Q()};m.decompose(e.p,e.q,sc);s.b[o.name]=e}});
  for(var k in this.b){var e=this.b[k];e.par=this.b[e.o.parent.name]||null;e.pq=new Q();if(!e.par){m.multiplyMatrices(inv,e.o.parent.matrixWorld);m.decompose(sc,e.pq,new V())}}
  this.palm={};this.fing={Left:[],Right:[]};
  ["Left","Right"].forEach(function(N){var d=s.b[N+"Hand_End"].p.clone().sub(s.b[N+"Hand"].p).normalize();s.palm[N]=new V(0,0,1).addScaledVector(d,-d.z).normalize();for(var k in s.b)if(k.indexOf(N)==0&&s.b[k].o.userData.fist){var e=s.b[k];e.rl=e.o.quaternion.clone();e.fi=new Q().fromArray(e.o.userData.fist);e.pl=new Q().fromArray(e.o.userData.flat);s.fing[N].push(e)}
    var c=s.b[N+"Cuff"];if(c){c.rl=c.o.quaternion.clone();c.sw=new V();c.sv=new V();c.last=null}});
  this.len=function(a,b){return s.b[a].p.distanceTo(s.b[b].p)}}
var q1=new Q(),q2=new Q(),a1=new V(),a2=new V(),a3=new V();
Rig.prototype.put=function(n,d){var e=this.b[n];e.d.copy(d);e.wq.copy(d).multiply(e.q);var pq=e.par?e.par.wq:e.pq;e.o.quaternion.copy(q2.copy(pq).invert()).multiply(e.wq);if(e.par)e.wp.copy(e.t).applyQuaternion(e.par.wq).add(e.par.wp)};
// apunta el hueso n (cuyo hijo es c) hacia dir, heredando el giro del padre
Rig.prototype.aim=function(n,c,dir,tw){var e=this.b[n];a1.copy(this.b[c].p).sub(e.p).normalize().applyQuaternion(e.par.d);a2.copy(dir).normalize();q1.setFromUnitVectors(a1,a2).multiply(e.par.d);if(tw)q1.premultiply(new Q().setFromAxisAngle(a2,tw));this.put(n,q1.clone())};
Rig.prototype.apply=function(P){var s=this,h=this.b.Hips,r=new Q().setFromEuler(new E(P.hr[0],P.hr[1],P.hr[2],"YXZ"));h.wp.copy(h.p).add(v(P.hp));h.o.position.copy(h.t);
  var par=h.o.parent;h.o.position.copy(h.wp);if(this.fix===undefined){this.fix=h.t.distanceTo(h.p)>1e-3}if(this.fix){a1.copy(h.wp);this.root.localToWorld(a1);par.worldToLocal(a1);h.o.position.copy(a1)}
  if(this.cara)this.cara.pinta(P);
  this.put("Hips",r);var acc=new Q().copy(r),st=new Q().slerp(new Q().setFromEuler(new E(P.sp[0],P.sp[1],P.sp[2],"YXZ")),1/3);
  ["Spine02","Spine01","Spine"].forEach(function(n){acc.multiply(st);s.put(n,acc)});
  var hd=new Q().setFromEuler(new E(P.hd[0],P.hd[1],P.hd[2],"YXZ"));s.put("neck",new Q().copy(acc).slerp(hd,.5));s.put("Head",hd);var jq=s.b.Jaw;if(jq){jq.rl=jq.rl||jq.o.quaternion.clone();jq.o.quaternion.copy(jq.rl).multiply(q1.setFromAxisAngle(a1.set(1,0,0),Math.max(0,P.fj)))}
  [["Left","l",1],["Right","r",-1]].forEach(function(S){var N=S[0],k=S[1],g=S[2],u=v(P[k+"u"]),f=v(P[k+"f"]),w=v(P[k+"w"]);
    var pd=v(P[k+"p"]),I=P[k+"I"];
    if(I>.001){ // mano pegada al pecho (oracion): objetivo relativo al pecho
      s.put(N+"Shoulder",acc);s.put(N+"Arm",acc);var S0=s.b[N+"Arm"].wp.clone(),mid=s.b.neck.wp.clone().add(new V(0,-.03,0).applyQuaternion(acc)),T0=mid.add(v(P[k+"h"]).applyQuaternion(acc)).sub(S0),l1=s.len(N+"Arm",N+"ForeArm"),l2=s.len(N+"ForeArm",N+"Hand"),L0=Math.min(T0.length(),(l1+l2)*.99);T0.normalize();
      var po=new V(g*.75,-.8,-.15).applyQuaternion(acc);po.addScaledVector(T0,-po.dot(T0)).normalize();var c0=(l1*l1+L0*L0-l2*l2)/(2*l1*L0),u0=T0.clone().multiplyScalar(c0).addScaledVector(po,Math.sqrt(Math.max(0,1-c0*c0))),f0=T0.clone().multiplyScalar(L0).addScaledVector(u0,-l1).normalize();
      u.normalize().lerp(u0,I);f.normalize().lerp(f0,I);w.normalize().lerp(new V(-g*.06,1,.16).applyQuaternion(acc),I);pd.normalize().lerp(new V(-g,0,0).applyQuaternion(acc),I)}
    // el hombro acompana un poco al brazo
    var rest=a1.copy(s.b[N+"ForeArm"].p).sub(s.b[N+"Arm"].p).normalize().applyQuaternion(acc);s.put(N+"Shoulder",new Q().slerp(new Q().setFromUnitVectors(rest,a2.copy(u).normalize()),.22).multiply(acc));
    s.aim(N+"Arm",N+"ForeArm",u);s.aim(N+"ForeArm",N+"Hand",f);s.aim(N+"Hand",N+"Hand_End",w);
    // la palma mira a donde diga la pose; la mitad del giro lo hace el antebrazo
    var hd2=a2.copy(w).normalize().clone(),pn=s.palm[N].clone().applyQuaternion(s.b[N+"Hand"].d),pt=pd;pn.addScaledVector(hd2,-pn.dot(hd2)).normalize();pt.addScaledVector(hd2,-pt.dot(hd2)).normalize();
    var tw=Math.atan2(a3.crossVectors(pn,pt).dot(hd2),pn.dot(pt));if(tw*g>2.6)tw-=2*Math.PI*g;s.aim(N+"ForeArm",N+"Hand",f,tw*.55);s.aim(N+"Hand",N+"Hand_End",w,tw*.45);
    var c=Math.max(0,Math.min(1.05,P[k+"c"])),ci=Math.max(0,Math.min(1,P[k+"i"]));s.fing[N].forEach(function(e){e.o.quaternion.copy(e.rl).slerp(e.pl,Math.max(0,Math.min(1,I))).slerp(e.fi,Math.min(1,/F0/.test(e.o.name)?ci:c))});
    // pierna: tobillo a su sitio, rodilla hacia adelante
    s.put(N+"UpLeg",r);var A=s.b[N+"UpLeg"].wp.clone(),T=v(P[k+"a"]),L1=s.len(N+"UpLeg",N+"Leg"),L2=s.len(N+"Leg",N+"Foot"),D=T.clone().sub(A),L=Math.min(D.length(),(L1+L2)*.998);D.normalize();
    var pole=v(P[k+"k"]);pole.addScaledVector(D,-pole.dot(D)).normalize();var co=(L1*L1+L*L-L2*L2)/(2*L1*L),si=Math.sqrt(Math.max(0,1-co*co)),up=D.clone().multiplyScalar(co).addScaledVector(pole,si);
    s.aim(N+"UpLeg",N+"Leg",up);var K=A.clone().addScaledVector(up,L1),lo=A.clone().addScaledVector(D,L).sub(K);s.aim(N+"Leg",N+"Foot",lo);
    var fr=P[k+"r"];s.put(N+"Foot",new Q().setFromEuler(new E(fr[0],fr[1],fr[2]||0,"YXZ")));s.put(N+"ToeBase",s.b[N+"Foot"].d)})};
function mix(A,B,t){var o={};for(var k in A){var a=A[k],b=B[k];o[k]=typeof a=="number"?a+(b-a)*t:a.map(function(x,i){return x+((b[i]||0)-x)*t})}return o}
// la bota del pantalon se queda atras y rebota
Rig.prototype.cuffs=function(dt){var s=this;if(dt<=0)return;["Left","Right"].forEach(function(N){var c=s.b[N+"Cuff"];if(!c)return;var L=s.b[N+"Leg"],mid=s.b[N+"Leg"].wp.clone().lerp(s.b[N+"Foot"].wp,.8);
    if(c.last){var vel=mid.clone().sub(c.last).divideScalar(dt).clampLength(0,7);var tg=vel.multiplyScalar(-.032),n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;for(var i=0;i<n;i++){c.sv.addScaledVector(tg.clone().sub(c.sw),260*h).multiplyScalar(Math.exp(-17*h));c.sw.addScaledVector(c.sv,h)}c.sw.clampLength(0,.12)}c.last=mid;
    var dir=s.b[N+"Foot"].wp.clone().sub(L.wp),l=dir.length();dir.normalize();var to=dir.clone().multiplyScalar(l).add(c.sw).normalize(),q=new Q().setFromUnitVectors(dir,to);
    // giro en el espacio del cuerpo -> local de la pierna
    c.o.quaternion.copy(L.wq.clone().invert().multiply(q).multiply(L.wq)).multiply(c.rl)})};
var AY=.115;
// rainn: serio y quieto. Mano derecha en media oracion, izquierda abierta recibiendo la lluvia.
// c = puno cerrado, i = indice cerrado (0 = senala), I = mano pegada al pecho, h = donde va la muneca en el pecho
var G={hp:[0,-.055,0],hr:[.02,-.80,0],sp:[.05,.22,0],hd:[.14,-.22,0],
 lu:[.20,-.94,.30],lf:[-.02,-.06,1],lw:[-.02,.10,1],lp:[-.12,1,0],lc:.16,li:.10,lI:0,lh:[.032,-.17,.21],
 ru:[-.40,-.80,.30],rf:[.45,.70,.55],rw:[.1,.95,.2],rp:[1,0,0],rc:0,ri:0,rI:1,rh:[-.012,-.17,.21],
 // cara: fa = cuanto se nota, fo = boca abierta, fw = ancho, ft = dientes apretados, fc = comisuras (+ arriba), fj = quijada, fl = brillo de la mira del lente
 fa:0,fo:0,fw:.5,ft:0,fc:-.2,fj:0,fl:0,
 la:[.07,AY,.21],lk:[.10,0,1],lr:[0,-.12,0], ra:[-.13,AY,-.21],rk:[-.55,0,1],rr:[0,-.95,0]};
function P(o){return Object.assign({},G,o)}
var ESF={fa:1,fo:.42,fw:.95,ft:1,fc:-.1,fj:.03,fl:.5},GRI={fa:1,fo:1,fw:.72,ft:0,fc:-.1,fj:.26,fl:1},DOL={fa:1,fo:.8,fw:.8,ft:.0,fc:-.9,fj:.20,fl:-.8},FIR={fa:1,fo:.06,fw:.62,ft:0,fc:-.5,fj:0,fl:1};
var PU={rI:0,rc:1,ri:1,rp:[.35,-1,0]};
var POSES={G:G,
 // golpe: sale de la oracion sin aviso, y se queda quieto
 A1:P(Object.assign({},ESF,{hp:[.01,-.13,.20],hr:[.10,.28,0],sp:[.10,.52,0],hd:[.08,.02,0],ru:[.05,.03,1],rf:[.04,.03,1],rw:[.04,.02,1],lu:[.42,-.85,-.30],lf:[.10,-.62,.55],lw:[.10,-.60,.60],lp:[0,.6,.6],la:[.09,AY,.38],ra:[-.13,AY+.07,-.24],rr:[.62,-.45,0]},PU)),
 // y la izquierda sube desde abajo con la palma, como si empujara la lluvia de vuelta
 A2:P(Object.assign({},ESF,{hp:[0,-.05,.24],hr:[-.08,-.85,0],sp:[-.06,-.30,0],hd:[-.05,-.05,0],lu:[.06,.22,1],lf:[.0,.62,.80],lw:[.02,.97,.12],lp:[0,-.05,1],lc:.12,li:.05,la:[.09,AY,.38],ra:[-.11,AY+.06,-.16],rr:[.55,-.75,0]})),
 // la mira: la izquierda senala el punto exacto, la derecha espera atras
 M0:P(Object.assign({},FIR,{hp:[-.02,-.20,-.10],hr:[.06,-1.15,0],sp:[.06,-.15,0],hd:[.06,-.06,0],lu:[.05,.06,1],lf:[.02,.06,1],lw:[.02,.03,1],lp:[-1,-.15,0],lc:1,li:0,ru:[-.55,-.10,-.80],rf:[.18,.10,.95],rw:[.16,.06,.95],la:[.08,AY,.36],ra:[-.16,AY,-.38],rr:[0,-1.1,0]},PU,{rp:[1,-.2,0]})),
 M1:P(Object.assign({},GRI,{hp:[.02,-.27,.36],hr:[.24,.50,0],sp:[.24,.66,.04],hd:[.02,.02,0],ru:[.05,.10,1],rf:[.03,.08,1],rw:[.03,.06,1],lu:[.55,-.55,-.62],lf:[.15,-.55,-.75],lw:[.12,-.5,-.8],lp:[-.6,0,.6],lc:.3,li:.2,la:[.11,AY,.56],lk:[.12,0,1],ra:[-.15,AY+.10,-.36],rr:[.95,-.25,0]},PU)),
 // patada de lado con la pierna de adelante, sin soltar la oracion
 K0:P({hp:[-.02,-.05,-.06],hr:[.02,-1.25,.14],sp:[.02,.10,.02],hd:[.10,-.10,0],la:[.02,.80,.26],lk:[-.5,.75,.7],lr:[.1,-1.3,.7],ra:[-.03,AY,-.08],rk:[-1,0,.1],rr:[0,-1.7,0],lu:[.30,-.85,.05],lf:[.0,-.70,.6],lw:[0,-.65,.7]}),
 K1:P(Object.assign({},ESF,{hp:[-.02,-.02,.02],hr:[.0,-1.50,.62],sp:[.0,.12,.20],hd:[.06,-.04,.0],la:[.0,1.20,1.10],lk:[-.6,.8,0],lr:[0,-1.5,1.25],ra:[-.03,AY,-.08],rk:[-1,0,-.1],rr:[0,-2.0,0],lu:[.30,-.55,.62],lf:[.05,-.30,.95],lw:[.0,-.1,1],lp:[-.4,-1,0]})),
 // oracion completa
 O:P({fa:1,fo:.05,fw:.40,fc:-.45,fl:-.9,hp:[0,-.03,0],hr:[.02,-.62,0],sp:[.16,.10,0],hd:[.52,-.50,0],lI:1,lc:0,li:0,rh:[-.034,-.17,.21],lh:[.034,-.17,.21],la:[.08,AY,.06],lr:[0,-.35,0],ra:[-.09,AY,-.07],rr:[0,-.85,0]}),
 D:P(Object.assign({},DOL,{hp:[0,-.12,-.18],hr:[-.26,-.40,.08],sp:[-.36,.25,.10],hd:[-.62,.10,.15],lu:[.70,-.35,.55],lf:[.25,-.05,.95],lw:[.15,-.45,.88],lp:[-.2,-1,-.2],lc:.3,li:.2,rI:.0,ru:[-.70,-.35,.50],rf:[-.05,.20,.95],rw:[-.05,-.30,.92],rp:[.2,-1,-.2],rc:.3,ri:.2,la:[.13,AY+.07,.28],lr:[-.45,.05,0],ra:[-.17,AY,-.34],rr:[.05,-.8,0]}))};
// casi no se mueve: solo respira
function idle(t){var b=Math.sin(t*1.9),o=mix(G,G,0);o.hp=[0,-.055+b*.005,0];o.sp=[.05-b*.022,.22,0];o.hd=[.14+b*.012,-.22,0];o.lf=[-.02,-.06+b*.03,1];o.lc=.16+b*.05;return o}
// curva cerrada por claves [fase, z, y, giro del pie]
var PASO=[[0,.40,0,-.30],[.10,.24,0,.0],[.24,-.06,0,.0],[.38,-.36,.07,.75],[.50,-.50,.30,1.45],[.64,-.22,.50,1.55],[.78,.22,.40,.75],[.90,.46,.17,.05]];
function paso(u){u=u-Math.floor(u);var n=PASO.length,i=0;while(i<n-1&&PASO[i+1][0]<=u)i++;var a=PASO[(i+n-1)%n],b=PASO[i],c=PASO[(i+1)%n],d=PASO[(i+2)%n],x0=b[0],x1=i==n-1?1:c[0],t=(u-x0)/(x1-x0);
  return [1,2,3].map(function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)})}
// corre inclinado, sin soltar la oracion; la izquierda se queda atras
function run(t){var u=t*2.0,A=paso(u),B=paso(u+.5),c=Math.cos(2*Math.PI*u),PI=Math.PI;
  return P({hp:[.015*c,-.15+.032*Math.cos(4*PI*(u-.44)),0],hr:[.40,-.20*c-.05,.04*Math.sin(2*PI*u)],sp:[.20,.26*c,0],hd:[.12,-.05,0],
   la:[.065,AY+Math.max(0,A[1]),A[0]],ra:[-.065,AY+Math.max(0,B[1]),B[0]],lk:[.06,.1,1],rk:[-.06,.1,1],lr:[A[2],.05,0],rr:[B[2],-.05,0],
   lu:[.38,-.62+.05*c,-.68-.12*c],lf:[.20,-.52-.06*c,-.80],lw:[.16,-.38,-.88],lp:[-.5,-.6,.3],lc:.14,li:.05})}
// claves: [tiempo, pose, resorte]; el resorte da el rebote y el peso
var ACT={golpe:[[.17,"A1",95],[.40,"A2",62],[1.0,"G",11]],mira:[[.62,"M0",26],[1.0,"M1",100],[1.55,"G",10]],patada:[[.12,"K0",48],[.42,"K1",90],[.60,"K0",22],[1.0,"G",11]],orar:[[2.8,"O",8],[3.4,"G",9]],golpeado:[[.20,"D",60],[.75,"G",11]]};
function Player(rig){this.rig=rig;this.x=null;this.v=null;this.t=0;this.a=null;this.at=0;this.corre=false}
Player.prototype.hacer=function(n){this.a=n;this.at=0};
Player.prototype.step=function(dt){this.t+=dt;var tg=null,k=20,z=.88;if(this.a){this.at+=dt;var L=ACT[this.a];for(var i=0;i<L.length;i++)if(this.at<L[i][0]){tg=POSES[L[i][1]];k=L[i][2];break}if(!tg)this.a=null}
  if(!tg){tg=this.corre?run(this.t):idle(this.t);k=this.corre?30:11}
  if(!this.x){this.x=mix(tg,tg,0);this.v=mix(tg,tg,0);for(var q in this.v)this.v[q]=typeof this.v[q]=="number"?0:this.v[q].map(function(){return 0})}
  var n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,x=this.x,v=this.v,run_=this.corre&&!this.a;
  for(var key in tg){var foot=/^(la|ra|lr|rr)$/.test(key),kk=run_&&foot?70:k,zz=foot?1:z,g=tg[key];
    if(typeof g=="number"){for(i=0;i<n;i++){v[key]+=((g-x[key])*kk*kk-2*zz*kk*v[key])*h;x[key]+=v[key]*h}}
    else for(var j=0;j<g.length;j++){var X=x[key][j],Ve=v[key][j];for(i=0;i<n;i++){Ve+=((g[j]-X)*kk*kk-2*zz*kk*Ve)*h;X+=Ve*h}x[key][j]=X;v[key][j]=Ve}}
  if(this.a=="orar"){var fo=x.fo,m=Math.sin(this.t*9)*Math.sin(this.t*3.7+1);x.fo=fo+.16*Math.max(0,m);this.rig.apply(x);x.fo=fo}else this.rig.apply(x);this.rig.cuffs(dt)};
// cara pintada en vivo sobre dos calcomanias: la boca y la mira del lente
function Cara(root,mat){var s=this;s.m={};root.traverse(function(o){if(o.isMesh&&(o.material.name=="boca"||o.material.name=="lente"))s.m[o.material.name]=o});if(!s.m.boca)return;
  function mk(o,w,h){var c=document.createElement("canvas");c.width=w;c.height=h;var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;var m0=o.material.map;if(m0){t.offset.copy(m0.offset);t.repeat.copy(m0.repeat)} // gltfpack guarda las uv con escala
    o.material=mat(t);o.renderOrder=2;return {c:c,g:c.getContext("2d"),t:t,o:o,k:""}}
  s.b=mk(s.m.boca,400,240);s.l=mk(s.m.lente,224,164)}
// en metros del modelo -> pixeles de la boca (4000 px por metro)
Cara.prototype.pinta=function(P){if(!this.b)return;var B=this.b,g=B.g,k=[P.fa,P.fo,P.fw,P.ft,P.fc].map(function(x){return x.toFixed(2)}).join();
  if(k!=B.k){B.k=k;B.t.needsUpdate=true;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,400,240);var a=Math.max(0,Math.min(1,P.fa*1.6));B.o.visible=a>.02;if(a>.02){g.globalAlpha=a;g.translate(200,106);
    var o=Math.max(0,P.fo),w=70+62*P.fw,h=5+66*o,c=P.fc*20,top=-6-10*o,q;
    // borra la boca de siempre
    g.save();g.filter="blur(5px)";g.fillStyle=this.piel||"#c98a6e";g.beginPath();g.ellipse(0,10,112,38,0,0,7);g.fill();g.beginPath();g.ellipse(0,26+18*o,70,30,0,0,7);g.fill();g.restore();
    // surcos de la mejilla
    if(o>.2){g.save();g.filter="blur(2.5px)";g.strokeStyle="rgba(96,42,30,"+Math.min(.75,o*1.4)+")";g.lineWidth=7;g.lineCap="round";[-1,1].forEach(function(s){g.beginPath();g.moveTo(s*92,-62);g.quadraticCurveTo(s*(w+52),-30,s*(w+40),22+20*o);g.stroke()});g.restore()}
    function boca(d){var W=w+d,T=top-d,Bt=top+h+d;g.beginPath();g.moveTo(-W,top+h*.35-c);g.bezierCurveTo(-W*.62,T-3,-W*.25,T-5,0,T+2);g.bezierCurveTo(W*.25,T-5,W*.62,T-3,W,top+h*.35-c);g.bezierCurveTo(W*.72,Bt+3,W*.35,Bt+6,0,Bt+5);g.bezierCurveTo(-W*.35,Bt+6,-W*.72,Bt+3,-W,top+h*.35-c);g.closePath()}
    g.fillStyle="#a4513f";boca(9);g.fill();g.fillStyle="#2a0b10";boca(1);g.fill();
    if(o>.12&&(P.ft>.4||o>.34)){g.save();boca(-1);g.clip();g.fillStyle="#fff6e8";if(P.ft>.4){g.fillRect(-160,top-20,320,h+44);g.fillStyle="#3a1216";g.fillRect(-160,top+h*.50-2,320,5);g.fillRect(-1.5,top-10,3,h+20);for(q=1;q<5;q++){g.fillRect(q*27-1,top-10,2.5,h+20);g.fillRect(-q*27-1,top-10,2.5,h+20)}}
      else{g.beginPath();g.ellipse(0,top-2,w*.86,15+7*o,0,0,7);g.fill();g.fillStyle="#b8433f";g.beginPath();g.ellipse(0,top+h+10,w*.62,h*.42,0,0,7);g.fill()}g.restore()}
    g.globalAlpha=1}}
  // la mira: siempre derecha y quieta; solo cambia cuanto brilla
  var L=this.l,f=P.fl,kl=f.toFixed(2);if(kl!=L.k){L.k=kl;L.t.needsUpdate=true;g=L.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,224,164);L.o.visible=Math.abs(f)>.02;
    if(f<0){g.fillStyle="rgba(26,27,29,"+Math.min(.85,-f)+")";g.fillRect(8,6,208,146)}
    else if(f>.02){g.translate(110,85);g.lineCap="round";function X(col,lw){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(0,0,57,0,7);g.moveTo(-88,0);g.lineTo(88,0);g.moveTo(0,-72);g.lineTo(0,66);g.stroke()}f=Math.min(1,f);X("rgba(120,0,0,"+f*.55+")",26);X("rgba(255,22,16,"+f+")",13)}}};
window.Pose={Cara:Cara,Rig:Rig,Player:Player,mix:mix,idle:idle,run:run,ACT:ACT,POSES:POSES};
})();
