const sharp=require('sharp')
;(async()=>{
for(const state of ['start','home','scan','play','match','result']){
const items=[]
for(const [device,x,y,w] of [['Phone_P',20,20,310],['Pad_P',350,20,504],['Phone_L',874,20,534],['Pad_L',874,290,534]]){
const input=await sharp('../preview/'+device+'_'+state+'.jpg').resize(w).toBuffer()
items.push({input,left:x,top:y})
}
await sharp({create:{width:1428,height:712,channels:3,background:'#18243a'}}).composite(items).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile('../'+state+'.jpg')
}
})()
