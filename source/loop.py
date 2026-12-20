"""Regenerate the self-contained 16-bar loop from the supplied track."""
import subprocess,sys
from pathlib import Path
import numpy as np
rate=44100
start=round(9.78*rate)
length=40*rate
fade=round(.115*rate)
pad=rate//4
track=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-t','51','-ar',str(rate),'-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)
loop=track[start:start+length].copy()
phase=np.linspace(0,np.pi/2,fade)[:,None]
loop[-fade:]=loop[-fade:]*np.cos(phase)+track[start-fade:start]*np.sin(phase)
# Include circular handles. Browser decoder padding varies, so the game crossfades
# the actual decoded samples immediately before the 40-second boundary.
pcm=np.concatenate([loop[-pad:],loop,loop[:pad]])
subprocess.run(['ffmpeg','-loglevel','error','-y','-ar',str(rate),'-ac','2','-f','f32le','-i','pipe:0','-map_metadata','-1','-c:a','libmp3lame','-b:a','160k',str(Path(__file__).parent/'assets'/'bark-loop.mp3')],input=pcm.astype('<f4').tobytes(),check=True)
