function ring(z,x,y,r,ry,stroke,line=1,from=0,to=tau){
 z.beginPath();z.ellipse(x,y,r,ry,0,from,to);z.lineWidth=line;z.strokeStyle=stroke;z.stroke()
}
function disk(z,x,y,r,h,fill){
 z.beginPath();z.ellipse(x,y,r,h,0,0,tau);z.fillStyle=fill;z.fill()
}
function glow(z,x,y,w,h,color){
 z.save();z.translate(x,y);z.scale(w,h)
 let g=z.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent')
 z.globalCompositeOperation='lighter';disk(z,0,0,1,1,g);z.restore()
}
function steel(z,r){
 let g=z.createLinearGradient(480-r,0,480+r,0)
 ;['#02132e','#e6f7ff','#34669b','#0c2247','#112f59','#7197c5','#dbeaff','#3e6994','#16284a','#0d2341','#04162d','#0c2654','#4476a5','#87b4df','#fff','#508adb','#19376c','#01092b','#133360','#aacfff','#122544'].forEach((c,i)=>g.addColorStop(i/20,c))
 return g
}
function rim(z,y,rx,ry,depth,top){
 const g=steel(z,rx)
 z.beginPath();z.ellipse(480,y+depth,rx,ry,0,0,pi);z.lineTo(480-rx,y);z.ellipse(480,y,rx,ry,0,pi,0,true);z.closePath();z.fillStyle=g;z.fill()
 ring(z,480,y+depth,rx,ry,'#80c7ff88',1,0,pi)
 disk(z,480,y,rx,ry,top);ring(z,480,y,rx,ry,'#a2dbffb0',1.7)
}
function ball(z,x,y,r){
 const g=z.createRadialGradient(x-r*.22,y-r*.33,0,x,y,r)
 ;['#d1eeff','#435980','#142c54','#07142b','#001025','#11469a','#62caff','#173f8e'].forEach((c,i)=>g.addColorStop(i/7,c))
 disk(z,x,y,r,r,g);disk(z,x-r*.31,y-r*.47,r*.42,r*.22,'#ffffffdf');disk(z,x+r*.52,y+r*.15,r*.1,r*.18,'#b2f5ff')
}
function platform(){
 const z=layer.getContext('2d')
 glow(z,480,381,450,363,'#0d459aaa')
 glow(z,480,632,446,102,'#0649d4d9')
 for(let j=0;j<78;j++){
 let dx=301*sin(j*2.399963),y=631+61*Math.sqrt(1-dx*dx/(326*326))
 glow(z,480+dx,y,8+4*cos(j*.32),32+21*abs(cos(j*.73)),'#0c78ec13')
 }
 for(let i=0;i<360;i++){
 const a=i*tau/360,r=263
 let major=i%15===0
 z.strokeStyle=major?'#9edffea1':'#6aaeff5f';z.lineWidth=major?1.8:1;z.beginPath();z.moveTo(480+r*cos(a),380+r*sin(a));z.lineTo(480+(r+(major?10:3))*cos(a),380+(r+(major?10:3))*sin(a));z.stroke()
 }
 ring(z,480,380,255,255,'#80dcff45')
 ring(z,480,380,242,242,'#458bf439')
 for(let i=0;i<4;i++)ring(z,480,380,278,278,'#9bd5fe88',2,i*pi/2+.32,i*pi/2+.56)
 for(let i=0;i<125;i++){
 let a=i*2.399963,r=240+117*abs(sin(i*47.28)),x=480+r*cos(a),y=383+r*.84*sin(a)
 disk(z,x,y,.42+i%4*.37,.42+i%4*.37,'#97cdff70')
 }
 const top=z.createRadialGradient(480,604,0,480,604,343)
 top.addColorStop(0,'#2550b4');top.addColorStop(.6,'#0d3064');top.addColorStop(.94,'#07182d');top.addColorStop(1,'#3f6d9b')
 rim(z,626,326,62,18,'#000b25')
 ring(z,480,633,326,62,'#2383ff',4,0,pi)
 ring(z,480,632,326,62,'#92eaff',1.2,0,pi)
 rim(z,603,316,61,19,top)
 disk(z,480,603,301,54,'#031837');ring(z,480,603,300,54,'#236dec',3)
 for(let i=0;i<216;i++){
 const a=tau*i/216
 z.beginPath();z.moveTo(480+280*cos(a),603+48*sin(a));z.lineTo(480+295*cos(a),603+52*sin(a));z.strokeStyle=i%6?'#7abaff66':'#deffff';z.lineWidth=i%6?1:2;z.stroke()
 }
 rim(z,591,268,48,10,'#0a2344')
 ring(z,480,592,260,46,'#5cbfff',2)
 ring(z,480,591,219,37,'#459cff',1)
 for(let k=0;k<2;k++)for(let i=0;i<36;i++){
 let a=pi+(i+.5)*pi/36+k*.024,x=480+(282+k*18)*cos(a),y=601+48*sin(a),b=abs(cos(a))
 if(b<.52)continue
 let h=18+pow(b,3)*(67+36*cos(10*a+k*.8))+k*16
 let g=z.createLinearGradient(x-4,0,x+4,0)
 ;['#559fff','#123382','#219dff','#091e54','#cbf6ff'].forEach((c,j)=>g.addColorStop(j/4,c))
 z.fillStyle=g;z.globalAlpha=.55;z.fillRect(x-3,y-h,6,h);z.globalAlpha=1;ball(z,x,y-h,5+k)
 }
 glow(z,480,591,280,54,'#1268ff')
 glow(z,480,590,164,15,'#46baff')
 glow(z,480,589,84,6,'#defaff')
}
