// Peleadores 3D pintados en acuarela dentro de la pelea. Cada uno se pinta en su propio cuadro (LADO unidades del mundo) y pelea.js lo pega en su sitio.
// Las poses salen de los tiempos de pelea.js: propias de rainn (Pose.POSES y las de aqui) o traducidas de las figuras 2D (plano()).
(function(){
if(!window.THREE||!window.Pose||/2d/.test(location.search))return;
var D=Math.PI/180,LADO=470,CY=104,U=114,N=innerWidth*(devicePixelRatio||1)>1500?768:600,V3=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler;
var gl=document.createElement("canvas"),R;try{R=new THREE.WebGLRenderer({canvas:gl,alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true})}catch(e){return}
R.setPixelRatio(1);R.autoClear=false;
var scene=new THREE.Scene(),FOV=20,H=LADO/U,dist=H/2/Math.tan(FOV*D/2),cam=new THREE.PerspectiveCamera(FOV,1,dist-3,dist+3);cam.position.set(0,CY/U,dist);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a8d8,.95));var key=new THREE.DirectionalLight(0xfff4e2,1.05);key.position.set(3,4,4);scene.add(key);var rim=new THREE.DirectionalLight(0x9fb8ff,.6);rim.position.set(-4,2,-3);scene.add(rim);
var nmat=new THREE.MeshNormalMaterial({skinning:true});
function noiseTex(){var N=512,d=new Uint8Array(N*N*4);
  function lay(s,o,ch){var acc=new Float32Array(N*N),amp=1,t=0;for(var k=0;k<o;k++){var c=Math.max(2,Math.round(N/(s/Math.pow(2,k)))),g=new Float32Array(c*c);for(var i=0;i<c*c;i++)g[i]=Math.random();
      for(var y=0;y<N;y++)for(var x=0;x<N;x++){var fx=x/N*c,fy=y/N*c,x0=fx|0,y0=fy|0,u=fx-x0,v=fy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);var x1=(x0+1)%c,y1=(y0+1)%c;
        acc[y*N+x]+=amp*((g[y0*c+x0]*(1-u)+g[y0*c+x1]*u)*(1-v)+(g[y1*c+x0]*(1-u)+g[y1*c+x1]*u)*v)}t+=amp;amp*=.55}
    for(i=0;i<N*N;i++)d[i*4+ch]=255*Math.min(1,Math.max(0,(acc[i]/t-.5)*1.5+.5))}
  lay(170,5,0);lay(48,4,1);lay(4,2,2);lay(90,5,3);
  var t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

var VS="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
var FS=["precision highp float;varying vec2 v;uniform sampler2D tC,tN,tR;uniform vec2 px,hc,hd;uniform float flash,smear,seed,modo,rojo,calor;",
"vec4 nz(vec2 p){return texture2D(tR,p);}",
"float ed(sampler2D t,vec2 p,vec2 d){vec3 a=texture2D(t,p+vec2(d.x,0.)).rgb-texture2D(t,p-vec2(d.x,0.)).rgb,b=texture2D(t,p+vec2(0.,d.y)).rgb-texture2D(t,p-vec2(0.,d.y)).rgb;return sqrt(dot(a,a)+dot(b,b));}",
"vec3 kuwa(vec2 p,vec2 d){vec3 best=vec3(0.);float bv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),m2=vec3(0.);float n=0.;",
" for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 c=texture2D(tC,p+s*vec2(float(i),float(j))*d);if(c.a<.5)continue;c.rgb=clamp(c.rgb,0.,1.);m+=c.rgb;m2+=c.rgb*c.rgb;n+=1.;}",
" if(n<1.)continue;m/=n;m2=m2/n-m*m;float w=m2.r+m2.g+m2.b+(16.-n)*.004;if(w<bv){bv=w;best=m;}}return best;}",
"float msk(vec2 p,float r){float s=0.;for(int i=0;i<12;i++){float a=float(i)*.5236+.2;float k=mod(float(i),2.)<.5?1.:.5;s+=texture2D(tC,p+vec2(cos(a),sin(a))*r*k*px).a;}return s/12.;}",
"void main(){vec4 n=nz(v*1.5),n2=nz(v*4.2+.31),f=nz(v*5.2);float g=f.b;",
" vec2 w=(vec2(n2.g,n2.a)-.5)*.0052+(vec2(f.g,f.a)-.5)*.0012;vec2 p=v+w;",
// el golpe arrastra la pintura del cuerpo hacia donde sale volando
" vec2 rq=v-hc;float al=dot(rq,hd),pe=dot(rq,vec2(-hd.y,hd.x));float st=nz(vec2(al*.14+seed,pe*1.2+seed)).g;st=pow(clamp(st*1.3,0.,1.),2.4);",
" float zone=exp(-pe*pe*42.)*smoothstep(-.12,.10,al);p-=hd*smear*zone*(.10+st*1.35);p+=vec2(-hd.y,hd.x)*smear*zone*(n2.r-.5)*.35;",
" float m=texture2D(tC,p).a,m1=msk(p,3.),m3=msk(p,11.);float a=smoothstep(.35,.65,mix(m,m1,.5));if(a<.002){gl_FragColor=vec4(0.);return;}",
" vec3 c0=clamp(texture2D(tC,p).rgb/max(m,.3),0.,1.);vec3 c=mix(kuwa(p,px*1.1),c0,.42*m);float rj=smoothstep(.05,.16,c0.r-max(c0.g,c0.b)*2.2)*m;c=mix(c,vec3(.80,.012,.012),rj*smoothstep(.25,.05,c0.g+c0.b));c=pow(max(c,0.),vec3(.4545));",
" float bl=smoothstep(.42,.66,min(c.r,min(c.g,c.b)))*smoothstep(.30,.12,c.r-c.b);c=mix(c,vec3(.93,.13,.15)*(.35+.75*dot(c,vec3(.33))),bl*rojo);",
" if(modo>1.5){float s=pow(clamp(st*1.5,0.,1.),1.5)*smoothstep(.0,.2,al)*(.35+.65*n.r)*a*exp(-pe*pe*30.);float w2=smoothstep(.45,.8,min(c.r,min(c.g,c.b)));vec3 k=mix(c,mix(vec3(.10,.52,.96),vec3(.9,.12,.12),rojo),w2*.9);k=mix(k,vec3(.30,.22,.55),1.-smoothstep(.15,.45,dot(k,vec3(.33))));k=mix(vec3(dot(k,vec3(.33))),k,1.5);k=clamp(k,.02,1.);gl_FragColor=vec4(k*s,s);return;}",
" float L=dot(c,vec3(.299,.587,.114));if(modo>.5){float t=smoothstep(.40,.46,L+.05*(g-.5));vec3 k=vec3(mix(.02,1.,t));k=mix(k,vec3(.9,.04,.08),rj);k*=1.-smoothstep(.16,.32,1.-msk(p,6.));gl_FragColor=vec4(k*a,a);return;}",
" float l=L+.09*(n.r-.5)+.05*(n2.g-.5),s=0.;for(int k=1;k<6;k++){float t=float(k)/6.;s+=smoothstep(t-.028,t+.028,l)/6.;}",
" c*=clamp((s+.10)/(L+.06),.62,1.5);c=mix(vec3(dot(c,vec3(.33))),c,1.28);c=clamp(c,0.02,1.);c=pow(c,vec3(.80));float dk=1.-smoothstep(.16,.52,dot(c,vec3(.33)));c=mix(c,vec3(.17,.12,.34)+(dot(c,vec3(.33))-.2)*vec3(1.15,.95,1.25),dk*.72);c=clamp(c,.02,1.);",
" float en=clamp(ed(tN,p,px*1.2)*.55-.10,0.,1.),ec=clamp(ed(tC,p,px*1.2)*1.1-.04,0.,1.),inn=clamp(1.-m3,0.,1.)*a;",
" float d=.92+.75*en+.75*ec+1.15*inn+(1.-.45*dk)*(n.r-.5)+(.45-.33*dk)*(g-.5);vec3 T=pow(c,vec3(max(d,.2)));T+=(1.-T)*smoothstep(.66,.80,n.a)*.22;",
" T=mix(T,vec3(1.),clamp(exp(-dot(v-hc,v-hc)*60.)*flash*(.55+n2.g*.8),0.,.9));T=mix(T,vec3(1.),calor);",
" vec3 o=vec3(.988,.976,.952)*T;gl_FragColor=vec4(o*a,a);}"].join("\n");
var U0={tC:{value:null},tN:{value:null},tR:{value:noiseTex()},px:{value:new THREE.Vector2()},hc:{value:new THREE.Vector2(.5,.5)},hd:{value:new THREE.Vector2(1,0)},flash:{value:0},smear:{value:0},seed:{value:0},modo:{value:0},rojo:{value:0},calor:{value:0}};
var qs=new THREE.Scene(),qc=new THREE.Camera();qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:U0,depthTest:false,depthWrite:false,blending:THREE.NoBlending})));
var RTc,RTn;function talla(n){N=n;R.setSize(n,n,false);[RTc,RTn].forEach(function(t){t&&t.dispose()});var o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType};RTc=new THREE.WebGLRenderTarget(n,n,o);RTn=new THREE.WebGLRenderTarget(n,n,o);U0.tC.value=RTc.texture;U0.tN.value=RTn.texture;U0.px.value.set(1/n,1/n)}
talla(N);

/* ───── poses ───── */
var mix=Pose.mix,PO=Pose.POSES,G=PO.G,AY=.115,dim=null;
function con(){return Object.assign.apply(null,[{}].concat([].slice.call(arguments)))}
var ESF={fa:1,fo:.42,fw:.95,ft:1,fc:-.1,fj:.03,fl:.6},GRI={fa:1,fo:1,fw:.72,ft:0,fc:-.1,fj:.26,fl:1},DOL={fa:1,fo:.8,fw:.8,ft:0,fc:-.9,fj:.2,fl:-.8},FIR={fa:1,fo:.06,fw:.62,ft:0,fc:-.5,fj:0,fl:1};
function eu(q){var e=new E().setFromQuaternion(q,"YXZ");return [e.x,e.y,e.z]}
function rx(a){return new Q().setFromAxisAngle(new V3(1,0,0),a)}function ry(a){return new Q().setFromAxisAngle(new V3(0,1,0),a)}
// figura 2D -> 3D. q = angulos de pelea.js, o = {y: giro de cadera, t: torsion del pecho, or: mano derecha en oracion, c: puno, bola}
function plano(q,o){o=o||{};var hk=o.hk||0,le=q[0]*D,y=o.y===undefined?-.55:o.y,t=o.t||0,hq=rx(le*.5).multiply(ry(y)),tot=rx(le).multiply(ry(y+t)),sp=hq.clone().invert().multiply(tot),fl=Math.max(0,Math.min(1,-q[10]/90));
  function di(a,x){return [x,-Math.cos(a*D),Math.sin(a*D)]}function pie(S,a,b,x){var O=dim[S].clone().applyQuaternion(hq),d=di(a,0),e=di(b,0);return [O.x*.6+x,O.y+d[1]*dim.L1+e[1]*dim.L2,O.z+d[2]*dim.L1+e[2]*dim.L2]}
  var A=pie("l",q[6],q[7],.05),B=pie("r",q[8],q[9],-.05),low=Math.min(A[1],B[1]),hy=(AY-low)*(1-fl)+.17*fl;hy=hy*(1-hk)+(o.bola?.56:.92)*hk;A[1]+=hy;B[1]+=hy;
  function br(a,s){var k=Math.abs(a)<45?.30:.12;return di(a,s*k)}function pr(a){return -a*D*(Math.abs(a)>55?.85:.35)}
  var c=o.c===undefined?.9:o.c,r=con(G,{hp:[0,hy-dim.h.y,-dim.h.z],hr:eu(hq),sp:eu(sp),hd:[(q[0]+q[1])*D*.75+.05,-.22,0],
    lu:br(q[2],1),lf:di(q[3],.02),lw:di(q[3],0),lp:[-1,-.2,0],lc:c,li:c,ru:br(q[4],-1),rf:di(q[5],-.02),rw:di(q[5],0),rp:[1,-.2,0],rc:c,ri:c,rI:o.or?1:0,
    la:A,lk:con2(di(q[6],.08)),lr:[pr(q[7]),-.1,0],ra:B,rk:con2(di(q[8],-.10)),rr:[pr(q[9]),-.35,0]},o.cara||{});return r}
function con2(d){return [d[0],d[1]+.05,d[2]+.30]}
// propias de rainn: una mano pega, la otra sigue orando
var PU={rI:0,rc:1,ri:1,rp:[.35,-1,0]};
var RN={
 j0:con(G,{hp:[0,-.08,-.03],hr:[.02,-.95,0],lu:[.22,-.75,.1],lf:[0,.2,1],lw:[0,.2,1],lc:.9,li:.9,lp:[-1,0,0]}),
 j1:con(G,ESF,{hp:[.01,-.09,.13],hr:[.10,-1.15,0],sp:[.08,-.22,0],hd:[.06,-.10,0],lu:[.03,.05,1],lf:[.0,.05,1],lw:[0,.04,1],lp:[-.4,-1,0],lc:1,li:1,la:[.08,AY,.34],ra:[-.12,AY+.04,-.24],rr:[.35,-.9,0]}),
 c0:con(G,{hp:[0,-.10,.06],hr:[.06,-1.1,0],sp:[.06,-.35,0]},PU,{ru:[-.35,-.5,-.7],rf:[.1,.2,.95],rw:[.1,.2,.95]}),
 hook:PO.A1,k0:PO.K0,k1:PO.K1,ft:PO.K1,aim:PO.M0,fs1:PO.M1,pray:PO.O,win:PO.O,hit:PO.D,
 u1:con(PO.A2,{hp:[0,.0,.10],lu:[.05,.92,.45],lf:[0,.99,.10],lw:[0,.8,.5],lp:[0,.2,1],sp:[-.22,-.2,0],hd:[-.45,-.1,0]}),
 up:con(G,{hd:[-.4,-.2,0],lu:[.15,.6,.7],lf:[0,.95,.3],lw:[0,.7,.7]}),
};
var ORA="w1 w2 jump fall crouch squat land dt da na nk0 nk1 nk2 nk3 nk4 ua uk ba jd block spot ledge0 roll tuck fix surf".split(" "),ABI="reach hold agr ahold surf cloud lift help ledge fall jump fix slip agd up".split(" ");
var GIR={reach:.25,push:0,fs1:.5,ko1:.6,da:.4,fa1:.4,sp1:.5,lazo:.5,ba:-.6,j1:-.1,c1:.6,ko0:-.6,fs0:-.6,sp0:-.4,fa0:-.4,nk2:.5,hook:.5};
var FIN="j1 j2 c1 k1 ft dt da u1 fs1 us1 ds1 na fa1 ba ua dr push hook nk1 nk2 nk4 uk sp1 dk splash head lazo ko1 slam sup lift agr reach".split(" "),setF={};FIN.forEach(function(n){setF[n]=1});
var DOLOR={hit:1,gut:1,fly:1,down:1,agd:1,slip:1},memo={};
function pose(f,n,T,P2,P,ph,tick){var ra=f.id==="rainn",t=tick/60;
  if(ra){if(f.st==="run")return Pose.run(ph/(2*Math.PI)/2);if(f.st==="turn")return plano([-20,14,70,110,-20,60,64,22,8,-26,0],{or:1});if(n==="idle"&&f.st!=="walk"){var r=Pose.idle(t);return r}if(RN[n]&&!(f.gr===null&&n!=="u1"&&n!=="k1"&&n!=="hit"))return RN[n]}
  var hk=f.gr===null||f.st==="ledge"?1:0,bola=f.st==="roll"&&f.t<16||f.st==="adodge"||f.mv&&f.mv.roll&&f.t<20,k=(ra?"r":"j")+n+hk+(bola?"b":"");if(!T&&memo[k])return memo[k];
  var hv=f.mv&&f.mv.heavy,o={hk:hk,bola:bola,or:ra&&ORA.indexOf(n)>=0,c:ABI.indexOf(n)>=0?.12:.95,t:GIR[n]||0,cara:DOLOR[n]?DOL:setF[n]?(hv?GRI:ESF):/ko0|fs0|sp0|aimu|aimd|us1/.test(n)?FIR:{}};
  if(n==="down")o.y=-1.1;var x=plano(T||P[n]||P.idle,o);if(!T)memo[k]=x;return x}
var TMP=["la","ra","lr","rr"];
function cero(o){var z={};for(var k in o)z[k]=typeof o[k]=="number"?0:o[k].map(function(){return 0});return z}
/* un paso de 1/60. Golpear = llegar de una; sostener = seguir empujando un poco; volver = suave y con peso */
function paso(f,n,T,P,tick){var s=f.p3||(f.p3={n:"",e:0}),tg=pose(f,n,T,null,P,f.ph,tick);if(n!==s.n){s.n=n;s.e=0;s.or=s.x?mix(s.x,s.x,0):tg}s.e++;
  if(!s.x){s.x=mix(tg,tg,0);s.v=cero(tg)}s.o=mix(s.x,s.x,0);
  var golpe=setF[n]&&f.st==="atk",imp=f.st==="hit"&&f.t<=1,x=s.x,v=s.v,w=golpe?(s.e<3?150:70):f.st==="run"?48:f.st==="atk"?(s.e<4?46:17):f.st==="hit"?60:f.st==="air"?20:f.st==="land"||f.st==="squat"?60:f.st==="idle"?13:26,z=golpe?.95:f.st==="idle"?.82:.9,h=1/360;
  for(var q in tg){var g=tg[q],kk=w*(f.st==="run"&&TMP.indexOf(q)>=0?1.6:1);if(typeof g=="number"){if(imp){x[q]=g;v[q]=0;continue}for(var i=0;i<6;i++){v[q]+=((g-x[q])*kk*kk-2*z*kk*v[q])*h;v[q]*=1;x[q]+=v[q]*h}}
    else for(var j=0;j<3;j++){if(imp){x[q][j]=g[j];v[q][j]=0;continue}var X=x[q][j],Y=v[q][j];for(i=0;i<6;i++){Y+=((g[j]-X)*kk*kk-2*z*kk*Y)*h;X+=Y*h}x[q][j]=X;v[q][j]=Y}}
  if(s.F)s.st++}
function quieto(f){f.p3.o=mix(f.p3.x,f.p3.x,0)}
// al conectar, el que pega queda en su pose completa y el que recibe reacciona en el mismo cuadro
function impacto(f,n,P,tick,golpe){var tg=pose(f,n,null,null,P,f.ph,tick),s=f.p3;if(!s||!s.x)return;s.o=mix(tg,tg,0);s.x=mix(tg,tg,0);s.v=cero(tg);s.n=n;s.e=3;if(golpe){s.F=golpe.F;s.st=0;s.hx=golpe.x;s.hy=golpe.y;s.dx=golpe.dx;s.dy=golpe.dy;s.sd=Math.random();s.huella=1}}

/* ───── modelos ───── */
var M=[],listo=false;
function arma(m){m.updateMatrixWorld(true);var tilt=new THREE.Group(),yaw=new THREE.Group();tilt.add(yaw);yaw.add(m);tilt.visible=false;
  m.traverse(function(o){if(o.isMesh){o.frustumCulled=false;if(!/boca|lente/.test(o.material.name)){var t=o.material.map;if(t)t.encoding=THREE.sRGBEncoding;o.material=new THREE.MeshLambertMaterial({map:t,skinning:true})}}});
  scene.add(tilt);var rig=new Pose.Rig(m);
  rig.cara=new Pose.Cara(m,function(t){return new THREE.MeshLambertMaterial({map:t,skinning:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor})});
  if(!dim){var b=rig.b,h=b.Hips.p;dim={h:h.clone(),l:b.LeftUpLeg.p.clone().sub(h),r:b.RightUpLeg.p.clone().sub(h),L1:rig.len("LeftUpLeg","LeftLeg"),L2:rig.len("LeftLeg","LeftFoot")}}
  return {tilt:tilt,yaw:yaw,m:m,rig:rig}}
fetch("acuarela3d/modelo.json").then(function(r){return r.text()}).then(function(tx){var l=new THREE.GLTFLoader();l.setMeshoptDecoder(window.MeshoptDecoder);return [0,1].reduce(function(p){return p.then(function(){return new Promise(function(ok,no){l.parse(tx,"",function(g){M.push(arma(g.scene));ok()},no)})})},Promise.resolve())}).then(function(){listo=P3D.listo=true}).catch(function(e){console.warn("sin 3D:",e.message)});

var tv=new V3();
function punta(r,n){r.b[n].o.getWorldPosition(tv);return [tv.x*U,-tv.y*U]}
/* pinta al peleador i en el cuadro. o = {a: entre pasos, rot, piv, modo, dt} */
function pinta(f,i,o){var k=M[i],s=f.p3;if(!s||!s.x)return false;M.forEach(function(q,j){q.tilt.visible=j===i});var x=o.a<1&&s.o?mix(s.o,s.x,o.a):s.x;
  k.rig.apply(x);if(o.dt>0)k.rig.cuffs(o.dt);var pv=o.bola?.63:dim.h.y+x.hp[1];k.tilt.position.set(0,pv,0);k.tilt.rotation.z=-o.rot*D;k.yaw.position.set(0,-pv,0);k.yaw.rotation.y=Math.PI/2-.22-o.giro;k.tilt.updateMatrixWorld(true);
  f.p3.h={lh:punta(k.rig,"LeftHand_End"),rh:punta(k.rig,"RightHand_End"),lf:punta(k.rig,"LeftToeBase"),rf:punta(k.rig,"RightToeBase")};
  R.setClearColor(0,0);R.setRenderTarget(RTc);R.clear();R.render(scene,cam);scene.overrideMaterial=nmat;R.setRenderTarget(RTn);R.clear();R.render(scene,cam);scene.overrideMaterial=null;
  var e=s.F?(s.st+1)/60:9,ri=Math.exp(-e*5.5)*Math.cos(e*11),F=s.F||0;U0.hc.value.set(s.hx===undefined?.5:s.hx,s.hy===undefined?.5:s.hy);U0.hd.value.set(s.dx||1,s.dy||0);U0.seed.value=s.sd||0;U0.smear.value=o.modo?0:Math.max(-.012,ri)*.065*Math.min(1.25,F);U0.flash.value=o.modo?0:Math.exp(-e*3)*Math.min(1,F);U0.modo.value=o.modo||0;U0.rojo.value=f.id==="jd"?1:0;U0.calor.value=o.blanco||0;
  R.setRenderTarget(null);R.clear();R.render(qs,qc);return true}
// la pintura que se le sale: hilos de su propio color, se queda en el papel un rato
function huella(){var c=document.createElement("canvas");c.width=c.height=384;U0.modo.value=2;var s=U0.smear.value;U0.smear.value=.13+.07*Math.min(1.6,U0.flash.value+.4);R.setRenderTarget(null);R.clear();R.render(qs,qc);c.getContext("2d").drawImage(gl,0,0,384,384);U0.smear.value=s;return c}
var P3D=window.P3D={listo:false,quieto:quieto,LADO:LADO,CY:CY,lienzo:gl,paso:paso,impacto:impacto,pinta:pinta,huella:huella,talla:talla,get N(){return N},golpes:setF,M:M};
})();
