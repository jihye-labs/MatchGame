// Original game cues. Render once per timbre, then keep small mono PCM buffers.
const seedAudio=(()=>{
 const rate=24000,bank=new Map(),voices=new Set()
 let ctx,output,enabled=true
 const music=musicBus()
 const lengths={drive:1.43,tap:.14,open:.25,close:.22,card:.49,scan:.99,ready:.38,hint:.8,lock:.38,zoom:.26,unzoom:.23,match:1.54,miss:.6,tab:.18,on:.37}
 function render(id){
  const data=new Float32Array(Math.ceil(lengths[id]*rate))
  let seed=12389
  function part(start,duration,amp,attack,fn){
   const off=Math.round(start*rate),n=Math.min(data.length-off,Math.floor(duration*rate))
   for(let k=0;k<n;k++){
    const t=k/rate,x=k/n
    data[off+k]+=amp*Math.min(1,t/attack)*Math.min(1,(n-k-1)/180)*fn(t,x)
   }
  }
  const wave=cycles=>Math.sin(2*Math.PI*cycles)
  function glass(at,hz,amp,dur){
   part(at,dur,amp,.003,(t,x)=>Math.exp(-5.6*x)*(wave(hz*t)+.24*wave(2.008*hz*t)*Math.exp(-7*x)+.13*wave(3.81*hz*t)*Math.exp(-14*x)))
  }
  function pulse(at,hz,end,amp,dur){
   part(at,dur,amp,.002,(t,x)=>Math.exp(-6*x)*wave(t*end+(hz-end)*.018*(1-Math.exp(-t/.018))))
  }
  function sweep(at,hz,end,amp,dur){
   part(at,dur,amp,.009,(t,x)=>Math.sin(x*Math.PI)**2*wave(t*(hz+(end-hz)*x*.5)))
  }
  function air(at,hz,end,amp,dur){
   let a=0,b=0
   part(at,dur,amp,.004,(t,x)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const f=2*Math.sin(Math.PI*(hz+(end-hz)*x)/rate)
    a+=f*b;b+=f*(seed/2147483648-1-a-.36*b)
    return b*Math.sin(Math.PI*x)**2
   })
  }
  function click(at=0){pulse(at,1320,490,.15,.055);air(at,4300,1700,.13,.032)}
  switch(id){
   case 'tap':click();glass(.006,880,.085,.13);break
   case 'on':glass(0,660,.19,.21);glass(.084,990,.17,.28);break
   case 'open':case 'close':case 'tab':{
    const up=id==='open';click();glass(.014,up?660:495,.12,.18)
    if(id!=='tab')sweep(.012,up?370:670,up?670:370,.047,.14);break
   }
   case 'card':
    click();pulse(0,360,136,.32,.19);glass(.01,660,.15,.3)
    air(.035,650,3600,.125,.21);air(.134,2450,350,.17,.26)
    pulse(.31,415,165,.17,.17);break
   case 'scan':
    air(0,490,2750,.104,.88);sweep(.02,190,480,.039,.88);sweep(.01,380,960,.024,.88)
    ;[0,.22,.43,.61,.77].forEach((x,k)=>glass(.03+.88*x,[660,740,880,990,1320][k],.064,.12))
    break
   case 'hint':
    pulse(0,470,220,.18,.18);air(.03,3200,660,.09,.66)
    ;[0,.105,.2,.288,.37,.445].forEach((x,i)=>{
     glass(x+.03,[660,880,990,1320,1480,1760][i],.095-i*.006,.15)
     air(x,3100,1500,.048,.039)
    });break
   case 'ready':pulse(0,460,220,.19,.16);glass(.008,880,.12,.36);break
   case 'lock':glass(0,660,.195,.21);glass(.117,990,.18,.25);pulse(.11,520,185,.16,.19);break
   case 'zoom':case 'unzoom':{
    const up=id==='zoom';click();air(.004,up?750:2900,up?2900:750,.09,.17)
    sweep(0,up?330:740,up?740:330,.1,.145);glass(.1,up?740:370,.085,.13);break
   }
   case 'match':
    click();pulse(0,310,118,.3,.39)
    ;[440,660,880,1108.73].forEach((f,i)=>glass(i*.083,f,.19-i*.015,.63))
    air(.17,680,2900,.067,.54)
    ;[440,660,1320].forEach((f,i)=>glass(.62+i*.037,f,.123-i*.017,.82))
    pulse(.615,215,110,.22,.38);break
   case 'drive':
    air(0,420,2100,.082,1.08);sweep(0,113,222,.064,.96)
    ;[0,.065,.13,.195].forEach((x,i)=>pulse(.13+x,650+i*60,245,.05,.08))
    glass(.93,660,.094,.48);glass(1.015,990,.082,.4);break
   case 'miss':
    pulse(.001,420,165,.24,.22);glass(.008,494,.13,.25)
    pulse(.135,310,132,.19,.28);glass(.135,370,.15,.455);break
  }
  return data
 }
 function wake(){
  if(!enabled||document.hidden)return false
  try{
   if(!ctx||ctx.state==='closed'){
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)return false
    ctx=new AC({latencyHint:'interactive'});output=ctx.createGain();output.gain.value=.83;output.connect(ctx.destination);bank.clear()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   return true
  }catch{return false}
 }
 function stop(){
  if(!ctx)return
  const now=ctx.currentTime
  for(const v of voices){
   v.gain.gain.setTargetAtTime(0,now,.004)
   try{v.source.stop(now+.022)}catch{}
  }
  voices.clear()
 }
 function play(id){
  if(!wake())return
  try{
   music.duck(id)
   if(!bank.has(id)){
    const data=render(id),buf=ctx.createBuffer(1,data.length,rate)
    buf.getChannelData(0).set(data);bank.set(id,buf)
   }
   if(voices.size>=4)stop()
   const source=ctx.createBufferSource(),gain=ctx.createGain(),v={source,gain}
   source.buffer=bank.get(id);source.connect(gain);gain.connect(output)
   source.onended=()=>{voices.delete(v);source.disconnect();gain.disconnect()}
   voices.add(v);source.start()
  }catch{}
 }
 function toggle(){enabled=!enabled;if(enabled){play('on');music.resume()}else{stop();music.mute()}}
 return {music,wake,stop,play,toggle,get enabled(){return enabled},render,rate}
})()
