// Only expose this HTML at a fresh random URL on one private interface.
// The QR display page is available on the Mac's loopback address only.
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const QRCode=require('./QRCode')
const game=fs.readFileSync(path.resolve(__dirname,'../POSCO_SEED_v08.html'))
function start(ip){
 const ticket=crypto.randomBytes(12).toString('hex')
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'+ticket||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':game.length,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'})
  res.end(game)
 })
 server.listen(0,ip,()=>{
 const link='http://'+ip+':'+server.address().port+'/'+ticket
 const code=new QRCode(-1,0);code.addData(link);code.make()
 const size=code.getModuleCount()
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 '+(size+8)+' '+(size+8)+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/>'
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(code.isDark(y,x))svg+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>'
 svg+='</svg>'
 const local=http.createServer((req,res)=>{
 if(req.url!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end('<!doctype html><html lang="ko"><title>POSCO SEED</title><style>body{text-align:center;color:white;background:#101114;font-family:system-ui;padding:4vh 1em}svg{display:block;width:min(44vh,80vw);margin:2em auto}p{color:#bfc2cf}</style><h1>POSCO SEED</h1>Mac과 같은 Wi-Fi에 연결하고 휴대폰 카메라로 스캔하세요.'+svg+'<p>'+link+'</p>터미널에서 Control + C를 누르면 공유가 끝납니다.</html>')
 })
 local.listen(0,'127.0.0.1',()=>{
 console.log('휴대폰 게임 주소　'+link)
 const qrUrl='http://127.0.0.1:'+local.address().port+'/'
 console.log('Mac의 QR 화면　'+qrUrl)
 if(ip!=='127.0.0.1'&&process.platform==='darwin')require('node:child_process').spawn('open',[qrUrl])
 })
 })
}
if(process.argv.includes('--test'))start('127.0.0.1')
else{
 const addresses=Object.entries(os.networkInterfaces()).sort(([a],[b])=>a==='en0'?-1:b==='en0'?1:0).flatMap(([k,v])=>/^en\d+$|^eth\d+$|^wlan\d+$|^Wi-Fi/.test(k)?v:[]).filter(a=>!a.internal&&a.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
 if(!addresses.length){console.log('사설 Wi-Fi 네트워크 연결을 확인해 주세요.');process.exitCode=1}
 else start(addresses[0].address)
}
