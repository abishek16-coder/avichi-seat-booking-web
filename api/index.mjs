import { handle } from './_lib/core.mjs'
import { defaultStore } from './_lib/store.mjs'
const store=defaultStore()
export default async function handler(req,res){
 const url=new URL(req.url,'http://localhost');const path=url.pathname.replace(/^\/api/,'')||'/'
 let body={};if(req.body&&typeof req.body==='object')body=req.body;else if(typeof req.body==='string'&&req.body){try{body=JSON.parse(req.body)}catch{}}
 else if(!['GET','HEAD'].includes(req.method)){const chunks=[];for await(const c of req)chunks.push(c);const text=Buffer.concat(chunks).toString();if(text){try{body=JSON.parse(text)}catch{return res.status(400).json({error:'Invalid JSON.'})}}}
 const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim()
 const out=await handle(store,{method:req.method,path,query:Object.fromEntries(url.searchParams),body,headers:req.headers,ip})
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 if(out.exportBookings){const rows=[['Booking ID','Name','Phone','Seats','Category','Booked At'],...out.exportBookings.map(b=>[b.id,b.name,b.phone,b.seatIds.join(' '),b.category,b.createdAt])]
  if(out.format==='xlsx'){const ExcelJS=(await import('exceljs')).default;const wb=new ExcelJS.Workbook();const ws=wb.addWorksheet('Bookings');rows.forEach(r=>ws.addRow(r));const buf=await wb.xlsx.writeBuffer();res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');res.setHeader('Content-Disposition','attachment; filename="avichi-bookings.xlsx"');return res.status(200).send(Buffer.from(buf))}
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename="avichi-bookings.csv"');return res.status(200).send(csv)}
 return res.status(out.status).json(out.body)
}
