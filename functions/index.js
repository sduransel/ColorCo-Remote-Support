const {onRequest}=require("firebase-functions/v2/https");
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {createHash,timingSafeEqual}=require('node:crypto');
const sharp=require('sharp');
const db=getFirestore(initializeApp(),'cc-support-v3');
const tickets=db.collection('requests');
const adminHash=require('./operator.json').digest;
const hash=s=>createHash('sha256').update(s).digest('hex');
const same=(a,b)=>a.length===b.length && timingSafeEqual(Buffer.from(a),Buffer.from(b));
const check=(ok,n=400)=>{if(!ok)throw {http:n}};
const date=x=>Timestamp.fromMillis(x);
function field(v,max,required=false){
 check(typeof v==='string'&&v.length<=max&&(!required||v.trim()));return v.trim()
}
async function limit(key,cap){
 const r=db.collection('limits').doc(hash(key+':'+Math.floor(Date.now()/3600000)));
 await db.runTransaction(async tx=>{
 const n=(await tx.get(r)).data()?.n||0;check(n<cap,429);tx.set(r,{n:n+1,expires:date(Date.now()+7200000)})})
}
const summary=(r)=>({id:r.id,state:r.state,updated:r.updated,created:r.created,note:r.note,history:r.history});
async function handler(req,res){
 res.set('Cache-Control','private, no-store');res.set('X-Content-Type-Options','nosniff');
 try{
 const op=req.path.split('/').pop();
 if(op==='health')return res.json({version:'cc3'});
 check(req.method==='POST'&&req.is('application/json')&&req.body&&req.rawBody.length<980000);
 const b=req.body;const now=Date.now();
 if(['list','read','update'].includes(op)){
 const auth=req.get('authorization')||'';
 check(auth.startsWith('Bearer ')&&same(hash(auth.slice(7)),adminHash),403);
 if(op==='list'){
 let q=tickets.orderBy('created','desc').select('id','created','updated','fields','state','expires');
 if(b.before)q=q.startAfter(Number(b.before));
 const rows=(await q.limit(41).get()).docs.map(x=>x.data());
 return res.json({rows:rows.slice(0,40).filter(r=>r.expires.toMillis()>now).map(r=>({id:r.id,state:r.state,created:r.created,product:r.fields.product,company:r.fields.companyName})),before:rows.length>40?rows[39].created:null})
 }
 }else check(['new','track'].includes(op),404);
 if(op==='new'||op==='track'){
 check(typeof b.secret==='string'&&/^[0-9A-F]{32}$/.test(b.secret));
 await limit([op,req.ip].join(':'),op==='new'?15:120)
 }
 if(op==='new'){
 const fields={};for(const [k,v] of Object.entries({issue:600,product:90,companyName:80,fullName:80,email:80,phone:80,serialNo:80,lang:2}))fields[k]=field(b.fields?.[k]??'',v,['issue','product'].includes(k));
 check(b.accept===true&&(!fields.email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)));
 const digest=hash(b.secret),id='CC-'+hash('id:'+digest).slice(0,12).toUpperCase();
 const ref=tickets.doc(id);
 const found=(await ref.get()).data();
 if(found){check(same(found.digest,digest)&&found.expires.toMillis()>now,409);return res.json(summary(found))}
 let shot=null;
 if(b.shot){
 check(typeof b.shot==='string'&&b.shot.length<910000&&b.shot.startsWith('data:image/jpeg;base64,'));
 const buf=Buffer.from(b.shot.slice(23),'base64');
 check(buf.length<675000&&buf[0]===255&&buf[1]===216);
 try{shot=await sharp(buf,{limitInputPixels:5000000}).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).jpeg({quality:85}).toBuffer()}catch{check(false,422)}
 check(shot.length<800000,413)
 }
 await limit('total',200);
 const r={id,digest,fields,shot,created:now,updated:now,expires:date(now+90*86400000),state:0,note:'',history:[{state:0,at:now}]};
 await ref.create(r);return res.json(summary(r))
 }
 check(typeof b.id==='string'&&/^CC-[0-9A-F]{12}$/.test(b.id));
 const ref=tickets.doc(b.id);
 const valid=r=>check(r&&r.expires.toMillis()>now,404);
 if(op==='update'){
 const note=field(b.note,500);check(Number.isInteger(b.state)&&b.state>=0&&b.state<=4);
 await db.runTransaction(async tx=>{const r=(await tx.get(ref)).data();valid(r);check(b.updated===r.updated,409);
 tx.update(ref,{updated:now,note,state:b.state,history:[...r.history,{state:b.state,at:now}].slice(-50)})});
 return res.json({ok:true})
 }
 const r=(await ref.get()).data();valid(r);
 if(op==='track'){check(same(hash(b.secret),r.digest),404);return res.json(summary(r))}
 return res.json({...summary(r),fields:r.fields,shot:r.shot?'data:image/jpeg;base64,'+r.shot.toString('base64'):null})
 }catch(err){res.status(err.http||500).json({error:err.http||500})}
}
exports.ccSupportV3=onRequest({region:'europe-west1',maxInstances:3,concurrency:10,memory:'512MiB',timeoutSeconds:30,invoker:'public'},handler);
