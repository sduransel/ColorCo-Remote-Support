const {Timestamp}=require('firebase-admin/firestore');
const {message,hash,safeEmail}=require('./mail');
const {mailbox}=require('./smtp');
const day=86400000;
function events(r,start){
 const out=[];const add=(kind,state,at)=>out.push({key:[r.id,kind,at,state].join('-'),ticket:r.id,kind,state,at});
 const customer=safeEmail(r.fields.email)&&r.fields.email.toLowerCase()!==mailbox;
 if(r.created>=start){add('admin',0,r.created);if(customer)add('new',0,r.created)}
 r.history.forEach((item,i)=>{
 if(!i||item.at<start)return;
 if(item.kind==='reply')add('reply',item.state,item.at);
 else if(customer&&(item.kind==='note'||item.state!==r.history[i-1].state))add(item.kind||'change',item.state,item.at)
 });
 return out
}
async function run(db,mailer,now=Date.now()){
 const meta=db.collection('ccNotificationConfig').doc('scheduler'),queue=db.collection('limits'),tickets=db.collection('requests');
 const state=(await meta.get()).data()||{start:now,cursor:now};
 const add=async job=>{
 const id='ccmail-'+hash(job.key);
 try{await queue.doc(id).create({...job,due:job.at,attempts:0,expires:Timestamp.fromMillis(now+8*day)})}
 catch(e){if(e.code!==6)throw e}
 };
 if(!state.ready)await add({kind:'ready',key:'activation-v1',at:now});
 const until=now-5000;
 const start=Math.max(state.start,state.cursor-120000,now-7*day);
 if(start<=until){
 const docs=await tickets.where('updated','>=',start).where('updated','<=',until).select('id','fields.email','created','history','expires').get();
 for(const doc of docs.docs){
 const r=doc.data();if(r.expires.toMillis()<=now)continue;
 r.fields=r.fields||{};
 for(const job of events(r,start))await add(job)
 }}
 const local=new Date(now+10800000),week=local.toISOString().slice(0,10);
 let report=state.report||'';
 if(local.getUTCDay()===1&&local.getUTCHours()>=9&&report!==week){
 const counts=[0,0,0,0,0];
 const rows=await tickets.where('created','>',now-90*day).select('state').get();
 for(const d of rows.docs)counts[d.get('state')]++;
 await add({key:'weekly-'+week,kind:'report',counts,week,at:now});report=week
 }
 await meta.set({start:state.start,cursor:Math.max(until,state.cursor),report,ready:true});
 const due=await queue.where('due','<=',now).orderBy('due').limit(40).get();
 for(const doc of due.docs){
 const j=await db.runTransaction(async tx=>{
 const x=(await tx.get(doc.ref)).data();if(!x||x.due>now||x.done||x.dead)return null;
 tx.update(doc.ref,{due:now+240000,attempts:x.attempts+1});return x
 });
 if(!j)continue;
 let result=j.kind==='otp'&&(!j.ticket||j.at+600000<now)?'expired':'sent';
 try{
 let fields={};
 if(j.ticket){
 const rows=await tickets.where('id','==',j.ticket).select('fields.email','fields.lang','expires','updated','state').limit(1).get();
 const r=rows.docs[0]?.data();
 if(!r||r.expires.toMillis()<=now)result='expired';
 else{fields=r.fields||{};if(j.kind==='change'&&r.updated>j.at&&r.state!==j.state)result='superseded'}
 }
 const crypto=require('node:crypto');
 if(result==='sent'&&j.kind==='otp'){
 j.code=String(crypto.randomInt(1000000)).padStart(6,'0');
 await queue.doc('v4-otp-'+j.challengeId).set({ticket:j.ticket,proof:hash(j.challengeId+':'+j.code),tries:0,expires:Timestamp.fromMillis(now+600000)})
 }
 if(result==='sent'&&['new','change','note'].includes(j.kind)){
 j.token=crypto.randomBytes(32).toString('hex');
 await queue.doc('v4-link-'+hash(j.token)).create({ticket:j.ticket,expires:Timestamp.fromMillis(now+86400000)})
 }
 const mail=result==='sent'?message(j,fields):null;
 if(result==='sent'&&!mail)result='skipped';
 if(mail){
 const response=await mailer.sendMail(mail);
 if(!response.accepted?.length)throw Error('Not accepted')
 }
 }catch(e){
 const dead=j.attempts>=5;
 await doc.ref.update({dead,due:dead?Number.MAX_SAFE_INTEGER:now+[2,5,15,60,180][j.attempts]*60000});
 console.warn('cc-mail',j.kind,dead?'stopped':'retry',Number(e.responseCode)||0);
 continue
 }
 await doc.ref.update({done:result,due:Number.MAX_SAFE_INTEGER});
 }
}
module.exports={run,events}
