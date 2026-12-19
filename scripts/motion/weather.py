import numpy as np
from scipy import signal
from scipy.io.wavfile import write
sr=48000
t=np.arange(sr*14)/sr
r=np.random.default_rng(391)
out=np.zeros((len(t),2))
def smooth(x):
 x=np.clip(x,0,1)
 return x*x*(3-2*x)
def env(t,a,b,c,d):
 return smooth((t-a)/(b-a))*smooth((d-t)/(d-c))
def noise(n,lo,hi):
 v=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),r.normal(size=n))
 return v/np.std(v)
def add(time,s,p):
 i=int(time*sr)
 out[i:i+len(s)] += s[:,None]*np.array([np.cos(p*np.pi/2),np.sin(p*np.pi/2)])
for k in range(2):
 tt=t+k*.08
 shore=env(tt,1.8,2.95,4.8,6.32)*(.75-.25*np.cos(2*np.pi*(tt-1.94)/2))
 rain=env(tt,5.57,6.82,9.75,11.14)
 out[:,k]+=(noise(len(t),85,420)*.035+noise(len(t),450,3400)*.017)*shore
 out[:,k]+=(noise(len(t),350,2000)*.015+noise(len(t),3000,9100)*.01)*rain
 out[:,k]+=noise(len(t),900,4600)*.018*(env(t,.02,.18,.87,1.16)+env(t,5.51,5.93,6.44,6.78))*(1+.22*np.sin(55*t))
for i in range(600):
 s=r.uniform(5.87,10.85)
 a=np.arange(5300)/sr
 f=r.uniform(480,2100)
 q=(np.sin(2*np.pi*f*(a+.36*a*(1-np.exp(-a*87))))+.9*noise(len(a),1800,6700))*np.exp(-a*r.uniform(70,230))*smooth(a/.001)
 add(s,q*r.uniform(.007,.068)*env(s,5.82,6.65,9.98,10.9),r.random())
for s,f,loud,pos in [(.11,293.665,.052,.38),(.78,440,.034,.55),(2.48,146.83,.073,.53),(2.83,220,.036,.48),(3.55,369.994,.032,.62),(5.64,220,.046,.42),(6.53,329.63,.034,.6),(8.15,293.665,.027,.4),(10.67,146.83,.057,.48),(11.23,440,.031,.63),(11.52,293.665,.038,.35)]:
 a=np.arange(int(min(3,13.99-s)*sr))/sr
 y=sum(gain*np.sin(2*np.pi*f*h*a)*np.exp(-a*decay) for h,gain,decay in [(1,1,1.3),(2.002,.32,2.3),(3.005,.11,3.2),(5.012,.065,5.6)])
 add(s,y*loud*smooth(a/.032)*smooth((a[-1]-a)/.5),pos)
out*=.74/np.max(np.abs(out))
write('weather.wav',sr,(out*32767).astype(np.int16))
