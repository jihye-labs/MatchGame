const pw=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await pw.chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const tour=async(name,width,height,i)=>{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width,height}})
 p.on('pageerror',e=>console.error(e));p.setDefaultTimeout(6000)
 const shot=async(key,ms=0)=>{await p.waitForTimeout(ms);await p.screenshot({path:'../preview/'+name+'_'+key+'.jpg',quality:94})}
 await p.context().setOffline(true);await p.goto(pathToFileURL(path.resolve('../POSCO_SEED_v08.html')).href)
 await shot('start',800);await p.tap('#start')
 await p.waitForSelector('.card:enabled');await shot('home',260)
 const box=await p.locator('.card').nth(i).boundingBox();await p.touchscreen.tap(box.x+box.width*0.5,box.y+box.height*0.5)
 await p.waitForSelector('.scanCore');await shot('scan',1750)
 await p.waitForSelector('#hint');await shot('play',700)
 await p.tap('[data-pid="'+i+'_0"]');await p.waitForSelector('.finish')
 await shot('match',1030)
 await p.waitForSelector('#industry')
 await shot('cell',745);await shot('pack',675);await shot('result',1640)
 await p.tap('#overlay');await shot('compare',800)
 await p.tap('#original');await shot('sem',350)
 }
 for(const pair of [[['Desk',1366,768,3],['Phone_P',390,844,5]],[['Pad_L',1024,768,0],['Phone_L',844,390,2],['Pad_P',768,1024,1]]])await Promise.all(pair.map(args=>tour(...args)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
