const account=document.querySelector('#account')
let session=JSON.parse(localStorage.woodSession||'null'),sending=false,conflict=false
function snapshot(){return {bag:[...bag],ready:{...ready},recipes:Object.keys(records),best:Object.fromEntries(Object.entries(records).map(([k,r])=>[k,[r.score,r.method||0]]))}}
function restore(data){
 bag.splice(0,10,...names.map((_,i)=>Math.max(0,Number(data.bag[i])||0)))
 for(const key in ready)delete ready[key]
 for(const s of sites)if(Number(data.ready[s]))ready[s]=Number(data.ready[s])
 records={}
 for(const key of data.recipes)if(/^[0-9]{2,4}$/.test(key))records[key]=savedDish(key,data.best?.[key])
 chosen=[];goal=null;render()
}
async function rpc(token,expected,payload){
 const res=await fetch('https://yhqczunstvnlybfozkpe.supabase.co/rest/v1/rpc/wood_sync',{
 method:'POST',headers:{apikey:'sb_publishable_OJi3BhxMZMv_OnNMe2bTGw_WasXZlCR','Content-Type':'application/json'},
 body:JSON.stringify({token,expected,payload}),signal:AbortSignal.timeout(12000),keepalive:true})
 if(!res.ok)throw Error('연결 실패')
 return res.json()
}
function cache(){
 localStorage.woodSession=JSON.stringify(session)
 account.textContent=conflict?'기록 확인':session.dirty?'저장 대기':'내 계정'
}
function saveField(){
 if(!session){
 localStorage.woodField=JSON.stringify({bag,ready})
 localStorage.woodRecipes=JSON.stringify(records)
 return
 }
 session.data=snapshot();session.dirty=true;cache();sync()
}
async function sync(){
 if(!session||sending||conflict||busy&&!session.dirty)return
 sending=true
 const current=session, sent=current.data,write=current.dirty
 try{
 const result=await rpc(current.token,write?current.rev:undefined,write?sent:undefined)
 if(current!==session)return
 if(!result){conflict=true;cache();return}
 if(write){current.rev=result.rev;current.dirty=current.data!==sent}
 else if(result.rev>current.rev){
 if(current.dirty)conflict=true
 else if(!busy){Object.assign(current,result);restore(result.data)}
 }
 cache()
 }catch{account.textContent='연결 확인'}
 finally{sending=false}
 if(session===current&&current.data!==sent&&current.dirty)sync()
}
function loginMenu(){
 if(busy)return
 if(!session){
 modal('<h2>숲속 계정</h2><small>로그인 없이도 이 기기에 저장돼요.</small><p>처음이라면 지금까지 모은 재료와 요리책으로 계정을 만드세요.</p><button id="createAcc">새 계정 만들기</button><hr><form id="sign"><input required type="password" autocomplete="current-password" aria-label="비밀 코드" placeholder="기존 계정의 비밀 코드"><button>코드로 로그인</button></form><small>기존 계정으로 로그인해도 게스트 기록은 별도로 남아요.</small>','게스트로 계속하기')
 createAcc.onclick=()=>connect()
 sign.onsubmit=e=>{e.preventDefault();connect(sign.querySelector('input').value.trim().toLowerCase().replace(/[\s-]/g,''))}
 return
 }
 modal('<h2>내 숲속 계정</h2><small>'+account.textContent+'</small>'+(conflict?'<p>다른 기기에서 기록이 바뀌었어요. 이 기기에서 아직 저장하지 못한 변경을 버리고 클라우드 기록을 불러올까요?</p><button id="reloadSave">클라우드 기록 사용</button>':'<button id="retry">지금 동기화</button>')+'<button id="showCode">로그인 코드 보기</button><button id="logout">로그아웃</button><small>로그아웃하기 전에 코드를 보관하세요.</small>')
 showCode.onclick=displayCode
 if(conflict)reloadSave.onclick=async()=>{
 try{let r=await rpc(session.token);restore(r.data);Object.assign(session,r,{dirty:false});conflict=false;cache();loginMenu()}catch{modal('다시 연결해 주세요.')}}
 else retry.onclick=async()=>{await sync();loginMenu()}
 logout.onclick=()=>{
 if(session.dirty)return modal('저장 대기 중이에요. 먼저 동기화해 주세요.')
 localStorage.removeItem('woodSession');location.reload()
 }
}
function displayCode(){
 modal('<h2>나의 비밀 코드</h2><code>'+session.token.match(/.{5}/g).join('-')+'</code><p>다른 기기에서 이 코드로 로그인하세요. 코드가 있으면 누구나 기록을 사용할 수 있어요.</p><small>분실 시 복구할 수 없으니 안전하게 보관하세요.</small><button id="copyKey">코드 복사</button>')
 copyKey.onclick=async()=>{try{await navigator.clipboard.writeText(session.token);copyKey.textContent='복사 완료'}catch{copyKey.textContent='코드를 길게 눌러 복사하세요'}}
}
async function connect(key){
 const create=key===undefined
 const token=create?Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>v.toString(16).padStart(2,'0')).join(''):key
 if(!/^[a-f0-9]{40}$/.test(token))return modal('코드 40자리를 확인해 주세요.')
 pop.innerHTML='기록을 연결하고 있어요…'
 pop.oncancel=e=>e.preventDefault()
 try{
 const r=await rpc(token,create?0:undefined,create?snapshot():undefined)
 if(!r)return modal('등록되지 않은 코드예요.')
 restore(r.data);session={token,...r,dirty:false};cache()
 if(create)displayCode()
 else modal('로그인했어요! 가방과 요리책을 불러왔어요.')
 }catch{modal('연결에 실패했어요. 인터넷 연결을 확인해 주세요.')}
 finally{pop.oncancel=null}
}
account.onclick=loginMenu
if(session){restore(session.data);cache();sync()}
else render()
addEventListener('online',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden||session?.dirty)sync()})
setInterval(()=>{if(!document.hidden&&!pop.open)sync()},15000)
requestAnimationFrame(frame)
// Keep other tabs from continuing to use an account after sign-out.
addEventListener('storage',event=>{
 if(event.key!=='woodSession')return
 const next=JSON.parse(event.newValue||'null')
 if(next?.token!==session?.token)location.reload()
 else if(next&&!busy&&!session.dirty&&!sending&&next.rev>session.rev){
 session=next;restore(next.data);cache()
 }
})
