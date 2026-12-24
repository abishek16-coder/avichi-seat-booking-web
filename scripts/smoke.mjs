const base=process.env.BASE_URL||'http://localhost:4000';let fail=0
const check=(name,cond)=>{console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fail++}
const j=async(p,o={})=>{const r=await fetch(base+p,o);const t=await r.text();let b;try{b=JSON.parse(t)}catch{b=t}return{r,b}}
let{r,b}=await j('/api/seats');check('140 seats',r.ok&&b.seats.length===140);check('no phone/session leak',!JSON.stringify(b).match(/held_by|booked_by|phone/))
;({r,b}=await j('/api/events/current'));check('event no vip code',r.ok&&!('vip_access_code' in b))
;({r}=await j('/api/admin/bookings'));check('admin protected',r.status===401)
;({r}=await j('/api/bookings/AVC-0001'));check('no public lookup',r.status===404)
const sess='smoke-'+Date.now()
;({r,b}=await j('/api/seats/hold',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({seatIds:['J14'],sessionId:sess})}));check('hold J14 (may fail if booked)',[200,409].includes(r.status))
if(r.status===200){await j('/api/seats/release',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({seatIds:['J14'],sessionId:sess})})}
console.log(fail?fail+' FAILURES':'SMOKE PASS');process.exit(fail?1:0)
