function savedDish(key,best){
 const a=Array.from(key,Number),r=evaluate(a)
 if([1,2,3,4,5].includes(best?.[0]))r.score=best[0]
 if([1,2].includes(best?.[1])){
  r.method=best[1]
  const sweet=a.some(i=>i>=8)
  r.title=a.slice(0,2).map(i=>names[i]).join(' ')+(r.method===1?(sweet?' 콩포트':a.includes(5)?' 매운탕':a.includes(3)?' 포타주':' 스튜'):(sweet?' 팬케이크':a.includes(6)?' 오믈렛':a.includes(7)?' 그라탱':' 팬구이'))
 }
 return r
}
function cook(){
 if(busy)return
 if(chosen.length<2)return hint('재료가 두 가지 이상 필요해!')
 busy=true
 const a=chosen.slice().sort(),key=a.join(''),base=evaluate(a)
 let frameId,method,held=false,done=false
 const el=id=>pop.querySelector('#'+id)
 pop.classList.add('cooking')
 pop.oncancel=e=>{e.preventDefault();stop()}
 function stop(){
  cancelAnimationFrame(frameId);busy=false;done=true;pop.oncancel=null
  pop.classList.remove('cooking');pop.close()
 }
 function stage(n,title,guide,tools){
  pop.innerHTML='<small>STEP '+n+' / 3　·　'+base.list+'</small><h2>'+title+'</h2><div id="station"></div><div id="feedback"></div><p>'+guide+'</p><div id="tools">'+tools+'</div><button class="stop">그만두기 · 재료 유지</button>'
  pop.querySelector('.stop').onclick=stop
  if(!pop.open)pop.showModal()
  pop.scrollTop=0
 }
 let index=0
 function chop(){
  stage(1,names[a[index]]+' 손질하기　'+(index+1)+'/'+a.length,'점선을 따라 아래로 쓱 밀거나<br>점선을 하나씩 눌러 썰어 줘!','')
  const board=el('station')
  let cuts=0
  for(let i=0;i<3;i++){
   const piece=new Image()
   piece.src='1f'+pics[a[index]]+'.svg';piece.className='piece'
   piece.style.clipPath='inset(0 '+(2-i)*100/3+'% 0 '+i*100/3+'%)'
   board.append(piece)
  }
  for(let j of [-1,1]){
   const line=document.createElement('button')
   line.className='cut';line.ariaLabel=j<0?'왼쪽 썰기':'오른쪽 썰기'
   line.style.left='calc(50% + '+(j*24-22)+'px)'
   let start
   line.onpointerdown=e=>{start=e.clientY;line.setPointerCapture(e.pointerId)}
   line.onpointermove=e=>{if(line.hasPointerCapture(e.pointerId)&&e.clientY-start>44)slice()}
   line.onclick=slice
   function slice(){
    if(line.disabled)return
    line.disabled=true;board.children[j+1].style.translate=j*17+'px 5px'
    el('feedback').textContent=++cuts===2?'손질 완료!':'싹둑!'
    if(cuts===2)setTimeout(()=>{if(!done)++index<a.length?chop():choose()},360)
   }
   board.append(line)
  }
 }
 function choose(){
  stage(2,'어떻게 익힐까?','냄비에서는 불을 조절하고<br>팬에서는 양면을 노릇하게 구워 봐!','<button class="work" id="pot">끓이기</button><button class="work" id="grill">굽기</button>')
  el('station').innerHTML='<div>'+a.map(img).join('')+'</div>'
  el('pot').onclick=()=>heat(1);el('grill').onclick=()=>heat(2)
 }
 function heat(m){
  method=m
  const boil=m===1
  stage(3,boil?'보글보글 끓이기':'노릇노릇 굽기',boil?'버튼을 누르면 불이 세지고 떼면 약해져.<br>초록 구간에서 총 3초간 끓여 줘!':'바늘이 초록 구간에 오면 뒤집어 줘.<br>뒷면도 알맞게 익으면 접시에 담아 줘!', '<div id="meter"><span></span><i id="needle"></i></div><button class="work" id="fire">'+(boil?'꾹 눌러 불 조절':'뒤집기')+'</button>')
  el('station').innerHTML='<div id="vessel" class="'+(boil?'':'pan')+'">'+a.map(img).join('')+'</div>'
  const fire=el('fire'),needle=el('needle'),info=el('feedback'),vessel=el('vessel')
  let level=0,last=performance.now(),progress=0,over=0,side=0,hits=0
  function zone(){
   const bar=el('meter').firstChild
   bar.style.left=(boil?38:side?45:55)+'%';bar.style.width=(boil?38:26)+'%'
  }
  zone()
  info.textContent=boil?"불을 올려 줘":"앞면을 익히는 중…"
  if(boil){
   fire.onpointerdown=e=>{fire.setPointerCapture(e.pointerId);held=true}
   fire.onlostpointercapture=fire.onpointerup=fire.onpointercancel=()=>held=false
   fire.onkeydown=e=>{if([' ','Enter'].includes(e.key))held=true}
   fire.onkeyup=fire.onblur=()=>held=false
   fire.oncontextmenu=e=>e.preventDefault()
  }else fire.onclick=()=>{
   if(level>=(side?45:55)&&level<=(side?71:81))hits++
   if(side)return finish(hits-1,'알맞게 구운 면 '+hits+' / 2')
   side=1;level=0;zone();fire.textContent='접시에 담기'
   info.textContent=hits?'앞면 성공!':'앞면은 조금 아쉬워!'
   vessel.animate([{transform:'rotateX(0)'},{transform:'rotateX(180deg)'}],350)
  }
  function tick(now){
   if(done)return
   const dt=document.hidden?0:Math.min(.06,(now-last)/1000);last=now
   if(boil){
    level=Math.max(0,Math.min(100,level+dt*(held?47:-31)))
    if(level>=38&&level<=76)progress+=dt
    if(level>76)over+=dt
    info.textContent=(level>76?'너무 뜨거워! 손을 떼 줘':level<38?'불을 올려 줘':'딱 좋아!')+' · '+progress.toFixed(1)+' / 3초'
    vessel.style.background=level>76?'#f57436':level<38?'#ffe69b':'#ffbc54'
    if(progress>=3)return finish(over<.6?1:over<2?0:-1,over<.6?'불 조절 성공!':'과열 '+over.toFixed(1)+'초')
   }else{
    level=Math.min(100,level+dt*(side?29:25))
    for(const food of vessel.children)food.style.filter='sepia('+level+'%) brightness('+(125-level*.7)+'%)'
    if(level===100)info.textContent=side?"지금 접시에 담아 줘!":"지금 뒤집어 줘!"
   }
   needle.style.left=level+'%'
   frameId=requestAnimationFrame(tick)
  }
  tick(last)
 }
 function finish(delta,label){
  if(done)return
  stop()
  const dish=savedDish(key,[Math.min(5,Math.max(1,base.score+delta)),method])
  const old=records[key]
  if(!old||old.score<=dish.score)records[key]=dish
  a.forEach(i=>bag[i]--)
  saveField();resetFood()
  modal('<small>'+(!old?'새로운 요리 발견!':old.score<dish.score?'최고 기록 갱신!':'요리 완성!')+'</small><img width="108" src="1f'+(method===1?'372':'967')+'.svg"><h2>'+dish.title+'</h2>'+stars(dish.score)+'<p>'+label+'</p><small>재료 궁합 '+base.score+'점 · 조리 '+(delta>0?'+':'')+delta+'점</small><p>'+dish.list+'</p>','다시 요리하기')
 }
 chop()
}
