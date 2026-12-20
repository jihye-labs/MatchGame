const fs=require('fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const data=b=>'data:image/webp;base64,'+b.toString('base64')

const {rounds:dataSet,refs}=require('./material.json')
dataSet.forEach((r,i)=>{
 r.variants=Array.from({length:6},(_,j)=>data(fs.readFileSync('assets/'+i+'_'+j+'.webp')))
 r.photo=data(fs.readFileSync('assets/research'+i+'.webp'))
 const {figure,ref}=r;delete r.figure;delete r.ref;Object.assign(r,{figure,ref})
})
const background=data(fs.readFileSync('assets/stage.webp'))
const html=read('template.html').replace('@LOGO@',fs.readFileSync('assets/POSCO_CI.png').toString('base64')).replace('/*OFL*/',()=>read('Paperlogy.txt')).replace('/*STYLE*/',()=>(read('style.css')+'\n'+read('upgrade.css')).replace('@ROOM@',background).replace(/@FONT(\d+)@/g,(_,w)=>fs.readFileSync('Paperlogy-'+w+'.woff2').toString('base64'))).replace('/*CODE*/',()=>[
 'const rounds='+JSON.stringify(dataSet),'const refs='+JSON.stringify(refs),'const marks='+read('points.json'),read('icons.js'),read('plinth.js'),read('sound.js').replace('const music=musicBus()',()=>read('music.js').replace('@BARK@',fs.readFileSync('assets/bark-loop.mp3').toString('base64'))+'\n const music=musicBus()'),read('industry.js'),read('show.js'),read('app.js')].join(';\n'))
fs.writeFileSync('../POSCO_SEED_v08.html',html)
