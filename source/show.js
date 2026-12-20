// Stage transitions share the same source particle and verification point as play.
function orbit(host,mode,id){
 const cv=canvas(900),z=cv.getContext('2d'),rng=seedRng(349)
 const stars=Array.from({length:115},()=>[rng()*tau,160+rng()*276,rng(),rng()])
 cv.setAttribute('aria-hidden','true');host.prepend(cv)
 const origin=performance.now()
 let last=-50
 function paint(t){
  z.clearRect(0,0,900,900)
  z.save();z.translate(450,450)
  const won=mode==='won',scan=mode==='scan',r=won?257:318
  glow(z,0,0,444,443,won?'#0b72ffb0':'#0946ae9c')
  glow(z,-90,-45,281,282,'#167fff77')
  for(let i=0;i<4;i++){
   const radius=r+i*16
   ring(z,0,0,radius,radius,'#81cded35',1.4)
   const a=t*(i%2?-.43:.28)+i*1.66
   ring(z,0,0,radius,radius,i%2?'#82ffde':'#5bafff',i===1?3:1.8,a,a+.72)
   const x=cos(a)*radius,y=sin(a)*radius
   glow(z,x,y,34,34,'#108cff');disk(z,x,y,4,4,'white')
  }
  for(let k=0;k<144;k++){
   const a=k*tau/144+.055*t,w=k%12===0?21:k%3?4:9
   segment(z,cos(a)*(r+27),sin(a)*(r+27),cos(a)*(r+27+w),sin(a)*(r+27+w),k%12?'#93dfff70':'#c2fdff',k%12?1.5:3)
  }
  for(const [a,d,s,b] of stars){
   const m=won?((d/446+ramp(t,.4,1.7)*1.42)%1)*491:d+12*sin(t+s*8)
   const x=m*cos(a+t*.08),y=m*sin(a+t*.08)
   z.globalAlpha=.55+.43*sin(b*24+t*1.6)
   if(won)segment(z,x,y,x*1.06,y*1.06,b>.5?'#65ffcc':'#6cbfff',1+s*2)
   else{disk(z,x,y,1+s*2.2,1+s*2.2,'#dbffff');if(s>.8)glow(z,x,y,19,19,'#5cd6ff')}
  }
  z.globalAlpha=1
  if(!scan&&!won){
   z.rotate(-.34);ring(z,0,0,430,151,'#79d8ff7c',2)
   const a=t*.73;glow(z,430*cos(a),151*sin(a),49,49,'#53eeff')
  }
  z.restore()
 }
 function draw(now){
  if(!cv.isConnected)return
  if(now-last>=(mode==='start'?40:28)){last=now;paint((now-origin)/1000)}
  requestAnimationFrame(draw)
 }
 paint(.2);if(!reduced)requestAnimationFrame(draw)
}
function startScreen(){
 seedAudio.stop();closeInfo(true);streak=0;round=-1;list=[];used=false;selected=null;release(-1)
 scene('start','<div class="opening"><div class="coverCopy"><div class="zone">포스코의 AI 소재 탐험</div><h1>포스코의<br><em>소재를 찾아라!</em></h1><p>작은 입자 하나에 숨겨진 배터리의 비밀</p><button class="primary" id="start"><i></i>GAME START</button></div><div class="heroCore"><div class="orb"></div><div class="laser"></div></div></div>')
 orbit($('.heroCore'),'start');show($('.orb'),'0_0',0,'',820)
 if(document.hidden)seedAudio.music.end()
 else if(unlocked)seedAudio.music.mode('idle')
 $('#start').onclick=enterDeck
}
let unlocked=false
function enterDeck(){
 if(view!=='start'||busy||!dialog.hidden)return
 unlocked=true;seedAudio.music.mode('lobby');seedAudio.play('on')
 lock(true);clearTimeout(idle);$('#start').disabled=true
 $('.opening').classList.add('depart')
 later(()=>home(true),reduced?30:530)
}
function scan(){
 const r=rounds[round]
 if(!reduced)seedAudio.play('scan')
 scene('scan','<div class="lab"><div class="zone">PARTICLE SCAN</div><div class="scanCore"><div class="orb"></div><div class="laser"></div></div><div class="scanLabel"><h2>'+r.name+' '+r.suffix+'</h2><p>입자 확대</p><div></div></div></div>',true)
 const id=uid(round,0)
 orbit($('.scanCore'),'scan',id)
 const obj=show($('.orb'),id,0,'',770)
 if(!reduced){
  later(()=>{obj.trace();$('.scanLabel p').textContent='입자 윤곽 확인'},645)
  later(()=>{mark($('.orb'),id);$('.scanLabel p').textContent='비교 지점 확인';seedAudio.play('lock')},1510)
  later(()=>{
   const el=$('.scanCore'),box=el.getBoundingClientRect(),m=main.getBoundingClientRect()
   const wide=m.width/m.height>1.2
   const x=m.width*(wide?.2:m.width/m.height>=.63?.302:.5)+m.left-box.x-box.width/2
   const y=m.height*(wide?.48:.34)+m.top-box.y-box.height/2
   el.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px) scale(.52)',opacity:.2}],{duration:470,fill:'forwards',easing:'cubic-bezier(.54,0,.31,1)'})
   $('.lab').classList.add('arrive')
  },2400)
 }
 later(play,reduced?180:2880)
}
function victory(){
 const id=uid(round,0)
 scene('won','<div class="finish"><div class="impact"><div class="orb"></div></div><div class="burst"><div class="markWin"><svg viewBox="0 0 116 106"><path d="M6 58L41 94 110 12"/></svg><strong data-echo="MATCH">MATCH</strong></div><p>같은 입자를 찾았어요!</p></div></div>',true)
 const orb=$('.orb')
 orbit($('.impact'),'won')
 show(orb,id,0,'solid',680).style.opacity='.24'
 const piece=show(orb,id,0,'solid',680)
 if(!reduced)piece.animate([{transform:'translate(48%,-22%) rotate('+selected.angle+'deg) scale(.72)'},{transform:'rotate(0deg)'}],{duration:515,easing:'cubic-bezier(.24,.66,.33,1)'})
 later(()=>results(true),reduced?510:1850)
}
function results(ok){
 const r=rounds[round]
 scene('result','<div class="results '+(ok?'success':'miss')+'"><section class="compare"><div class="tabs"><button id="industry">산업 활용</button><button id="overlay">입자 비교</button><button id="original">참고 SEM</button></div><div id="visual"></div></section>'+
 '<section class="resultInfo"><div class="verdict"><div class="eyebrow">'+icon(ok?'ok':'focus')+(ok?'MATCH':'COMPARE')+(streak>=2?'&emsp;·&emsp;STREAK × '+streak:'')+'</div><h1></h1><p class="lead"></p></div>'+
 '<div class="fact"><div class="label">NO. '+N(round)+'&emsp;/&emsp;'+r.kind+'</div><h2>'+r.name+' '+r.suffix+'</h2><p class="spec">'+r.spec+'</p><p class="detail">'+r.detail+'</p></div>'+
 '<div class="actions"><button class="primary" id="retry">'+icon('retry')+'다시 하기</button><button class="primary" id="next">다음 카드'+icon('next')+'</button></div><div class="return"><i><b></b></i><span></span></div></section></div>')
 guard=performance.now()+(ok?150:310)
 $('#next').onclick=()=>begin((round+1)%6);$('#retry').onclick=()=>begin(round)
 const switchTab=(tab)=>{
  const app=tab==='industry'
  for(const b of $$('.tabs button'))b.disabled=b.id===tab
  $('.verdict h1').textContent=app?r.use:ok?'같은 입자예요!':'다른 입자예요'
  $('.lead').textContent=app?r.effect:ok?(used?'두 후보 중 같은 입자를 골랐어요.':'힌트 없이 같은 입자를 찾았어요.'):'실선과 점선의 모양을 비교해 보세요.'
  $('.detail').textContent=app?r.application:r.detail
  if(app){
   motorScene($('#visual'),uid(round,0));resetReturn()
   const film=$('.film')
   if(!reduced)later(()=>{if(film.isConnected&&dialog.hidden)seedAudio.play('drive')},1310)
  }
  else compare(tab==='original',ok)
 }
 for(const b of $$('.tabs button'))b.onclick=()=>{if(!blocked()){seedAudio.play('tab');switchTab(b.id)}}
 switchTab(ok?'industry':'overlay')
}
