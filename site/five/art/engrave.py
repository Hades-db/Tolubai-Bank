# Гравюра: линии по форме предмета, толщина по тени, в тёмных местах вторая штриховка
import numpy as np,sys,os
from PIL import Image,ImageFilter
S='art/';O='/home/user/Tolubai-Bank/site/five/img/'
def eng(l,per=9,disp=26,ang=0.0,gamma=1.0,alpha=None,edge=1.0,hatch=.62):
    h,w=l.shape;im=Image.fromarray((l*255).astype('uint8'))
    b=np.asarray(im.filter(ImageFilter.GaussianBlur(7)))/255.;b2=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)))/255.
    y,x=np.mgrid[0:h,0:w].astype('float32');dk=np.clip(1-b2,0,1)**gamma
    ph=(y*np.cos(ang)+x*np.sin(ang)-b*disp)/per;tri=np.abs((ph%1)*2-1) # 0 у центра линии
    ink=np.clip((dk*1.02-tri)*per*.62+.5,0,1)*np.clip((dk-.035)/.05,0,1)
    ph2=(y*np.cos(ang+1.05)+x*np.sin(ang+1.05)+b*disp*.6)/per;tri2=np.abs((ph2%1)*2-1);d2=np.clip((dk-hatch)/(1-hatch),0,1);ink=np.maximum(ink,np.clip((d2*.9-tri2)*per*.62+.5,0,1)*(d2>0.02))
    gx=np.abs(np.diff(b2,axis=1,prepend=b2[:,:1]));gy=np.abs(np.diff(b2,axis=0,prepend=b2[:1]));e=np.clip(((gx+gy)*edge-.10)*9,0,1);ink=np.maximum(ink,e)
    if alpha is not None: ink=ink*alpha
    return ink
def save(ink,name,q=(16,19,26),w=None,cut=.0):
    a=(ink*255).astype('uint8');h,ww=a.shape;im=Image.new('RGBA',(ww,h),q+(0,));im.putalpha(Image.fromarray(a))
    if w: im=im.resize((w,round(h*w/ww)),Image.LANCZOS)
    im.save(O+name+'.webp',quality=70,method=6,alpha_quality=70);print(name,im.size,os.path.getsize(O+name+'.webp')//1024)
def lum(im): a=np.asarray(im.convert('RGB')).astype('float32')/255.;return a[...,0]*.3+a[...,1]*.55+a[...,2]*.15
# горы: небо делаем белым, чтобы вершины входили в лист
a=Image.open(S+'big/h-stena.png').convert('RGB').resize((2800,1260),Image.LANCZOS);l=lum(a);r=np.asarray(a).astype('float32')/255.
from scipy import ndimage as nd
g=nd.gaussian_filter(r,(1.5,1.5,0));H=np.zeros(2800,int)
for x in range(2800):
    y=60
    while y<700 and np.abs(g[y,x]-g[y-12:y-4,x].mean(0)).max()<.045: y+=1
    H[x]=y
H=np.minimum(nd.median_filter(H,7),nd.percentile_filter(H,55,41)+26);sky=(np.arange(1260)[:,None]<H[None]-1).astype('float32')
lo,hi=.36,.97;l=np.clip((l-lo)/(hi-lo),0,1);l=l*(1-sky)+sky
l=np.where(sky>.5,1,np.minimum(l,.93))
fade=np.clip((1260-np.arange(1260))/260.,0,1)[:,None]
save(eng(l,8,30,0,.95,edge=1.4)[200:1010]*np.clip((np.arange(200,1010)[::-1]-200)/150.,0,1)[:,None],'e-gory',(11,79,138),2000)
for n in ['house','card','plane','phone','bag','safe','chest','pin','yurt','coins','docs','shield','bubble','mail','bank']:
    im=Image.open(S+f'obj3/{n}.png').convert('RGBA');w,h=im.size;al=np.asarray(im.getchannel('A')).astype('float32')/255.;bg=Image.new('RGBA',im.size,(255,255,255,255));bg.alpha_composite(im);l=lum(bg)
    solid=(al>.93);v=l[solid];lo,hi=np.percentile(v,2),np.percentile(v,97);l2=np.where(solid,np.clip((l-lo)/(hi-lo),0,1)*.95,np.clip(1-al*.75,0,1))
    m=np.asarray(Image.fromarray((np.pad(np.ones((h-90,w-90)),45)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(20)))/255.
    ink=eng(l2,7.5,34,.32,1.05,edge=1.5)*np.where(solid,1,m);ys,xs=np.where(ink>.2);ink=ink[ys.min():ys.max()+1,xs.min():xs.max()+1];save(ink,'e-'+n,(16,19,26),760)
