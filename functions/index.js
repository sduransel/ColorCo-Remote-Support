const safeEmail=x=>typeof x==='string'&&x.length<=80&&/^[a-z0-9_+%.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(x)&&!x.includes('..')&&!x.startsWith('.')&&!x.includes('.@');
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
const {randomBytes}=require('node:crypto');
const rand=()=>randomBytes(32).toString('hex');
const limits=db.collection('limits');
function grant(type,secret){return limits.doc('v4-'+type+'-'+hash(secret))}
function legacy(r){
 const entries=r.history.map(x=>({at:x.at,state:x.state,role:'team',body:''}));
 if(r.note)entries[entries.length-1].body=r.note;
 return entries
}
async function thread(r){
 const snap=await limits.where('thread','==',r.id).get();
 const entries=snap.docs.map(d=>d.get('event'));
 if(!entries.length)entries.push(...legacy(r));
 entries.sort((a,b)=>a.at-b.at);
 return {...summary(r),events:[{at:r.created,state:0,role:'customer',body:r.fields.issue},...entries.filter((e,i)=>e.body||i&&entries[i-1].state!==e.state||e.at!==r.created&&i===0)]}
}
async function enter(b,op,now){
 const otp=op==='verify';
 const value=otp?b.challenge:b.token;
 check(typeof value==='string'&&/^[a-f0-9]{64}$/.test(value));
 if(otp)check(typeof b.code==='string'&&/^\d{6}$/.test(b.code));
 const ref=grant(otp?'otp':'link',value),session=rand();
 const id=await db.runTransaction(async tx=>{
 const g=(await tx.get(ref)).data();
 if(!g||g.expires.toMillis()<=now||g.used||!g.ticket||g.tries>=5)return null;
 if(otp&&(!g.proof||!same(hash(hash(value)+':'+b.code),g.proof))){
 if(g.proof)tx.update(ref,{tries:g.tries+1});return null
 }
 tx.update(ref,{used:true});
 tx.create(grant('session',session),{ticket:g.ticket,expires:date(now+1800000)});
 return g.ticket
 });
 check(id,404);return {id,session}
}
async function requestCode(b,now,ip){
 const email=field(b.email,80,true).toLowerCase();
 check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
 await limit('code-ip:'+ip,20);await limit('code-to:'+email,5);
 const challenge=rand(),key='otp-'+hash(challenge);
 const r=(await tickets.doc(b.id).get()).data();
 const match=r&&r.expires.toMillis()>now&&r.fields.email?.toLowerCase()===email;
 await limits.doc('ccmail-'+key).create({kind:'otp',key,challengeId:hash(challenge),ticket:match?r.id:null,at:now,due:now,attempts:0,expires:date(now+900000)});
 return {id:b.id,challenge}
}
async function append(ref,b,staff,now){
 const body=field(b.note,500,!staff);
 if(staff)check(Number.isInteger(b.state)&&b.state>=0&&b.state<=4);
 else check(typeof b.nonce==='string'&&/^[a-f0-9]{32}$/.test(b.nonce));
 await db.runTransaction(async tx=>{
 const r=(await tx.get(ref)).data();check(r&&r.expires.toMillis()>now,404);
 const eventRef=staff?limits.doc():limits.doc('reply-'+hash(r.id+b.nonce));
 if(!staff&&(await tx.get(eventRef)).exists)return;
 check(b.updated===r.updated,409);
 const state=staff?b.state:([2,3,4].includes(r.state)?1:r.state);
 if(staff&&!body&&state===r.state)return;
 const at=Math.max(now,r.updated+1);
 const store=(doc,event)=>tx.create(doc,{thread:r.id,event,expires:r.expires});
 if(!r.v4)for(const event of legacy(r))store(limits.doc(),event);
 const role=staff?'team':'customer';
 store(eventRef,{at,state,role,body});
 const event={state,at,kind:staff?(state===r.state?'note':'change'):'reply'};
 tx.update(ref,{v4:true,state,updated:at,note:staff&&body?body:r.note,history:[...r.history,event].slice(-50)});
 })
}

async function handler(req,res){
 res.set('Cache-Control','private, no-store');res.set('X-Content-Type-Options','nosniff');
 try{
 const op=req.path.split('/').pop();
 if(op==='health')return res.json({version:'cc4'});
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
 }else check(['new','track','link','verify','requestCode','reply'].includes(op),404);
 if(['verify','link'].includes(op)){
 await limit(op+':'+req.ip,100);const entry=await enter(b,op,now);
 const r=(await tickets.doc(entry.id).get()).data();check(r&&r.expires.toMillis()>now,404);
 return res.json({...await thread(r),session:entry.session})
 }
 if(op==='new'||op==='track'&&!b.session){
 check(typeof b.secret==='string'&&/^[0-9A-F]{32}$/.test(b.secret));
 await limit([op,req.ip].join(':'),op==='new'?15:120)
 }
 if(op==='new'){
 const fields={};for(const [k,v] of Object.entries({issue:600,product:90,companyName:80,fullName:80,email:80,phone:80,serialNo:80,lang:2}))fields[k]=field(b.fields?.[k]??'',v,['issue','product'].includes(k));
 check(b.accept===true&&(!fields.email||safeEmail(fields.email)));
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
 if(op==='requestCode')return res.json(await requestCode(b,now,req.ip));
 if(op==='update'){await append(ref,b,true,now);return res.json({ok:true})}
 const r=(await ref.get()).data();valid(r);
 if(op==='track'||op==='reply'){
 if(b.session){
 check(typeof b.session==='string'&&/^[a-f0-9]{64}$/.test(b.session));
 const g=(await grant('session',b.session).get()).data();check(g&&g.ticket===r.id&&g.expires.toMillis()>now,404)
 }else check(typeof b.secret==='string'&&/^[0-9A-F]{32}$/.test(b.secret)&&same(hash(b.secret),r.digest),404);
 if(op==='reply'){await limit('reply:'+r.id,30);await append(ref,b,false,now);return res.json(await thread((await ref.get()).data()))}
 return res.json(await thread(r))
 }
 return res.json({...await thread(r),fields:r.fields,shot:r.shot?'data:image/jpeg;base64,'+r.shot.toString('base64'):null})
 }catch(err){res.status(err.http||500).json({error:err.http||500})}
}
exports.ccSupportV3=onRequest({region:'europe-west1',maxInstances:3,concurrency:10,memory:'512MiB',timeoutSeconds:30,invoker:'public'},handler);
