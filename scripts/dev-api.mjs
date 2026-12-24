import {createServer} from 'node:http';import handler from '../api/index.mjs'
createServer((req,res)=>{res.status=c=>{res.statusCode=c;return res};res.json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};res.send=b=>res.end(b);handler(req,res)}).listen(4000,()=>console.log('api http://localhost:4000'))
