// Modelo 3D real pintado en acuarela en vivo (rainn). Lo blanco suelta el azul de su agua: en papel blanco no se veria.
(function(){
var $=function(i){return document.getElementById(i)},cv=$("c"),msg=$("msg");
var R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:/shot/.test(location.search)});
R.setPixelRatio(1);R.autoClear=false;
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.8,14);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a8d8,.95));
var key=new THREE.DirectionalLight(0xfff4e2,1.05);key.position.set(3,4,4);scene.add(key);
var rim=new THREE.DirectionalLight(0x9fb8ff,.6);rim.position.set(-4,2,-3);scene.add(rim);
var body=new THREE.Group();scene.add(body);
var nmat=new THREE.MeshNormalMaterial({skinning:true});

// --- texturas de ruido (papel, aguadas)
function noiseTex(){var N=512,d=new Uint8Array(N*N*4);
  function lay(s,o,ch){var acc=new Float32Array(N*N),amp=1,t=0;for(var k=0;k<o;k++){var c=Math.max(2,Math.round(N/(s/Math.pow(2,k)))),g=new Float32Array(c*c);for(var i=0;i<c*c;i++)g[i]=Math.random();
      for(var y=0;y<N;y++)for(var x=0;x<N;x++){var fx=x/N*c,fy=y/N*c,x0=fx|0,y0=fy|0,u=fx-x0,v=fy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);var x1=(x0+1)%c,y1=(y0+1)%c;
        acc[y*N+x]+=amp*((g[y0*c+x0]*(1-u)+g[y0*c+x1]*u)*(1-v)+(g[y1*c+x0]*(1-u)+g[y1*c+x1]*u)*v)}t+=amp;amp*=.55}
    for(i=0;i<N*N;i++)d[i*4+ch]=255*Math.min(1,Math.max(0,(acc[i]/t-.5)*1.5+.5))}
  lay(170,5,0);lay(48,4,1);lay(4,2,2);lay(90,5,3);
  var t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

// --- la pintura del personaje: dos lienzos que se arrastran solos. V = hacia donde corre, D = color que se le salio
var VS="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
var FS=["precision highp float;varying vec2 v;uniform sampler2D tC,tN,tD,tR;uniform vec2 px;uniform float on,piso,asp,flash,smear,seed;uniform vec2 hc,hd;",
"vec4 nz(vec2 p){return texture2D(tR,p);}",
"float ed(sampler2D t,vec2 p,vec2 d){vec3 a=texture2D(t,p+vec2(d.x,0.)).rgb-texture2D(t,p-vec2(d.x,0.)).rgb,b=texture2D(t,p+vec2(0.,d.y)).rgb-texture2D(t,p-vec2(0.,d.y)).rgb;return sqrt(dot(a,a)+dot(b,b));}",
"vec3 kuwa(vec2 p,vec2 d){vec3 best=vec3(0.);float bv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),m2=vec3(0.);float n=0.;",
" for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 c=texture2D(tC,p+s*vec2(float(i),float(j))*d);if(c.a<.5)continue;c.rgb=clamp(c.rgb,0.,1.);m+=c.rgb;m2+=c.rgb*c.rgb;n+=1.;}",
" if(n<1.)continue;m/=n;m2=m2/n-m*m;float w=m2.r+m2.g+m2.b+(16.-n)*.004;if(w<bv){bv=w;best=m;}}return best;}",
"float msk(vec2 p,float r){float s=0.;for(int i=0;i<12;i++){float a=float(i)*.5236+.2;float k=mod(float(i),2.)<.5?1.:.5;s+=texture2D(tC,p+vec2(cos(a),sin(a))*r*k*px).a;}return s/12.;}",
"vec4 dy(vec2 p,float r){vec4 s=vec4(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;float k=mod(float(i),2.)<.5?1.:.5;s+=texture2D(tD,p+vec2(cos(a),sin(a))*r*k*px);}return s/12.;}",
"void main(){vec2 q=vec2(v.x*asp,v.y);vec4 n=nz(q*.95),n2=nz(q*2.7+.31),f=nz(q*3.4);float g=f.b;",
" vec3 paper=vec3(.988,.976,.952)*(1.-.075*(g-.5))*(1.-.03*(n.r-.5));",
" vec4 raw=texture2D(tC,v);if(on<.5){gl_FragColor=vec4(mix(vec3(.80,.81,.84),pow(raw.rgb,vec3(.4545)),raw.a),1.);return;}",
" vec2 w=(vec2(n2.g,n2.a)-.5)*.007+(vec2(f.g,f.a)-.5)*.0014;w.x/=asp;vec2 p=v+w;",
// lo que se le salio al personaje, ya en el papel
" vec2 wp=v+w*1.5;vec4 K=texture2D(tD,wp),K1=dy(wp,3.),K2=dy(wp,14.);vec3 o=paper;",
" float wet=smoothstep(.045,.10,K.a);if(K2.a>.004){vec3 kc=pow(clamp(K1.rgb/max(K1.a,.001),0.,1.),vec3(.4545));kc=mix(vec3(dot(kc,vec3(.33))),kc,1.45);float kk=1.-smoothstep(.12,.45,dot(kc,vec3(.33)));kc=mix(kc,vec3(.26,.17,.50),kk*.8);kc=pow(clamp(kc,.02,1.),vec3(.78));",
"  float kd=wet*(sqrt(K.a)*(.40+1.0*(n.r-.25)+(.35-.22*kk)*(g-.5))+clamp((K.a-K1.a)*2.5,0.,.6)+clamp((K.a-K2.a)*1.6,0.,.7)+.13*(1.-smoothstep(.1,.35,K.a)))+K2.a*.12*n.a*(1.-wet);",
"  o*=pow(kc,vec3(max(kd,0.)));}",
// piso: un brochazo
" float fy=1.-abs((v.y-.192-.004*sin(q.x*7.))/.030);float fl=smoothstep(.0,.12,fy*.85+(n2.a-.5)*.55-smoothstep(.30,.42,abs(v.x-.5)*asp*.75)*1.2);",
" o*=pow(vec3(.40,.41,.50),vec3(piso*fl*(.45+.5*(n.r-.3)+.25*(1.-smoothstep(.0,.5,fy)))));",
// figura
// el golpe arrastra la pintura del cuerpo: se estira en hilos hacia donde sale volando
" vec2 rq=(v-hc)*vec2(asp,1.);float al=dot(rq,hd),pe=dot(rq,vec2(-hd.y,hd.x));float st=nz(vec2(al*.10+seed,pe*.85+seed)).g;st=pow(clamp(st*1.3,0.,1.),2.4);",
" float zone=exp(-pe*pe*30.)*smoothstep(-.16,.12,al);p-=hd*vec2(1./asp,1.)*smear*zone*(.10+st*1.35);p+=vec2(-hd.y/asp,hd.x)*smear*zone*(n2.r-.5)*.35;",
" float m=texture2D(tC,p).a;float m1=msk(p,3.),m3=msk(p,13.);float a=smoothstep(.35,.65,mix(m,m1,.5));",
" if(a>.001){vec3 c0=clamp(texture2D(tC,p).rgb/max(m,.3),0.,1.);vec3 c=mix(kuwa(p,px*1.15),c0,.38*m);float rj=smoothstep(.05,.16,c0.r-max(c0.g,c0.b)*2.2)*m;c=mix(c,vec3(.80,.012,.012),rj*smoothstep(.25,.05,c0.g+c0.b));c=pow(max(c,0.),vec3(.4545));",
"  float L=dot(c,vec3(.299,.587,.114));float l=L+.09*(n.r-.5)+.05*(n2.g-.5);float s=0.;for(int k=1;k<6;k++){float t=float(k)/6.;s+=smoothstep(t-.028,t+.028,l)/6.;}",
"  c*=clamp((s+.10)/(L+.06),.62,1.5);c=mix(vec3(dot(c,vec3(.33))),c,1.28);c=clamp(c,0.02,1.);c=pow(c,vec3(.80));float dk=1.-smoothstep(.16,.52,dot(c,vec3(.33)));c=mix(c,vec3(.17,.12,.34)+(dot(c,vec3(.33))-.2)*vec3(1.15,.95,1.25),dk*.72);c=clamp(c,.02,1.);",
"  float en=clamp(ed(tN,p,px*1.2)*.55-.10,0.,1.),ec=clamp(ed(tC,p,px*1.2)*1.1-.04,0.,1.);",
"  float inn=clamp(1.-m3,0.,1.)*a;",
"  float d=.92+.75*en+.75*ec+1.15*inn+(1.-.45*dk)*(n.r-.5)+(.45-.33*dk)*(g-.5);",
"  vec3 T=pow(c,vec3(max(d,.2)));T+=(1.-T)*smoothstep(.66,.80,n.a)*.22;",
"  float hole=exp(-dot((v-hc)*vec2(asp,1.),(v-hc)*vec2(asp,1.))*42.)*flash;T=mix(T,vec3(1.),clamp(hole*(.55+n2.g*.8),0.,.85));",
"  o=mix(o,mix(o,paper,.90)*T,a);}",
" o*=1.-.10*smoothstep(.55,1.05,length((v-.5)*vec2(1.,.9))*1.35)*(.5+n.r);",
" gl_FragColor=vec4(o,1.);}"].join("\n");
var RTc,RTn,U={tC:{value:null},tN:{value:null},tD:{value:null},tR:{value:noiseTex()},px:{value:new THREE.Vector2()},on:{value:1},piso:{value:1},asp:{value:1},flash:{value:0},smear:{value:0},seed:{value:0},hc:{value:new THREE.Vector2(.5,.5)},hd:{value:new THREE.Vector2(1,0)}};
var qs=new THREE.Scene(),qc=new THREE.Camera();qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:U,depthTest:false,depthWrite:false})));

var SV="precision highp float;varying vec2 v;uniform sampler2D tV,tD,tC,tR;uniform float dt,asp,imp,inj,seed,F;uniform vec2 hc,hd;";
var ZO="vec2 rq=(v-hc)*vec2(asp,1.);float al=dot(rq,hd),pe=dot(rq,vec2(-hd.y,hd.x));float st=texture2D(tR,vec2(al*.12+seed,pe*2.3+seed)).g;";
function pass(fs,u){var m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:SV+fs,uniforms:u,depthTest:false,depthWrite:false}),sc=new THREE.Scene();sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));return sc}
var S={tV:{value:null},tD:{value:null},tC:{value:null},tR:U.tR,dt:{value:0},asp:U.asp,imp:{value:0},inj:{value:0},seed:U.seed,F:{value:1},hc:U.hc,hd:U.hd};
var pV=pass("void main(){"+ZO+"vec2 a=texture2D(tV,v).xy;vec2 V=texture2D(tV,v-a*dt*vec2(1./asp,1.)).xy*exp(-dt*3.6);float z=exp(-pe*pe*26.)*smoothstep(-.2,.05,al)*exp(-max(al,0.)*2.2);vec2 pp=vec2(-hd.y,hd.x);V+=imp*z*(hd*(.12+2.1*pow(st,2.))+pp*(pe*2.2+(texture2D(tR,v*1.7+seed).r-.5)*.9));V.y-=dt*.10*length(V);gl_FragColor=vec4(V,0.,1.);"+"}",S);
var pD=pass("void main(){"+ZO+"vec2 V=texture2D(tV,v).xy;vec4 n=texture2D(tR,v*vec2(asp,1.)*1.3);vec2 dr=vec2((n.g-.5)*.012,-.020*pow(n.a,3.));vec4 D=texture2D(tD,v-(V+dr*step(.02,texture2D(tD,v).a))*dt*vec2(1./asp,1.))*exp(-dt*.75);D=max(D-dt*.012*vec4(D.rgb/max(D.a,.01),1.),0.);vec4 c=texture2D(tC,v);float z=exp(-(pe*pe*34.+al*al*18.)/(F*F*.75));float k=clamp(inj*z*(.10+1.2*st*st),0.,1.)*c.a;float bl=smoothstep(.35,.7,min(c.r,min(c.g,c.b)));vec3 cc=mix(c.rgb,vec3(.012,.26,.95),bl*.92);D=mix(D,vec4(cc,1.),k);gl_FragColor=D;}",S);
var Va,Vb,Da,Db;
function run(sc,to){R.setRenderTarget(to);R.render(sc,qc)}
function flow(dt){S.dt.value=dt;S.tC.value=RTc.texture;S.tV.value=Va.texture;S.tD.value=Da.texture;run(pV,Vb);var t=Va;Va=Vb;Vb=t;S.imp.value=0;S.tV.value=Va.texture;run(pD,Db);t=Da;Da=Db;Db=t;U.tD.value=Da.texture}
function size(){var w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.1e6/(w*h)));k=Math.max(k,.6);w=Math.round(w*k);h=Math.round(h*k);R.setSize(w,h,false);
  if(RTc){RTc.dispose();RTn.dispose()}var o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType};RTc=new THREE.WebGLRenderTarget(w,h,o);RTn=new THREE.WebGLRenderTarget(w,h,o);
  [Va,Vb,Da,Db].forEach(function(t){t&&t.dispose()});var fh=Math.min(h,640),fw=Math.round(fh*w/h);function mk(){var t=new THREE.WebGLRenderTarget(fw,fh,Object.assign({depthBuffer:false},o));R.setRenderTarget(t);R.setClearColor(0,0);R.clear();return t}Va=mk();Vb=mk();Da=mk();Db=mk();U.tD.value=Da.texture;U.tC.value=RTc.texture;U.tN.value=RTn.texture;U.px.value.set(1/w,1/h).multiplyScalar(Math.max(1,h/900));U.asp.value=w/h;
  cam.aspect=w/h;base=6.1*Math.max(1,.95/(w/h));cam.position.set(0,-.02,base);cam.lookAt(0,-.19,0);cam.updateProjectionMatrix()}
addEventListener("resize",size);size();

// --- movimientos
var rig=null,pl=null,cola=[],mira=$("mira"),mp=null,mt=9,cerca=0,cz=0,cx=0,cy=-.19,base=6.1,tmp=new THREE.Vector3();
function hacer(n){if(!pl)return;pl.hacer(n);if(n=="mira"){rig.apply(Pose.POSES.M1);rig.root.updateMatrixWorld(true);mp=new THREE.Vector3(-.01,.12,.03);rig.b.RightHand.o.localToWorld(mp);body.worldToLocal(mp);mt=0}else mt=9}
function anima(dt){if(!pl)return;pl.step(dt);mt+=dt;
  // camara: de cuerpo entero o cerca de la cara
  var z=cerca?1:0;cz+=(z-cz)*(1-Math.exp(-dt*7));U.piso.value=Math.max(0,1-cz*2.5);rig.b.Head.o.getWorldPosition(tmp);var k=1-Math.exp(-dt*12);cx+=((cz>.01?tmp.x*cz+.05*cz:0)-cx)*k;cy+=((-.19+(tmp.y+.06+.19)*cz)-cy)*k;cam.position.set(cx,cy+.17*(1-cz)+.02,base*(1-.70*cz));cam.lookAt(cx,cy,0);cam.updateMatrixWorld();
  // la mira marca el punto exacto donde va a caer el puno: siempre derecha y quieta
  var on=mt<1.05&&mp;mira.style.opacity=on?Math.min(1,mt*7)*(mt>.85?Math.max(0,(1.05-mt)/.2):1):0;if(on){tmp.copy(mp);body.localToWorld(tmp).project(cam);mira.style.left=(tmp.x*.5+.5)*100+"%";mira.style.top=(.5-tmp.y*.5)*100+"%";var c=Math.max(0,1-mt/.58);mira.firstElementChild.firstElementChild.setAttribute("r",22+30*c*c)}}
// --- golpes
var hit=0,hd=1,yaw=Math.PI/2-.42,vy=0,auto=true,last=0,spin=0;
var F=1,ht=9,ph=0;
function golpe(f){hacer('golpeado');hd=Math.sin(yaw)>=0?-1:1;F=f;hit=1;ht=0;var a=U.asp.value,up=.12+Math.random()*.35,L=Math.hypot(1,up);U.hc.value.set(.5+(ph-hd*.05)/a,.50+Math.random()*.2);U.hd.value.set(hd/L,up/L);U.seed.value=Math.random();S.imp.value=1.15*f;spin+=hd*.25*f}
function boton(i,f){$(i).onclick=function(){auto=false;f()}}
function correr(v){if(pl)pl.corre=v;$("r").textContent=v?"Parar":"Correr"}
boton("r",function(){correr(!pl.corre)});boton("j",function(){hacer("golpe")});boton("m",function(){hacer("mira")});boton("o",function(){hacer("orar")});boton("z",function(){cerca=!cerca;$("z").textContent=cerca?"Ver cuerpo entero":"Ver la cara"});boton("k",function(){hacer("patada")});boton("f",function(){golpe(1.2)});
$("t").onclick=function(){U.on.value=1-U.on.value;this.textContent=U.on.value?"Ver el 3D sin pintar":"Ver en acuarela"};
var drag=null;cv.onpointerdown=function(e){drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=function(e){if(drag!=null){yaw+=(e.clientX-drag)*.01;drag=e.clientX;msg.textContent=""}};cv.onpointerup=cv.onpointercancel=function(){drag=null};

var ready=false,l=new THREE.GLTFLoader();l.setMeshoptDecoder(window.MeshoptDecoder);
l.load("modelo.json",function(g){var m=g.scene;m.updateMatrixWorld(true);var b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=2.1/s.y,h=new THREE.Group();h.add(m);m.position.sub(c);h.scale.setScalar(k);
  m.traverse(function(o){if(o.isMesh&&!/boca|lente/.test(o.material.name)){var t=o.material.map;if(t)t.encoding=THREE.sRGBEncoding;o.material=new THREE.MeshLambertMaterial({map:t,skinning:true});o.frustumCulled=false}});
  body.add(h);rig=new Pose.Rig(m);m.traverse(function(o){if(o.isMesh)o.frustumCulled=false});
  // la calcomania no toca el canal alfa: ese canal es la silueta del personaje
  rig.cara=new Pose.Cara(m,function(t){return new THREE.MeshLambertMaterial({map:t,skinning:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor})});pl=new Pose.Player(rig);ready=true;msg.textContent="Arrástralo para girarlo";},undefined,function(e){msg.textContent="No se pudo cargar el modelo.";console.error(e)});

function draw3d(){R.setClearColor(0,0);R.setRenderTarget(RTc);R.clear();R.render(scene,cam);
  scene.overrideMaterial=nmat;R.setRenderTarget(RTn);R.clear();R.render(scene,cam);scene.overrideMaterial=null}
function render(){R.setRenderTarget(null);R.clear();R.render(qs,qc)}
var T0=0,clk=0;
function step(dt){clk+=dt;anima(dt);ht+=dt;
  // el cuerpo sale empujado y vuelve; la pintura se estira y rebota
  var e=Math.exp(-ht*5)*Math.min(1,ht/.05),b=Math.exp(-ht*6.5)*Math.cos(ht*15);spin*=Math.exp(-dt*4);
  body.rotation.y=yaw+spin;body.rotation.z=-hd*e*.12*F;body.position.x=hd*e*.30*F;body.position.y=e*.10*F;body.scale.set(1+e*.07,1-e*.08,1+e*.07);
  U.smear.value=Math.max(-.02,b)*.24*Math.min(1.35,F)*Math.min(1,ht/.03);U.flash.value=Math.exp(-ht*1.6)*Math.min(1,F);
  S.inj.value=ht<.13?.55*Math.min(1.5,F):0;S.F.value=F;
  if(auto&&ready&&clk-last>(pl.a=="orar"?3.6:2)){last=clk;var g=cola.shift();if(!g){cola=["golpe","patada","mira","pega","corre","corre","para","orar"];g=cola.shift()}
    if(g=="corre")correr(true);else if(g=="para")correr(false);else if(g=="pega")golpe(1.2);else hacer(g)}
  draw3d();flow(dt)}
function loop(t){requestAnimationFrame(loop);var dt=Math.min(.05,(t-T0)/1000||0);T0=t;step(dt);render()}
if(!/shot/.test(location.search))requestAnimationFrame(loop);
window.__a={step:step,render:render,golpe:golpe,hacer:hacer,correr:correr,U:U,set:function(y){yaw=y},manual:function(){auto=false},ready:function(){return ready}};
})();
