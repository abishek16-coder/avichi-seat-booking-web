import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export class HttpError extends Error { constructor(status, message){ super(message); this.status=status } }
const ROWS='ABCDEFGHIJ'.split('')
export const categoryOf=id=>{const r=id[0],n=+id.slice(1); return (r==='A'||r==='B')?(n<=8?'tech':'vip'):'general'}
export function initialState(){ const seats={}; for(const r of ROWS) for(let n=1;n<=14;n++){const id=r+n; seats[id]={status:categoryOf(id)==='tech'?'blocked':'available',heldBy:null,heldUntil:null,bookingId:null}}
 return {version:1,event:{name:'Avichi College AC Theatre',tagline:'Seat booking',event_date:'',event_time:'',venue:'Avichi College of Arts and Science AC Theatre',max_seats_per_booking:6,description:'Free entry. Book up to 6 seats.'},seats,bookings:[],rate:{}} }
const now=()=>Date.now()
function expire(s){let changed=false;for(const seat of Object.values(s.seats)) if(seat.status==='held'&&seat.heldUntil&&seat.heldUntil<=now()){seat.status='available';seat.heldBy=null;seat.heldUntil=null;changed=true} return changed}
function rate(s,key,limit,windowMs){const t=now();const arr=(s.rate[key]||[]).filter(x=>t-x<windowMs);if(arr.length>=limit)throw new HttpError(429,'Too many requests. Please wait and try again.');arr.push(t);s.rate[key]=arr;for(const k of Object.keys(s.rate)) if(!s.rate[k].some(x=>t-x<900000)) delete s.rate[k]}
function env(name){const v=process.env[name];if(!v)throw new HttpError(500,'Server is not configured.');return v}
const eq=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)}
function sign(payload){const body=Buffer.from(JSON.stringify(payload)).toString('base64url');const sig=createHmac('sha256',env('JWT_SECRET')).update(body).digest('base64url');return body+'.'+sig}
function verify(token){try{const[body,sig]=String(token||'').split('.');if(!body||!sig)return false;const exp=createHmac('sha256',env('JWT_SECRET')).update(body).digest('base64url');if(!eq(sig,exp))return false;const p=JSON.parse(Buffer.from(body,'base64url').toString());return p.role==='admin'&&p.exp>now()}catch{return false}}
function publicSeat(s,id,sessionId){const seat=s.seats[id];const mine=seat.status==='held'&&sessionId&&seat.heldBy===sessionId;return{id,row:id[0],side:+id.slice(1)<=8?'left':'right',number:+id.slice(1),category:categoryOf(id),status:seat.status,heldByMe:Boolean(mine),held_until:mine?new Date(seat.heldUntil).toISOString():null}}
function bookingView(b){return{id:b.id,name:b.name,phone:b.phone,seatIds:b.seatIds,seatNumbers:b.seatIds,categories:b.categories,category:b.categories.includes('vip')?'vip':b.categories.includes('tech')?'tech':'general',createdAt:b.createdAt,status:b.status}}
function validatePerson(name,phone){name=String(name||'').trim().replace(/\s+/g,' ');phone=String(phone||'').replace(/[\s-]/g,'').replace(/^\+91/,'');if(name.length<2||name.length>60||!/^[A-Za-z][A-Za-z .']*$/.test(name))throw new HttpError(400,'Enter a valid full name.');if(!/^[6-9]\d{9}$/.test(phone))throw new HttpError(400,'Enter a valid 10-digit Indian mobile number.');return{name,phone}}
function seatIdsInput(s,ids){if(!Array.isArray(ids))throw new HttpError(400,'Select at least one seat.');ids=[...new Set(ids.map(x=>String(x).toUpperCase()))];const max=s.event.max_seats_per_booking||6;if(!ids.length)throw new HttpError(400,'Select at least one seat.');if(ids.length>max)throw new HttpError(400,`You can book up to ${max} seats at a time.`);for(const id of ids)if(!s.seats[id])throw new HttpError(404,`Seat ${id} does not exist.`);return ids}
function checkVip(ids,code){if(ids.some(id=>categoryOf(id)==='vip')&&!eq(code||'',env('VIP_ACCESS_CODE')))throw new HttpError(403,'A valid VIP access code is required for VIP seats.')}
function checkBookable(s,ids,sessionId,{requireHold=false}={}){for(const id of ids){const seat=s.seats[id],cat=categoryOf(id);if(cat==='tech')throw new HttpError(403,`Seat ${id} is reserved for the technical team.`);if(seat.status==='blocked')throw new HttpError(409,`Seat ${id} is blocked.`);if(seat.status==='booked')throw new HttpError(409,`Seat ${id} is already booked.`);if(seat.status==='held'&&seat.heldBy!==sessionId)throw new HttpError(409,`Seat ${id} is temporarily held by someone else.`);if(requireHold&&!(seat.status==='held'&&seat.heldBy===sessionId&&seat.heldUntil>now()))throw new HttpError(409,`Your hold on seat ${id} has expired. Please select it again.`)}}

export async function handle(store,{method,path,query={},body={},headers={},ip='unknown'}){
 const auth=()=>{const t=(headers.authorization||'').replace(/^Bearer\s+/i,'');if(!verify(t))throw new HttpError(401,'Admin login required.')}
 const read=async fn=>store.transact(s=>{const changed=expire(s);return{result:fn(s),changed}})
 const write=async fn=>store.transact(s=>{expire(s);return{result:fn(s),changed:true}})
 try{
  if(method==='GET'&&path==='/health')return{status:200,body:{ok:true}}
  if(method==='GET'&&path==='/events/current')return{status:200,body:await read(s=>s.event)}
  if(method==='GET'&&path==='/seats')return{status:200,body:{seats:await read(s=>Object.keys(s.seats).map(id=>publicSeat(s,id,query.sessionId)))}}
  if(method==='POST'&&path==='/seats/hold')return{status:200,body:await write(s=>{rate(s,'hold:'+ip,30,600000);const sessionId=String(body.sessionId||'');if(sessionId.length<8)throw new HttpError(400,'Invalid session.');const ids=seatIdsInput(s,body.seatIds);checkVip(ids,body.vipCode);checkBookable(s,ids,sessionId);const until=now()+5*60000;for(const id of ids)Object.assign(s.seats[id],{status:'held',heldBy:sessionId,heldUntil:until,bookingId:null});return{ok:true,heldUntil:new Date(until).toISOString(),seats:ids.map(id=>publicSeat(s,id,sessionId))}})}
  if(method==='POST'&&path==='/seats/release')return{status:200,body:await write(s=>{const ids=Array.isArray(body.seatIds)?body.seatIds:[];for(const id of ids){const seat=s.seats[String(id).toUpperCase()];if(seat&&seat.status==='held'&&seat.heldBy===body.sessionId)Object.assign(seat,{status:'available',heldBy:null,heldUntil:null})}return{ok:true}})}
  if(method==='POST'&&path==='/bookings'){let created;const out=await write(s=>{rate(s,'book:'+ip,20,600000);const{name,phone}=validatePerson(body.name,body.phone);const sessionId=String(body.sessionId||'');const ids=seatIdsInput(s,body.seatIds);checkVip(ids,body.vipCode);checkBookable(s,ids,sessionId,{requireHold:true});
    // DB-enforced equivalent: whole state commits via conditional (ETag CAS) write; a seat can hold only one bookingId.
    for(const id of ids)if(s.seats[id].bookingId)throw new HttpError(409,`Seat ${id} is already booked.`);
    created={id:'AVC-'+randomBytes(5).toString('hex').toUpperCase(),name,phone,seatIds:ids,categories:ids.map(categoryOf),createdAt:new Date().toISOString(),status:'confirmed'};s.bookings.push(created);for(const id of ids)Object.assign(s.seats[id],{status:'booked',heldBy:null,heldUntil:null,bookingId:created.id});return{booking:bookingView(created)}});return{status:201,body:out}}
  if(path.startsWith('/bookings/'))throw new HttpError(404,'Not found.')
  if(method==='POST'&&path==='/admin/login')return{status:200,body:await write(s=>{rate(s,'login:'+ip,10,900000);if(!eq(body.username||'',process.env.ADMIN_USERNAME||'admin')||!eq(body.password||'',env('ADMIN_PASSWORD')))throw new HttpError(401,'Invalid admin username or password.');return{token:sign({role:'admin',exp:now()+12*3600000})}})}
  if(path.startsWith('/admin/')){auth();
   if(method==='GET'&&path==='/admin/stats')return{status:200,body:await read(s=>{const seats=Object.entries(s.seats);const c=f=>seats.filter(([id,x])=>f(id,x)).length;return{total:seats.length,booked:c((i,x)=>x.status==='booked'),available:c((i,x)=>x.status==='available'),held:c((i,x)=>x.status==='held'),blocked:c((i,x)=>x.status==='blocked'),vip:c(i=>categoryOf(i)==='vip'),tech:c(i=>categoryOf(i)==='tech'),general:c(i=>categoryOf(i)==='general')}})}
   if(method==='GET'&&path==='/admin/seats')return{status:200,body:{seats:await read(s=>Object.keys(s.seats).map(id=>({...publicSeat(s,id,null),bookingId:s.seats[id].bookingId})))}}
   if(method==='GET'&&path==='/admin/bookings')return{status:200,body:{bookings:await read(s=>s.bookings.filter(b=>b.status==='confirmed').map(bookingView).reverse())}}
   if(method==='GET'&&path==='/admin/event')return{status:200,body:await read(s=>s.event)}
   if(method==='PUT'&&path==='/admin/event')return{status:200,body:await write(s=>{for(const k of['name','tagline','event_date','event_time','venue','description'])if(typeof body[k]==='string')s.event[k]=body[k].slice(0,300);if(Number.isInteger(body.max_seats_per_booking)&&body.max_seats_per_booking>=1&&body.max_seats_per_booking<=14)s.event.max_seats_per_booking=body.max_seats_per_booking;return s.event})}
   const cancel=path.match(/^\/admin\/bookings\/([^/]+)\/cancel$/)
   if(method==='POST'&&cancel)return{status:200,body:await write(s=>{const b=s.bookings.find(x=>x.id===decodeURIComponent(cancel[1]));if(!b||b.status!=='confirmed')throw new HttpError(404,'Booking not found.');b.status='cancelled';for(const id of b.seatIds)if(s.seats[id].bookingId===b.id)Object.assign(s.seats[id],{status:'available',heldBy:null,heldUntil:null,bookingId:null});return{ok:true,booking:bookingView(b)}})}
   const seatPatch=path.match(/^\/admin\/seats\/([^/]+)$/)
   if(method==='PATCH'&&seatPatch)return{status:200,body:await write(s=>{const id=decodeURIComponent(seatPatch[1]).toUpperCase(),seat=s.seats[id];if(!seat)throw new HttpError(404,'Seat not found.');
     if(body.action==='block'){if(seat.status==='booked')throw new HttpError(409,'Cancel the booking before blocking this seat.');Object.assign(seat,{status:'blocked',heldBy:null,heldUntil:null})}
     else if(body.action==='unblock'){if(seat.status==='blocked')seat.status='available'}
     else if(body.action==='release'){if(seat.status==='booked')throw new HttpError(409,'Cancel the booking to free this seat.');Object.assign(seat,{status:'available',heldBy:null,heldUntil:null,bookingId:null})}
     else if(body.action==='assign'){if(seat.status==='booked')throw new HttpError(409,'Seat is already booked.');const{name,phone}=validatePerson(body.name,body.phone);const b={id:'AVC-'+randomBytes(5).toString('hex').toUpperCase(),name,phone,seatIds:[id],categories:[categoryOf(id)],createdAt:new Date().toISOString(),status:'confirmed'};s.bookings.push(b);Object.assign(seat,{status:'booked',heldBy:null,heldUntil:null,bookingId:b.id})}
     else throw new HttpError(400,'Unknown action.');return publicSeat(s,id,null)})}
   if(method==='GET'&&path==='/admin/bookings/export'){const bookings=await read(s=>s.bookings.filter(b=>b.status==='confirmed').map(bookingView));return{status:200,exportBookings:bookings,format:query.format==='xlsx'?'xlsx':'csv'}}
  }
  throw new HttpError(404,'Not found.')
 }catch(e){if(e instanceof HttpError)return{status:e.status,body:{error:e.message}};console.error(e);return{status:500,body:{error:'Something went wrong. Please try again.'}}}
}
