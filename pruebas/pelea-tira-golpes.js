{const [a,o]=T();__p.cam();shot("idle");
const go=(k,x,y,fr,ox)=>{const [a,o]=T();o.x=ox||30;__p.cam();__p.press(a,k,x,y);let i=0;for(const f of fr){while(i<f){__p.sim(1);i++}shot(k+x+y+" "+f+" "+a.st+a.t)}};
go("a",0,0,[2,4,6,12,20]);go("a",1,0,[3,5,7,14,22,30]);go("h",1,0,[6,11,15,18,30,44],80);}
