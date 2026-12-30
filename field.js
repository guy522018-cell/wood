const saved=JSON.parse(localStorage.woodField||'{}'),bag=saved.bag||Array(10).fill(0),ready=saved.ready||{}
function saveField(){localStorage.woodField=JSON.stringify({bag,ready})}
const world=document.createElement('canvas')
world.width=2000;world.height=1400
let c=world.getContext('2d'),seed=42
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function oval(x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
}
function rect(x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function tree(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 oval(0,0,56,16,'#54863866')
 rect(-15,-80,30,83,8,'#985636');rect(-10,-70,8,67,4,'#be7942')
 let leaf=rand()<.5?'#75bd45':'#63b952'
 for(let [a,b,r] of [[-30,-68,41],[27,-67,45],[0,-98,54]]){
 oval(a,b,r,r,'#388852');oval(a,b-9,r-2,r-4,leaf);oval(a-10,b-24,r*.62,r*.48,'#99d749')
 oval(a-18,b-31,8,4,'#cfeb64',-.5);oval(a-5,b-35,5,3,'#cfeb64',.5)
 }c.restore()
}
rect(0,0,2000,1400,0,'#adde66')
for(let i=0;i<3100;i++){
 let x=rand()*2000,y=rand()*1400
 oval(x,y,3,7,'#8bca56',-.6);oval(x+6,y,3,6,'#8bca56',.6)
 if(rand()<.09){
 let f=rand()<.7?'#fffbe3':'#ffa790'
 for(let j=0;j<5;j++)oval(x+5*Math.sin(j*1.257),y+5*Math.cos(j*1.257),4,4,f)
 oval(x,y,4,4,'#ffbd29')
 }}
for(let [w,col] of [[112,'#99ce55'],[100,'#efc87b'],[88,'#ffe19b']]){
 c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath()
 c.moveTo(260,680);c.bezierCurveTo(650,430,1080,920,1720,510)
 c.moveTo(1000,480);c.bezierCurveTo(1000,750,830,810,1110,1190);c.stroke()
}
for(let i=0;i<45;i++)tree(rand()*2000,rand()*240,.8+rand()*.6)
for(let y=260;y<1500;y+=95)for(let x of [50,150,1850,1950])tree(x+rand()*55-25,y,1.1)
for(let x=0;x<2100;x+=90)tree(x,1430,1.2)
for(let [x,y] of [[380,437],[530,410],[690,385],[764,460],[1190,409],[1265,404],[460,866],[590,920],[780,1040],[1300,1140],[1730,760],[310,1050],[1590,377]])tree(x,y,1.1)
for(let y of [480,585]){
 rect(1250,y-45,354,94,30,'#b87642')
 rect(1250,y-45,354,85,30,'#dc9854')
 for(let x=1270;x<1580;x+=32)oval(x,y+24,6,3,'#be7b42')
}
for(let [r,col] of [[22,'#81c75c'],[12,'#fce4a3'],[0,'#b3f5e9'],[-9,'#57cdd5'],[-29,'#44bcd2']])oval(1550,980,204+r,146+r,col)
for(let i=0;i<38;i++)oval(1405+rand()*290,910+rand()*135,11,2,'#93e9ed')
for(let x of [516,844,1100])for(let i=0;i<4;i++){
 rect(x+i*40,1010,15,55,6,'#a4592d');rect(x+i*40,1010,11,50,6,'#ffcb76')
 rect(x,1030,140,12,4,'#d48748')
}
function sprite(src){let p=new Image();p.src=src;return p}
const house=sprite('house.svg'),hero=sprite('walker.svg'),items=pics.map(p=>sprite('1f'+p+'.svg'))
const sites=[[1000,500,-1],[850,650,1],[1135,680,0],[620,550,8],[610,750,9],[340,590,1],[400,790,9],[480,460,8],[1300,480,0],[1425,480,2],[1550,480,4],[1300,585,3],[1425,585,4],[1550,585,2],[1360,945,5],[1510,850,5],[1700,1060,5],[920,950,6],[1100,940,7],[720,1110,6],[1180,1150,7],[820,805,9],[1160,820,2]]
for(let [x,y,i] of sites.slice(1)){
 if(i===5)continue
 oval(x,y,33,12,'#58863466')
 if(i===6||i===7){rect(x-28,y-24,56,29,6,'#ba7541');rect(x-32,y-27,64,9,4,'#f6b960')}
 else for(let j=-1;j<=1;j++)oval(x+j*17,y-13,11,21,j?'#429852':'#72bb34',j*.95)
}
c=mapView.getContext('2d')
let x=1000,y=680,zoom,cx,cy,goal,near,prev=0,until=0,keys=new Set()
function notice(t){message.textContent=t;until=performance.now()+2000}
function outsideAgain(){if(busy)return;resetFood();document.body.classList.add('field');goal=null;keys.clear()}
const distance=([a,b])=>Math.hypot(x-a,y-b)
function useSite(s){
 if(!s||distance(s)>88)return
 goal=null
 let i=s[2]
 if(i===-1){document.body.classList.remove('field');keys.clear();render();if(bag.filter(Boolean).length<2)hint('숲에서 두 종류를 모아 와 줘!');return}
 if(ready[s]>Date.now())return notice('다시 자라는 중이야!')
 ready[s]=Date.now()+30000;bag[i]++;saveField();notice(names[i]+' +1   ·   가방에 '+bag[i]+'개')
}
bagBtn.onclick=()=>modal('<h2>내 가방</h2>'+bag.map((n,i)=>n?'<article>'+names[i]+' × '+n+'</article>':'').join('')+(!bag.some(Boolean)?'재료를 눌러 수확해 봐!':''))
homeBtn.onclick=()=>goal={point:sites[0],site:sites[0]}
action.onclick=()=>near?useSite(near):help()
mapView.onpointerdown=e=>{
 let a=clamp(e.clientX/zoom+cx,230,1770),b=clamp(e.clientY/zoom+cy,280,1230)
 let site=sites.find(([u,v,i])=>i<0?Math.abs(u-a)<110&&b<v+20&&b>v-190:Math.hypot(u-a,v-32-b)<49)
 goal={point:site||[a,b],site}
}
onkeydown=e=>{
 if(pop.open||!document.body.classList.contains('field'))return
 let k=e.key.toLowerCase()
 if([' ','e'].includes(k)){e.preventDefault();if(!e.repeat)useSite(near)}
 if(['arrowup','arrowdown','arrowright','arrowleft','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);goal=null}
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
function badge(a,b,t,color='#774328'){
 c.font='19px j';let w=c.measureText(t).width+28
 rect(a-w/2,b-16,w,32,16,color);c.fillStyle='#fffbe4';c.textAlign='center';c.fillText(t,a,b+6)
}
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
function frame(t){
 requestAnimationFrame(frame)
 let step=Math.min(40,t-prev)*.28;prev=t
 if(!document.body.classList.contains('field')||pop.open){keys.clear();return}
 let held=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup')
 if(goal){
 if(distance(goal.point)<(goal.site?68:step+1)){let s=goal.site;goal=null;if(s)useSite(s)}
 else{dx=goal.point[0]-x;dy=goal.point[1]-y}
 }
 let len=Math.hypot(dx,dy)
 if(len){x=clamp(x+dx/len*step,230,1770);y=clamp(y+dy/len*step,280,1230)}
 near=sites.filter(s=>distance(s)<88).sort((a,b)=>distance(a)-distance(b))[0]
 action.textContent=!near?'조작법':near[2]<0?'주방 입장':ready[near]>Date.now()?'성장 중':near[2]===5?'낚시하기':'수확하기'
 bagBtn.textContent='가방  '+bag.reduce((a,b)=>a+b,0)
 if(t>until)message.textContent=near?(near[2]<0?'주방에 들어가 요리해 봐!':names[near[2]]+' · '+(ready[near]>Date.now()?Math.ceil((ready[near]-Date.now())/1000)+'초 뒤 수확':'버튼이나 스페이스로 획득')):bag.filter(Boolean).length>=2?'빨간 지붕 주방에서 요리해 봐!':'재료를 눌러 두 종류 이상 모아 봐!'
 let w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio)
 if(mapView.width!==Math.floor(w*d)||mapView.height!==Math.floor(h*d)){mapView.width=w*d;mapView.height=h*d}
 zoom=Math.max(w/1640,h/1140,Math.min(1.35,w/600,h/690))
 cx=clamp(x-w/zoom/2,0,2000-w/zoom);cy=clamp(y-h/zoom*.56,0,1400-h/zoom)
 c.setTransform(d*zoom,0,0,d*zoom,-cx*d*zoom,-cy*d*zoom)
 c.drawImage(world,0,0);c.drawImage(house,885,305,230,201);badge(1000,494,'숲속 주방')
 badge(1425,381,'햇살 텃밭');badge(525,369,'열매 숲');badge(1020,1080,'구름 목장');badge(1550,987,'달빛 연못')
 for(let s of sites.slice(1)){
 let [u,v,i]=s
 if(ready[s]>Date.now()){badge(u,v-25,Math.ceil((ready[s]-Date.now())/1000)+'초','#527947');continue}
 let b=v-35+4*Math.sin(t/370+u)
 oval(u,b,32,32,s===near?'#ffda59':'#fffbe7')
 c.drawImage(items[i],u-23,b-23,46,46)
 }
 if(goal)oval(goal.point[0],goal.point[1],13,6,'#ffffffaa')
 oval(x,y,39,12,'#59733566')
 c.drawImage(hero,x-52,y-99-(len?Math.abs(Math.sin(t/90))*9:Math.sin(t/450)*2),104,104)
}
render();requestAnimationFrame(frame)
