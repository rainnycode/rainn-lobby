// node pruebas/pelea-tira.js salida.jpg pruebas/pelea-tira-golpes.js → tira cuadro por cuadro con los modelos 3D
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"../escondite/pelea"),T={".js":"text/javascript",".html":"text/html",".json":"application/json"};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split("?")[0]).replace(/\/$/,"/index.html"));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{"content-type":T[path.extname(f)]||"application/octet-stream"});r.end(d)})}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:560}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>/error|warn/.test(m.type())&&!/GPU stall|ERR_FAILED/.test(m.text())&&console.log(m.text().slice(0,900)));await p.route(/fonts\./,r=>r.abort());
await p.goto("http://localhost:"+sv.address().port+"/?debug");await p.waitForFunction(()=>window.P3D&&P3D.listo,null,{timeout:60000});
const [,,out,scr]=process.argv;const code=fs.readFileSync(scr,"utf8");
await p.evaluate(()=>{window.T=(c="rainn")=>{__p.setLevel(3);document.querySelector(`[data-c=${c}]`).click();__p.freeze();__p.sim(100);const [a,o]=__p.F;a.x=-60;o.x=40;return [a,o]};
 window.shots=[];window.shot=(l,w=380,h=300)=>{__p.drawAt(1);const c=document.querySelector("#cv"),k=document.createElement("canvas");k.width=w;k.height=h;const g=k.getContext("2d"),W=c.width,H=c.height;g.drawImage(c,W*(window.CXX||.5)-w*1.25/2,H*.52-h*1.25*.62,w*1.25,h*1.25,0,0,w,h);g.fillStyle="#c00";g.font="14px sans-serif";g.fillText(l,6,16);shots.push(k)}});
await p.evaluate(code);
console.log(JSON.stringify(await p.evaluate(()=>window.LOG||"")));const u=await p.evaluate((C)=>{const n=shots.length,c=window.COL||6,w=shots[0].width,h=shots[0].height,k=document.createElement("canvas");k.width=c*w;k.height=Math.ceil(n/c)*h;const g=k.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,k.width,k.height);shots.forEach((s,i)=>g.drawImage(s,i%c*w,(i/c|0)*h));return k.toDataURL("image/jpeg",.88)});
fs.writeFileSync(out,Buffer.from(u.split(",")[1],"base64"));await b.close();sv.close()})();
