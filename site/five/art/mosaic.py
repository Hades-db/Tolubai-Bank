# Выкладывает эскиз смальтой: кусочки идут рядами вдоль границ цвета, как у мозаичиста
import numpy as np,sys,os,struct
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
S='o/moz/';O='/home/user/Tolubai-Bank/site/five/img/'
PAL=['f2e9d8','e3a92b','f6cf57','cf3a25','ea7a2b','1d4aa8','2aa3b5','8fcfdc','17265c','2f8f5b','8cc06a','2d2430','e79a8b','8a5236','b9b2aa'];P=np.array([[int(h[i:i+2],16) for i in (0,2,4)] for h in PAL],float)
def run(a):
    n,t=a;rng=np.random.default_rng(5);im=np.asarray(Image.open(S+n+'.png').convert('RGB')).astype(float);H,W=im.shape[:2]
    lab=np.argmin(((im[:,:,None,:]-P[None,None])**2).sum(-1),-1) if W*H<5e5 else np.concatenate([np.argmin(((im[y:y+50,:,None,:]-P[None,None])**2).sum(-1),-1) for y in range(0,H,50)])
    lab=nd.median_filter(lab,5)
    edge=np.zeros((H,W),bool);edge[:-1]|=lab[:-1]!=lab[1:];edge[:,:-1]|=lab[:,:-1]!=lab[:,1:]
    d=nd.distance_transform_edt(~edge);ds=nd.gaussian_filter(d,2.4);gy,gx=np.gradient(ds);ang=np.arctan2(gy,gx)
    cell=max(4,int(t*.7));grid={};out=[];mind=t*.93
    def ok(x,y,m):
        cx,cy=int(x//cell),int(y//cell);r=int(np.ceil(m/cell))
        for j in range(cy-r,cy+r+1):
            for i in range(cx-r,cx+r+1):
                for (a,b) in grid.get((i,j),()):
                    if (a-x)**2+(b-y)**2<m*m: return False
        return True
    def add(x,y,s): grid.setdefault((int(x//cell),int(y//cell)),[]).append((x,y));out.append((x,y,ang[int(y),int(x)],s,lab[int(y),int(x)]))
    band=((d-t*.52)/t);k=np.round(band);on=(np.abs(band-k)<.09)&(k>=0)
    maxk=int(k[on].max()) if on.any() else 0
    for b in range(maxk+1):
        m=on&(k==b);cl,nc=nd.label(m,np.ones((3,3)))
        ys,xs=np.nonzero(m)
        if not len(xs): continue
        order=np.lexsort((xs,ys,cl[ys,xs]))
        # обходим каждую линию от точки к ближайшей соседней: ряд получается плотным
        idx=cl[ys,xs]
        for c in range(1,nc+1):
            sel=np.nonzero(idx==c)[0]
            if len(sel)<4: continue
            pts=np.stack([xs[sel],ys[sel]],1).astype(float);left=np.ones(len(pts),bool);cur=pts[0];
            while True:
                D=((pts-cur)**2).sum(1);D[~left]=1e9
                near=D<(mind*.98)**2
                left&=~near
                if not left.any(): break
                D[near]=1e9;j=int(np.argmin(D));cur=pts[j];
                if ok(cur[0],cur[1],mind): add(cur[0],cur[1],1.)
                left[j]=False
    # пустоты закрываем обрезками
    yy,xx=np.mgrid[2:H-2:3,2:W-2:3];c=np.stack([xx.ravel(),yy.ravel()],1);rng.shuffle(c)
    for x,y in c:
        if ok(x,y,t*.74): add(x,y,.74)
    A=np.array(out);A=A[np.lexsort((A[:,0],-A[:,1]))]  # порядок укладки: снизу вверх
    N=len(A);b=bytearray(struct.pack('<HHII',W,H,N,0));dt=np.zeros(N,dtype=[('x','<u2'),('y','<u2'),('a','u1'),('s','u1'),('r','u1'),('g','u1'),('b','u1'),('k','u1')]);dt['x']=np.round(A[:,0]*16);dt['y']=np.round(A[:,1]*16);dt['a']=np.round(((A[:,2]%np.pi)/np.pi)*255).astype(int)%256;dt['s']=np.round(A[:,3]*t*.95*8).clip(0,255)
    base=P[A[:,4].astype(int)];l=rng.normal(0,.075,N)[:,None];hue=rng.normal(0,7,(N,3));col=(base*(1+l)+hue).clip(0,255);dt['r'],dt['g'],dt['b']=col.astype('uint8').T
    dt['k']=np.where(np.isin(A[:,4],[1,2]),128,0)+rng.integers(0,128,N)  # старший бит: золотая смальта
    b+=dt.tobytes();open(O+f'mz-{n}.bin','wb').write(b);return n,N,len(b)//1024
if __name__=='__main__':
    J=[('pano',10)]+[(n,10) for n in ['house','car','yurt','coins','card','plane','phone','bag','pin','lock']]
    with ProcessPoolExecutor(4) as e: [print(*r) for r in e.map(run,J)]
