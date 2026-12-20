process.env.PLAYWRIGHT_BROWSERS_PATH ||= '/private/tmp/seedv3-webkit'
const pw=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path')
const sizes=[[320,480],[320,568],[360,640],[375,610],[390,844],[430,932],[568,320],[667,320],[735,300],[844,390],[932,430],[600,900],[768,1024],[820,1180],[1024,1366],[900,600],[1024,768],[1180,820],[1366,1024],[1280,800],[1366,768],[1920,1080],[768,768],[540,720],[712,600],[600,480],[640,360],[1024,600],[800,600],[740,260],[390,650],[360,780],[834,1194],[1194,834],[800,1280],[1280,720],[412,915],[915,412],[375,812],[812,375]]
const frames={'390x844':'Phone_P','844x390':'Phone_L','768x1024':'Pad_P','1024x768':'Pad_L','1366x768':'Wide','320x480':'Short','568x320':'Tiny'}
async function run(engine){
 const browser=await pw[engine].launch(engine==='webkit'?{}:{channel:'chrome',args:['--disable-background-networking','--mute-audio']})
 try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errs=[],issues=[];p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))errs.push('external')})
 p.setDefaultTimeout(4500)
 await p.context().setOffline(true)
 const file=path.resolve('../POSCO_SEED_v08.html')
 if(engine==='webkit')await p.setContent(fs.readFileSync(file,'utf8'))
 else await p.goto(pathToFileURL(file).href)
 await p.evaluate(()=>document.fonts.ready.then(()=>Array.from(document.fonts).map(f=>f.status))).then(s=>assert(s.includes('loaded')&&!s.includes('error')))
 assert(await p.evaluate(async()=>{
 const fonts=await Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 20px Paperlogy','같은 입자를 찾아라')))
 return fonts.every(a=>a.length===1&&a[0].status==='loaded')&&document.querySelector('.brand img').naturalWidth===1605
 }))
 async function measure(state){
 for(const [width,height] of sizes){
 const key=width+'x'+height
 await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const errors=await p.evaluate((state)=>{
 const out=[],rect=el=>el.getBoundingClientRect(),bounds=rect(game)
 const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1
 const check=(sel,t)=>{const a=$(sel),b=$(t);if(a&&b&&rect(a).height&&rect(b).height&&overlap(rect(a),rect(b)))out.push(sel+'×'+t)}
 if(view!==state.split('_')[0])out.push('state '+view)
 for(const b of $$('button,.brand,.intro,.playHead,.cText,.resultInfo,.hintBox p,.fact,.tag,.photo p,.vnote,.pair p,.choose p,.return,.subject,.coverCopy h1,.coverCopy p,.steps,.screen,.tabs,.lead,.verdict h1,.detail,.zone')){
 const r=rect(b)
 if(!r.height)continue
 const label=b.id||b.className
 if(r.left<bounds.left-.6||r.right>bounds.right+.6||r.top<bounds.top-.6||r.bottom>bounds.bottom+.6)out.push('outside '+label)
 if(b.scrollWidth>b.clientWidth+2&&!b.matches('.card,.tile,.zoomed .subject')||b.matches('.cText')&&b.offsetTop+b.offsetHeight>b.parentElement.clientHeight)out.push('overflow '+label)
 if(b.matches('button:enabled')&&!b.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)))out.push('blocked '+label)
 }
 check('.coverCopy h1','nav');check('.zone','nav');check('.steps','footer');check('.screen','.tabs');check('#start','footer');check('.intro','nav');check('.brand','nav');check('.playHead','nav');check('.playHead','.grid');check('.playHead','.subject');check('.subject','.hintBox button');check('.hintBox button','.grid');check('.hintBox p','.grid');check('.resultInfo','.compare');check('.return','#credits');check('.results','nav');check('.grid','#credits');check('.photo img','.tabs');check('.fact','nav');check('.choose p','.card')
 if(view==='home'){
 for(const c of $$('.card'))if(c.offsetTop&&c.querySelector('.cText').offsetTop+c.querySelector('.cText').offsetHeight>c.offsetHeight+1)out.push('card label')
 for(const c of $$('.card').slice(1,5))if(rect(c).top<rect($('.intro p')).bottom-1)out.push('subtitle')
 }
 return [...new Set(out)]
 },state)
 if(errors.length)issues.push([state,key,...errors])
 if(frames[key]&&engine==='chromium'&&process.env.SHOTS)await p.screenshot({path:'../preview/'+frames[key]+'_'+state+'.jpg',quality:93})
 }
 }
 await measure('start');await p.tap('#start');await p.waitForSelector('.card');await measure('home');await p.locator('.card').nth(4).tap();await p.waitForSelector('#hint')
 await measure('play')
 await p.tap('#hint');await p.waitForSelector('#zoom')
 await measure('play_hint')
 await p.tap('#zoom');await measure('play_zoom')
 await p.tap('[data-pid="4_1"]');await p.waitForSelector('.pair')
 await measure('result')
 await p.tap('#original');await p.waitForSelector('.photo img')
 await measure('result_photo')
 await p.tap('#industry');await p.waitForSelector('.film');await measure('result_industry')
 await p.tap('#retry');await p.waitForSelector('#hint');await p.waitForTimeout(310)
 await p.tap('[data-pid="4_0"]');await p.waitForSelector('.success .film');await measure('result_win')
 fs.writeFileSync('../preview/'+engine+'.json',JSON.stringify({engine,sizes,states:9,issues,errs},null,1))
 console.log(engine,issues.length,errs,JSON.stringify(issues.slice(0,24)))
 if(issues.length||errs.length)process.exitCode=1
 }finally{await browser.close()}
}
run(process.argv[2]||'chromium').catch(e=>{console.error(e);process.exitCode=1})
