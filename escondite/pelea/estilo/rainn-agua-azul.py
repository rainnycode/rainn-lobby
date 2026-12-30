# Vuelve azul el agua de rainn sin tocar al personaje. Uso: agua.py entrada.png salida.png
import cv2,numpy as np,sys
a=cv2.imread(sys.argv[1]).astype(float);H,W=a.shape[:2]
P=np.zeros((H*4,W*4),np.uint8)
def poly(p,v): cv2.fillPoly(P,[(np.array(p)*4).astype(np.int32)],v)
# persona (lo que NO se toca)
poly([(300,30),(510,30),(496,118),(497,132),(496,148),(497.5,160),(495,173),(489,185),(479,192),(478,203),(476,216),(530,240),(575,290),(600,360),(645,430),(645,490),(700,488),(757,585),(758,612),(746,626),(722,628.5),(712,630),(700,622),(690,615),(680,611),(665,608.5),(650,607.5),(635,609),(620,613),(608,621),(600,629),(594,636),(580,638),(560,630),(540,618),(480,615),(480,590),(500,545),(450,470),(345,470),(300,455),(140,450),(152,360),(172,330),(196,313),(216,314),(226,302),(238,295),(248,288),(252,281),(256,268),(265,252),(278,238),(292,230),(306,225),(318,221),(340,214),(350,205),(300,190)],1)
poly([(658,747),(672,752),(690,772),(735,800),(830,960),(830,1119),(0,1119),(0,760),(60,640),(128,589),(150,596),(290,650),(296,684),(355,684),(415,705),(470,738),(540,762),(640,757)],1)
per=cv2.resize(P.astype(float),(W,H),interpolation=cv2.INTER_AREA)
G=a[...,1];al=np.clip((G-78)/38,0,1);hue=(a[...,0]>G-6)  # el agua nunca es calida
al*=hue*(1-per)
n,l,s,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8))
keep=np.isin(l,[i for i in range(1,n) if s[i,4]>60 and s[i,1]<830]).astype(np.uint8)
keep=cv2.dilate(keep,np.ones((5,5)));al*=keep*(1-per)
z=np.zeros((H,W),np.uint8);cv2.polylines(z,[np.array([(211,535),(225,528),(260,514),(300,505),(325,496)],np.int32)],False,1,7);al*=1-z
t=np.clip((G-105)/150,0,1)
xs=[0,.25,.5,.72,.88,.97,1];C=np.array([(18,92,232),(22,128,246),(30,164,255),(72,200,255),(140,226,255),(215,246,255),(250,254,255)])
g=np.stack([np.interp(t,xs,C[:,k]) for k in(2,1,0)],2)
o=a*(1-al[...,None])+g*al[...,None]
cv2.imwrite(sys.argv[2],np.clip(o,0,255).astype(np.uint8));cv2.imwrite('al.png',al*255)
