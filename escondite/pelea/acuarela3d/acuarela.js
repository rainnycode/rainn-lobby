// Modelo 3D real pintado en acuarela en vivo. Prueba con JustDiego (el unico modelo de pie que ya existe).
(function(){
var $=function(i){return document.getElementById(i)},cv=$("c"),msg=$("msg");
var R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:/shot/.test(location.search)});
R.setPixelRatio(1);R.autoClear=false;
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,50);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a8d8,.95));
var key=new THREE.DirectionalLight(0xfff4e2,1.05);key.position.set(3,4,4);scene.add(key);
var rim=new THREE.DirectionalLight(0x9fb8ff,.6);rim.position.set(-4,2,-3);scene.add(rim);
var body=new THREE.Group();scene.add(body);
var nmat=new THREE.MeshNormalMaterial();

// --- cinta de agua / fuego: geometria 3D de verdad
function ribbon(pts,rad,col){
  var c=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2])})),n=90,m=14,g=new THREE.TubeGeometry(c,n,1,m,false),p=g.attributes.position,v=new THREE.Vector3();
  for(var i=0;i<=n;i++){var o=c.getPointAt(i/n),r=rad(i/n);for(var j=0;j<=m;j++){var k=i*(m+1)+j;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o);p.setXYZ(k,v.x,v.y,v.z)}}
  g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:new THREE.Color(col).convertSRGBToLinear(),specular:0x8fa6b8,shininess:60}));
}
var water=new THREE.Group();scene.add(water);
(function(){var P=[];for(var i=0;i<=22;i++){var u=i/22,a=-.6+u*7.6,r=.62+.42*Math.sin(u*3.1);P.push([Math.cos(a)*r,-.95+u*1.75,Math.sin(a)*r])}
  water.add(ribbon(P,function(u){return .012+.115*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.02)),1.2)*(.65+.35*Math.sin(u*17))},0x2a97ff));
  for(var k=0;k<11;k++){var b=new THREE.Mesh(new THREE.SphereGeometry(.03+.035*((k*37%10)/10),16,12),water.children[0].material),a=k*2.4;b.position.set(Math.cos(a)*(1+.25*(k%3)),-.8+k*.17,Math.sin(a)*(1+.25*(k%3)));b.scale.y=1.6;b.rotation.z=a;water.add(b)}
})();

// --- texturas de ruido (papel, aguadas)
function noiseTex(){var N=512,d=new Uint8Array(N*N*4);
  function lay(s,o,ch){var acc=new Float32Array(N*N),amp=1,t=0;for(var k=0;k<o;k++){var c=Math.max(2,Math.round(N/(s/Math.pow(2,k)))),g=new Float32Array(c*c);for(var i=0;i<c*c;i++)g[i]=Math.random();
      for(var y=0;y<N;y++)for(var x=0;x<N;x++){var fx=x/N*c,fy=y/N*c,x0=fx|0,y0=fy|0,u=fx-x0,v=fy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);var x1=(x0+1)%c,y1=(y0+1)%c;
        acc[y*N+x]+=amp*((g[y0*c+x0]*(1-u)+g[y0*c+x1]*u)*(1-v)+(g[y1*c+x0]*(1-u)+g[y1*c+x1]*u)*v)}t+=amp;amp*=.55}
    for(i=0;i<N*N;i++)d[i*4+ch]=255*Math.min(1,Math.max(0,(acc[i]/t-.5)*1.5+.5))}
  lay(170,5,0);lay(48,4,1);lay(4,2,2);lay(90,5,3);
  var t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

// --- campo de pintura: R agua, G fuego (se dibuja en un lienzo y el shader lo vuelve acuarela)
var fc=document.createElement("canvas"),fx=fc.getContext("2d"),ft=new THREE.CanvasTexture(fc);ft.minFilter=ft.magFilter=THREE.LinearFilter;ft.generateMipmaps=false;
var sp=[];
function splat(x,y,dir,fire,f){ // x,y en alto de pantalla; f fuerza
  var D=[],i,j,n=20*f|0,rn=Math.random;
  for(i=0;i<9;i++)D.push({x:(rn()-.5)*.13*f,y:(rn()-.5)*.13*f,r:(.045+rn()*.05)*f,d:0});
  for(i=0;i<n;i++){var a=dir+(rn()+rn()+rn()-1.5)*1.75,L=(.11+.32*rn()*rn())*f,w=(.012+rn()*.02)*f;
    for(j=0;j<26;j++){var u=(j+1)/26;D.push({x:Math.cos(a)*L*u,y:Math.sin(a)*L*u*.9,r:w*(1-u*.62)+(j===25?w*.6*rn()*rn():0),d:u*.6})}}
  for(i=0;i<46*f;i++){a=dir+(rn()+rn()-1)*2.1;L=(.2+rn()*.42)*f;D.push({x:Math.cos(a)*L,y:Math.sin(a)*L*.85,r:(.003+.017*Math.pow(rn(),3))*f,d:.5+rn()*.4})}
  for(i=0;i<4;i++)D.push({x:(rn()-.5)*.2*f,y:.05,r:.009*f,d:.7,run:.08+rn()*.2});
  sp.push({x:x,y:y,D:D,t:0,fire:fire});if(sp.length>7)sp.shift();
}
function field(dt){var H=fc.height,W=fc.width;fx.globalCompositeOperation="source-over";fx.fillStyle="#000";fx.fillRect(0,0,W,H);fx.globalCompositeOperation="lighter";
  for(var i=sp.length-1;i>=0;i--){var s=sp[i];s.t+=dt;if(s.t>8.5){sp.splice(i,1);continue}
    var g=Math.min(1,s.t/.16);g=1-Math.pow(1-g,3);var life=s.t<2?1:Math.max(0,1-(s.t-2)/6.5);life=.22+.78*life;var c=(255*life)|0,out=s.t>7.3?(8.5-s.t)/1.2:1;
    fx.fillStyle=s.fire?"rgb(0,"+c+",0)":"rgb("+c+",0,0)";fx.globalAlpha=out;fx.beginPath();
    for(var k=0;k<s.D.length;k++){var d=s.D[k],v=Math.min(1,Math.max(0,(g-d.d*.5)/.5));if(v<=0)continue;var x=(s.x+d.x*g)*H,y=(s.y+d.y*g)*H,r=d.r*H*(.35+.65*v);
      fx.moveTo(x+r,y);fx.arc(x,y,r,0,6.283);
      if(d.run){var l=d.run*H*(1-Math.exp(-s.t*.8));fx.rect(x-r*.55,y,r*1.1,l);fx.moveTo(x+r,y+l);fx.arc(x,y+l,r*.95,0,6.283)}}
    fx.fill("nonzero")}
  fx.globalAlpha=1;ft.needsUpdate=true}

var VS="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
var FS=["precision highp float;varying vec2 v;uniform sampler2D tC,tN,tP,tR;uniform vec2 px;uniform float on,asp,flash;",
"vec4 nz(vec2 p){return texture2D(tR,p);}",
"float ed(sampler2D t,vec2 p,vec2 d){vec3 a=texture2D(t,p+vec2(d.x,0.)).rgb-texture2D(t,p-vec2(d.x,0.)).rgb,b=texture2D(t,p+vec2(0.,d.y)).rgb-texture2D(t,p-vec2(0.,d.y)).rgb;return sqrt(dot(a,a)+dot(b,b));}",
"vec3 kuwa(vec2 p,vec2 d){vec3 best=vec3(0.);float bv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),m2=vec3(0.);float n=0.;",
" for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 c=texture2D(tC,p+s*vec2(float(i),float(j))*d);if(c.a<.5)continue;c.rgb=clamp(c.rgb,0.,1.);m+=c.rgb;m2+=c.rgb*c.rgb;n+=1.;}",
" if(n<1.)continue;m/=n;m2=m2/n-m*m;float w=m2.r+m2.g+m2.b+(16.-n)*.004;if(w<bv){bv=w;best=m;}}return best;}",
"float msk(vec2 p,float r){float s=0.;for(int i=0;i<12;i++){float a=float(i)*.5236+.2;float k=mod(float(i),2.)<.5?1.:.5;s+=texture2D(tC,p+vec2(cos(a),sin(a))*r*k*px).a;}return s/12.;}",
"vec2 fld(vec2 p,float r){vec2 s=vec2(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;float k=mod(float(i),2.)<.5?1.:.5;s+=texture2D(tP,p+vec2(cos(a),sin(a))*r*k*px).rg;}return s/12.;}",
"vec3 wash(vec3 col,vec3 lite,float f,float near,float far,vec4 n,float g){",
" float a=smoothstep(.10,.16,f);float e=clamp((f-near)*1.6,0.,1.),e2=clamp((f-far)*1.1,0.,1.);",
" float d=f*a*(.42+1.05*(n.r-.3)+.3*(g-.5))+a*(e*.75+e2*.65);d+=far*.16*(.3+n.a)*(1.-a);",
" vec3 c=mix(lite,col,clamp(.15+n.g*1.05+e2*.4,0.,1.));return pow(c,vec3(max(d,0.)));}",
"void main(){vec2 q=vec2(v.x*asp,v.y);vec4 n=nz(q*.95),n2=nz(q*2.7+.31),f=nz(q*3.4);float g=f.b;",
" vec3 paper=vec3(.988,.976,.952)*(1.-.075*(g-.5))*(1.-.03*(n.r-.5));",
" vec4 raw=texture2D(tC,v);if(on<.5){gl_FragColor=vec4(mix(vec3(.80,.81,.84),pow(raw.rgb,vec3(.4545)),raw.a),1.);return;}",
" vec2 w=(vec2(n2.g,n2.a)-.5)*.007+(vec2(f.g,f.a)-.5)*.0014;w.x/=asp;vec2 p=v+w;",
// fondo: papel + pintura
" vec2 wp=v+w*1.7;vec2 F=texture2D(tP,wp).rg,Fn=fld(wp,4.),Ff=fld(wp,20.);",
" vec3 o=paper;",
" vec3 A=wash(vec3(.06,.40,.87),vec3(.30,.76,.95),F.r,Fn.r,Ff.r,n,g),B=wash(vec3(.90,.20,.07),vec3(1.,.60,.12),F.g,Fn.g,Ff.g,n,g);",
" o*=A*B;",
// piso: un brochazo
" float fy=1.-abs((v.y-.192-.004*sin(q.x*7.))/.030);float fl=smoothstep(.0,.12,fy*.85+(n2.a-.5)*.55-smoothstep(.30,.42,abs(v.x-.5)*asp*.75)*1.2);",
" o*=pow(vec3(.40,.41,.50),vec3(fl*(.45+.5*(n.r-.3)+.25*(1.-smoothstep(.0,.5,fy)))));",
// figura
" float m=texture2D(tC,p).a;float m1=msk(p,3.),m3=msk(p,13.);float a=smoothstep(.35,.65,mix(m,m1,.5));",
" if(a>.001){vec3 c=kuwa(p,px*1.35);c=pow(max(c,0.),vec3(.4545));",
"  float L=dot(c,vec3(.299,.587,.114));float l=L+.09*(n.r-.5)+.05*(n2.g-.5);float s=0.;for(int k=1;k<6;k++){float t=float(k)/6.;s+=smoothstep(t-.028,t+.028,l)/6.;}",
"  c*=clamp((s+.10)/(L+.06),.62,1.5);c=mix(vec3(dot(c,vec3(.33))),c,1.28);c=clamp(c,0.02,1.);c=pow(c,vec3(.74));",
"  float en=clamp(ed(tN,p,px*1.2)*.55-.10,0.,1.),ec=clamp(ed(tC,p,px*1.2)*1.1-.04,0.,1.);",
"  float inn=clamp(1.-m3,0.,1.)*a;",
"  float d=.92+.75*en+.75*ec+1.15*inn+1.0*(n.r-.5)+.45*(g-.5);",
"  vec3 T=pow(c,vec3(max(d,.2)));T+=(1.-T)*smoothstep(.66,.80,n.a)*.22;",
"  T=mix(T,vec3(1.),flash*.75);",
"  o=mix(o,mix(o,paper,.90)*T,a);}",
" o*=1.-.10*smoothstep(.55,1.05,length((v-.5)*vec2(1.,.9))*1.35)*(.5+n.r);",
" gl_FragColor=vec4(o,1.);}"].join("\n");
var RTc,RTn,U={tC:{value:null},tN:{value:null},tP:{value:ft},tR:{value:noiseTex()},px:{value:new THREE.Vector2()},on:{value:1},asp:{value:1},flash:{value:0}};
var qs=new THREE.Scene(),qc=new THREE.Camera();qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:U,depthTest:false,depthWrite:false})));
function size(){var w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.1e6/(w*h)));k=Math.max(k,.6);w=Math.round(w*k);h=Math.round(h*k);R.setSize(w,h,false);
  if(RTc){RTc.dispose();RTn.dispose()}var o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType};RTc=new THREE.WebGLRenderTarget(w,h,o);RTn=new THREE.WebGLRenderTarget(w,h,o);
  U.tC.value=RTc.texture;U.tN.value=RTn.texture;U.px.value.set(1/w,1/h).multiplyScalar(Math.max(1,h/900));U.asp.value=w/h;fc.height=Math.min(h,720);fc.width=Math.round(fc.height*w/h);ft.dispose();
  cam.aspect=w/h;cam.position.set(0,-.02,6.1*Math.max(1,.95/(w/h)));cam.lookAt(0,-.19,0);cam.updateProjectionMatrix()}
addEventListener("resize",size);size();

// --- golpes
var hit=0,hd=1,yaw=.5,vy=0,auto=true,last=0,spin=0;
function golpe(fire){hd=fire?-1:1;hit=1;var a=U.asp.value;splat(a*.5+hd*.13,.38,hd>0?-.25:Math.PI+.25,fire,1+Math.random()*.45);spin+=hd*.9}
$("a").onclick=function(){auto=false;golpe(false)};$("f").onclick=function(){auto=false;golpe(true)};
$("t").onclick=function(){U.on.value=1-U.on.value;this.textContent=U.on.value?"Ver el 3D sin pintar":"Ver en acuarela"};
var drag=null;cv.onpointerdown=function(e){drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=function(e){if(drag!=null){yaw+=(e.clientX-drag)*.01;drag=e.clientX;msg.textContent=""}};cv.onpointerup=cv.onpointercancel=function(){drag=null};

var ready=false,l=new THREE.GLTFLoader();l.setMeshoptDecoder(window.MeshoptDecoder);
l.load("modelo.json",function(g){var m=g.scene;m.rotation.y=-Math.PI/2;m.updateMatrixWorld(true);var b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=2.1/s.y,h=new THREE.Group();h.add(m);m.position.sub(c);h.scale.setScalar(k);
  m.traverse(function(o){if(o.isMesh){var t=o.material.map;if(t)t.encoding=THREE.sRGBEncoding;o.material=new THREE.MeshLambertMaterial({map:t})}});
  body.add(h);ready=true;msg.textContent="Es un modelo 3D: arrástralo para girarlo";},undefined,function(e){msg.textContent="No se pudo cargar el modelo.";console.error(e)});

function render(){R.setClearColor(0,0);R.setRenderTarget(RTc);R.clear();R.render(scene,cam);
  scene.overrideMaterial=nmat;R.setRenderTarget(RTn);R.clear();R.render(scene,cam);scene.overrideMaterial=null;R.setRenderTarget(null);R.clear();R.render(qs,qc)}
var T0=0,clk=0;
function step(dt){clk+=dt;if(drag==null)yaw+=dt*.35;hit=Math.max(0,hit-dt*2.4);var e=hit*hit;spin*=Math.exp(-dt*4);
  body.rotation.y=yaw+spin;body.rotation.z=-hd*e*.32;body.position.x=hd*e*.28;body.position.y=e*.10;body.scale.set(1+e*.08,1-e*.09,1+e*.08);
  water.rotation.y=-clk*.9;water.position.x=body.position.x*.4;water.position.y=.05*Math.sin(clk*1.7);U.flash.value=hit>.86?1:0;
  if(auto&&ready&&clk-last>2.6){last=clk;golpe(Math.random()<.5)}field(dt)}
function loop(t){requestAnimationFrame(loop);var dt=Math.min(.05,(t-T0)/1000||0);T0=t;step(dt);render()}
if(!/shot/.test(location.search))requestAnimationFrame(loop);
window.__a={step:step,render:render,golpe:golpe,U:U,set:function(y){yaw=y},manual:function(){auto=false},ready:function(){return ready}};
})();
