process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/private/tmp/seedv3-webkit'
const pw=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{spawn}=require('node:child_process')
;(async()=>{
const server=spawn(process.execPath,['../phone/serve.cjs','--test'])
server.stderr.pipe(process.stderr)
try{
let output=''
const [url,qr]=await new Promise((resolve,reject)=>{server.stdout.on('data',b=>{output+=b;let addresses=output.match(/http:\/\/127\.0\.0\.1:\d+\/\w*/g);if(addresses?.length>1)resolve(addresses)});server.on('exit',()=>reject(Error('Server stopped')))})
assert((await (await fetch(qr)).text()).includes('<svg'));assert.equal((await fetch(new URL('/',url))).status,404)
const sizes=[[390,844],[768,1024],[820,1180],[430,932],[375,667],[1024,1366]]
async function test(engine){
 const browser=await pw[engine].launch(engine==='webkit'?{}:{channel:'chrome',args:['--disable-background-networking','--mute-audio']})
 try{
 const errors=[]
 async function page(reduced){
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:reduced?'reduce':'no-preference'})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http')&&r.url()!==url)errors.push('external')})
 await p.goto(url);await p.tap('#start');await p.waitForSelector('.card:enabled');await p.waitForTimeout(250)
 await p.context().setOffline(true)
 return p
 }
 async function idle(){
 const p=await page(false)
 await p.tap('#random');await p.waitForSelector('#hint');const start=Date.now()
 await p.waitForSelector('#start',{timeout:35000})
 assert(Date.now()-start>=29000)
 return Date.now()-start
 }
 async function rounds(){
 const p=await page(false)
 await p.tap('#help');await p.tap('#close')
 for(let i=0;i<6;i++){
 const [width,height]=sizes[i]
 await p.setViewportSize(i%2?{width:height,height:width}:{width,height})
 await p.waitForTimeout(750)
 const cr=await p.locator('.card').nth(i).boundingBox();await p.touchscreen.tap(cr.x+cr.width/2,cr.y+cr.height/2)
 assert(await p.evaluate(()=>busy&&document.querySelectorAll('.card:disabled').length===6))
 await p.waitForSelector('#hint');await p.waitForTimeout(350)
 assert.equal(await p.evaluate(()=>round),i)
 const before=await p.evaluate(()=>JSON.stringify(list))
 await p.tap('#hint')
 assert(await p.evaluate(()=>busy&&document.querySelectorAll('.tile:disabled').length===6))
 await p.waitForSelector('#zoom')
 await p.tap('#zoom')
 await p.setViewportSize(i%2?{width,height}:{width:height,height:width})
 await p.waitForTimeout(400)
 assert.equal(await p.evaluate(()=>JSON.stringify(list)),before)
 assert.equal(await p.locator('.keep').count(),2)
 assert.equal(await p.locator('.zoomed .focus').count(),3)
 await p.tap('#zoom')
 await p.tap('[data-pid="'+i+'_'+(i%2 && i!==5?1:0)+'"]')
 await p.waitForSelector(i%2&&i!==5?'.pair':'.film')
 await p.waitForTimeout(480)
 await p.tap('#original')
 await p.waitForFunction(()=>document.querySelector('.photo img')?.naturalWidth>0)
 await p.tap('#overlay')
 await p.waitForSelector(i%2&&i!==5?'.pair':'.match')
 if(i<5){await p.tap('#back');await p.waitForSelector('#start');await p.tap('#start');await p.waitForSelector('.card:enabled')}
 else{
 await p.waitForTimeout(1250);await p.tap('#original');const start=Date.now()
 await p.waitForSelector('#start',{timeout:15000});const duration=Date.now()-start
 assert(duration>11500&&duration<13700)
 assert(await p.evaluate(()=>streak===0&&round===-1&&!used&&!busy&&selected===null))
 return duration
 }
 }
 }
 async function next(){
 const p=await page(true)
 await p.tap('.card');for(let i=0;i<2;i++){
 await p.waitForSelector('#hint');await p.waitForTimeout(250)
 await p.tap('[data-pid="'+i+'_0"]');await p.waitForSelector('.film');await p.waitForTimeout(400)
 assert.equal(await p.evaluate(()=>streak),i+1)
 await p.tap(i===0?'#next':'#retry')
 }
 await p.waitForSelector('#hint')
 assert.equal(await p.evaluate(()=>round),1)
 await p.tap('#back')
 assert.equal(await p.evaluate(()=>streak),0)
 }
 const [idleMs,returnMs]=await Promise.all([idle(),rounds(),next()])
 assert.deepEqual(errors,[])
 const report={engine,idleMs,returnMs,errors,tests:['QR loopback','offline play after load','touch all 6','flip and hint locks','rotate with zoom','correct + incorrect','SEM tabs','next + retry','session reset']}
 console.log(report)
 fs.writeFileSync('../preview/'+engine+'_touch.json',JSON.stringify(report,null,2))
 }finally{await browser.close()}
}
await Promise.all([test('webkit'),test('chromium')])
}finally{server.kill()}})().catch(e=>{console.error(e);process.exitCode=1})
