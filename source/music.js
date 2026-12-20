// YesNoMaybe & JonEcks — Bark Technology. 96 BPM, 16 bars with circular handles.
function musicBus(){
 let buffer,loading,channel,wanted=false,offset=0
 let level=.14
 const start=.25,length=40
 const ramps={card:[.77,.32],scan:[.64,1.5],hint:[.61,.8],lock:[.55,.29],match:[.39,1.13],miss:[.53,.48],zoom:[.77,.16],unzoom:[.77,.16]}
 async function prepare(){
  if(buffer)return buffer
  const binary=atob('@BARK@')
  const bytes=new Uint8Array(binary.length)
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
  const decoded=await new Promise((ok,fail)=>ctx.decodeAudioData(bytes.buffer,ok,fail))
  if(decoded.duration<start+length)throw Error('Short music buffer')
  const a=Math.round(start*decoded.sampleRate),b=a+length*decoded.sampleRate
  const n=Math.round(.045*decoded.sampleRate)
  for(let c=0;c<decoded.numberOfChannels;c++){
   const pcm=decoded.getChannelData(c)
   for(let j=0;j<n;j++){
    const mix=.5-.5*Math.cos(Math.PI*j/(n-1))
    pcm[b-n+j]+=(pcm[a-n+j]-pcm[b-n+j])*mix
   }
  }
  buffer=decoded
  return buffer
 }
 function duck(id){
  if(!channel||!ramps[id])return
  const [amount,hold]=ramps[id],now=ctx.currentTime,g=channel.fader.gain
  const prev=g.value
  g.cancelScheduledValues(now)
  g.setValueAtTime(prev,now)
  g.linearRampToValueAtTime(level*amount,now+.042)
  g.linearRampToValueAtTime(level*amount,now+hold)
  g.linearRampToValueAtTime(level,now+hold+.27)
 }
 async function run(){
  if(!wanted||channel||!wake())return
  try{
   loading=loading||prepare()
   const song=await loading
   if(!wanted||!enabled||document.hidden||channel)return
   const node=ctx.createBufferSource(),fader=ctx.createGain(),now=ctx.currentTime
   node.buffer=song;node.loop=true;node.loopStart=start;node.loopEnd=start+length
   node.connect(fader);fader.connect(output)
   fader.gain.setValueAtTime(0,now)
   fader.gain.linearRampToValueAtTime(level,now+.28)
   node.onended=()=>{node.disconnect();fader.disconnect()}
   node.start(now,start+offset)
   channel={node,fader,at:now-offset}
  }catch(e){loading=null;console.warn('Music unavailable',e)}
 }
 function fade(duration){
  if(!channel)return
  const {node,fader,at}=channel,now=ctx.currentTime
  offset=(now-at)%length
  const g=fader.gain,v=g.value
  g.cancelScheduledValues(now)
  g.setValueAtTime(v,now)
  g.linearRampToValueAtTime(0,now+duration)
  node.stop(now+duration+.005)
  channel=null
 }
 return {mode(name){
   level={idle:.072,lobby:.136,play:.14}[name]
   wanted=true
   if(channel){
    const g=channel.fader.gain,t=ctx.currentTime,v=g.value
    g.cancelScheduledValues(t);g.setValueAtTime(v,t);g.linearRampToValueAtTime(level,t+.46)
   }else run()
  },end(){wanted=false;fade(document.hidden?0:.36);offset=0},mute(){fade(.016)},resume:run,duck}
}
