const pw=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path')
const {execFileSync}=require('child_process')
;(async()=>{
 const browser=await pw.chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1280,height:720}})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(path.resolve('../POSCO_SEED_v08.html')).href)
 await p.evaluate(()=>{
  window.track={raw:[],music:[],starts:0,levels:[]}
  const wire=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(to,...args){
   if(to===this.context.destination){
    const c=this.context,tap=c.createScriptProcessor(2048,2,2)
    track.rate=c.sampleRate
    tap.onaudioprocess=e=>{
     const a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.getChannelData(1)
     const pcm=new Int16Array(2*a.length)
     for(let i=0;i<a.length;i++){
      pcm[2*i]=Math.round(32767*a[i])
      pcm[2*i+1]=Math.round(32767*b[i])
     }
     track.raw.push(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))))
    }
    wire.call(this,tap);wire.call(tap,to)
   }
   return wire.call(this,to,...args)
  }
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...a){
   if(this.loop){
    track.starts++
    const sr=this.buffer.sampleRate,i=Math.round(sr*this.loopStart),j=Math.round(sr*this.loopEnd)
    for(let c=0;c<2;c++){
     const data=this.buffer.getChannelData(c)
     const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
     track.music.push({sampleRate:sr,seam:Math.abs(data[i]-data[j-1]),before:rms(data.slice(j-4800,j)),after:rms(data.slice(i,i+4800))})
    }
   }
   return play.apply(this,a)
  }
  const click=seedAudio.play
  seedAudio.play=k=>{track.levels.push([k,track.raw.length*2048/track.rate]);return click(k)}
 })
 const client=await p.context().newCDPSession(p),frames=[]
 client.on('Page.screencastFrame', e=>{
  client.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
  frames.push({t:e.metadata.timestamp,buf:Buffer.from(e.data,'base64')})
 })
 const wait=ms=>p.waitForTimeout(ms)
 await wait(500)
 await client.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:1280,maxHeight:720,everyNthFrame:1})
 await wait(1550)
 
 await p.tap('#start')
 await p.waitForSelector('.card:enabled');await wait(1200)
 const box=await p.locator('.card').nth(3).boundingBox()
 await p.touchscreen.tap(box.x+box.width*.5,box.y+box.height*.5)
 await p.waitForSelector('#hint');await wait(1800);await p.tap('#hint')
 await p.waitForSelector('#zoom');await wait(990);await p.tap('#zoom')
 await wait(1370);await p.tap('#zoom');await wait(800)
 await p.tap('[data-pid="3_0"]');await p.waitForSelector('#industry')
 await wait(5860)
 await client.send('Page.stopScreencast')
 const {raw,...report}=await p.evaluate(()=>track)
 const pcm=Buffer.concat(raw.map(s=>Buffer.from(s,'base64')))
 report.duration=pcm.length/(report.rate*4)
 assert.equal(report.starts,1)
 assert(report.music.every(s=>s.before>.005&&s.after>.005&&s.seam<.1))
 const t0=frames[0].t,du=frames.at(-1).t-t0,delay=Math.max(0,du-report.duration)
 console.log({frames:frames.length,du,delay,report})
 const tmp=fs.mkdtempSync(require('os').tmpdir()+'/seed08capture-')
 const fd=fs.openSync(tmp+'/game.mjpg','w')
 for(let i=0,k=0;i<Math.round(du*30);i++){
  while(k<frames.length-1&&frames[k+1].t<=t0+i/30)k++
  fs.writeSync(fd,frames[k].buf)
 }
 fs.closeSync(fd);fs.writeFileSync(tmp+'/sound.pcm',pcm)
 fs.writeFileSync('../preview/mix.json',JSON.stringify({...report,du,delay,frames:frames.length},null,2))
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-f','mjpeg','-i',tmp+'/game.mjpg','-f','s16le','-ar',String(report.rate),'-ac','2','-i',tmp+'/sound.pcm','-filter:a','afade=t=out:st='+(report.duration-.55)+':d=0.5,adelay='+Math.round(delay*1000)+':all=1','-c:a','aac','-b:a','192k','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../SEED_v08_demo.mp4'])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
