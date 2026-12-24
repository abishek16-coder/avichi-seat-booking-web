import assert from 'node:assert'
process.env.ADMIN_PASSWORD='test-admin-pass';process.env.VIP_ACCESS_CODE='test-vip';process.env.JWT_SECRET='test-secret-0123456789'
const {handle,initialState}=await import('../api/_lib/core.mjs')
// CAS store simulating Blob ETag conditional writes with async interleaving
let state=initialState(),version=0
const store={async transact(fn){for(let i=0;i<50;i++){const v=version;const copy=structuredClone(state);await new Promise(r=>setTimeout(r,Math.random()*3));const{result,changed}=fn(copy);if(!changed)return result;if(v!==version)continue;state=copy;version++;return result}throw new Error('conflict')}}
const call=(method,path,body={},headers={},query={})=>handle(store,{method,path,body,headers,query,ip:'1.2.3.'+Math.floor(Math.random()*200)})
let r=await call('GET','/seats');assert.equal(r.body.seats.length,140);assert.ok(!JSON.stringify(r.body).includes('heldBy\"'));assert.ok(!('held_by' in r.body.seats[0]))
r=await call('POST','/seats/hold',{seatIds:['A9'],sessionId:'session-1'});assert.equal(r.status,403) // VIP code
r=await call('POST','/seats/hold',{seatIds:['A9'],sessionId:'session-1',vipCode:'test-vip'});assert.equal(r.status,200)
// concurrency: 10 holds same seat, one wins
const holds=await Promise.all(Array.from({length:10},(_,i)=>call('POST','/seats/hold',{seatIds:['C1'],sessionId:'sess-'+i+'-xxxx'})))
assert.equal(holds.filter(x=>x.status===200).length,1,JSON.stringify(holds.map(h=>h.status)))
const winner='sess-'+holds.findIndex(x=>x.status===200)+'-xxxx'
// concurrency booking same held seat by winner repeated + others: one booking
const books=await Promise.all(Array.from({length:10},(_,i)=>call('POST','/bookings',{name:'Test User',phone:'9876543210',seatIds:['C1'],sessionId:i===0?winner:'other-'+i+'-xxxx'})))
assert.equal(books.filter(x=>x.status===201).length,1,JSON.stringify(books.map(b=>b.status)))
const bookingId=books.find(x=>x.status===201).body.booking.id
r=await call('GET','/bookings/'+bookingId);assert.equal(r.status,404) // no public lookup
r=await call('GET','/seats');assert.ok(!JSON.stringify(r.body).includes('9876543210'));assert.ok(!JSON.stringify(r.body).includes(bookingId))
// validation
r=await call('POST','/bookings',{name:'X',phone:'123',seatIds:['C2'],sessionId:'session-9'});assert.equal(r.status,400)
// expired hold cannot book
await call('POST','/seats/hold',{seatIds:['C3'],sessionId:'session-exp'})
state.seats.C3.heldUntil=Date.now()-1000
r=await call('POST','/bookings',{name:'Test User',phone:'9876543210',seatIds:['C3'],sessionId:'session-exp'});assert.equal(r.status,409)
// admin auth + cancel frees seat
r=await call('GET','/admin/bookings');assert.equal(r.status,401)
r=await call('POST','/admin/login',{username:'admin',password:'wrong'});assert.equal(r.status,401)
r=await call('POST','/admin/login',{username:'admin',password:'test-admin-pass'});assert.equal(r.status,200);const auth={authorization:'Bearer '+r.body.token}
r=await call('POST',`/admin/bookings/${bookingId}/cancel`,{},auth);assert.equal(r.status,200)
r=await call('GET','/seats');assert.equal(r.body.seats.find(s=>s.id==='C1').status,'available')
console.log('ALL TESTS PASS')
