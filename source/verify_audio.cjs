process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/private/tmp/seedv3-webkit'
const pw=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path')
async function test(engine){
 const browser=await pw[engine].launch(engine==='webkit'?{}:{channel:'chrome',args:['--mute-audio']})
 try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.context().setOffline(true)
 await p.setContent(fs.readFileSync('../POSCO_SEED_v08.html','utf8'))
 await p.evaluate(()=>{
  window.metrics={loops:[],peak:0,count:0,states:[],events:[]}
  const fn=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(to,...args){
   if(to===this.context.destination){
    const analyzer=this.context.createAnalyser()
    analyzer.fftSize=2048
    const samples=new Float32Array(analyzer.fftSize)
    fn.call(this,analyzer)
    setInterval(()=>{
     analyzer.getFloatTimeDomainData(samples)
     for(const v of samples)metrics.peak=Math.max(metrics.peak,Math.abs(v))
    },15)
   }
   return fn.call(this,to,...args)
  }
  const original=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop){metrics.loops.push([this.loopStart,this.loopEnd,this.buffer.duration]);return original.apply(this,args)}
   if(this.buffer.length===seedAudio.rate*.37&&metrics.events.at(-1)!=='on')metrics.events.push('on');metrics.count++;metrics.states.push(this.context.state)
   const data=this.buffer.getChannelData(0)
   if(!data.every(Number.isFinite)||!data.some(x=>Math.abs(x)>.03))throw Error('bad PCM')
   return original.apply(this,args)
  }
  const start=seedAudio.play;seedAudio.play=k=>{if(seedAudio.enabled)metrics.events.push(k);start(k)}
 })
 await p.waitForTimeout(900)
 assert.equal(await p.evaluate(()=>metrics.count),0)
 await p.tap('#start');await p.waitForSelector('.card:enabled')
 const rect=await p.locator('.card').first().boundingBox();await p.touchscreen.tap(rect.x+rect.width*.5,rect.y+rect.height*.5)
 await p.waitForSelector('#hint');await p.waitForTimeout(360);await p.tap('#hint')
 await p.waitForSelector('#zoom');await p.tap('#zoom');await p.setViewportSize({width:844,height:390})
 await p.waitForTimeout(330);await p.tap('#zoom')
 await p.tap('[data-pid="0_0"]')
 await p.waitForSelector('#original');await p.waitForTimeout(520);await p.tap('#original')
 await p.tap('#sound')
 await p.waitForTimeout(240)
 const active=await p.evaluate(()=>{const a={...metrics};metrics.peak=0;return a})
 assert.equal(active.loops.length,1);assert.equal(active.loops[0][1]-active.loops[0][0],40)
 assert(active.peak>0.01&&active.peak<1,JSON.stringify(active))
 assert.deepEqual(active.events,['on','card','scan','lock','ready','hint','lock','zoom','unzoom','match','tab'])
 assert.equal(active.events.length,active.count)
 await p.tap('#back');await p.waitForTimeout(500);await p.tap('#start');await p.waitForSelector('.card:enabled');await p.tap('#random');await p.waitForSelector('#hint');await p.waitForTimeout(350)
 const mute=await p.evaluate(()=>({peak:metrics.peak,count:metrics.count,enabled:seedAudio.enabled}))
 assert.deepEqual(mute,{peak:0,count:active.count,enabled:false})
 await p.tap('#sound');await p.waitForTimeout(410)
 await p.tap('[data-pid$="_1"]');await p.waitForSelector('.pair');await p.waitForTimeout(780)
 await p.tap('#back')
 await p.waitForTimeout(360)
 const rest=await p.evaluate(()=>({peak:metrics.peak,events:metrics.events.slice(11)}))
 assert.deepEqual(rest.events,['on','miss','close']);assert(rest.peak>.02)
 assert.deepEqual(errors,[])
 const report={engine,active,mute,rest,errors}
 fs.writeFileSync('../preview/'+engine+'_audio.json',JSON.stringify(report,null,2))
 console.log(report)
 }finally{await browser.close()}
}
Promise.all([test('chromium'),test('webkit')]).catch(e=>{console.error(e);process.exitCode=1})
