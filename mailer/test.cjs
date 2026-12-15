const {initializeApp}=require('firebase-admin/app'),{getFirestore,Timestamp}=require('firebase-admin/firestore'),{run}=require('./worker'),assert=require('node:assert/strict');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8976');
const db=getFirestore(initializeApp({projectId:'demo-cc-mail'}),'cc-support-v3');
const sent=[],stream=require('nodemailer').createTransport({streamTransport:true,buffer:true});
let fail=false;
const smtp={sendMail:async m=>{
 if(fail){fail=false;throw Error('offline')}
 const rendered=await stream.sendMail(m);
 assert.deepEqual(rendered.envelope.to,[m.to.address]);assert.equal(rendered.envelope.from,'support@colorcoglobal.com');
 assert(!JSON.stringify(m).includes('PRIVATE'));sent.push(m);return {accepted:[m.to.address]}
}};
(async()=>{
const t=Date.parse('2026-12-20T23:30:00Z'),tick=dt=>run(db,smtp,t+dt);
async function add(n,email,lang='TR',dt=1000){
const id='CC-'+String(n).padStart(12,'0'),ref=db.collection('requests').doc(id),at=t+dt;
await ref.set({id,created:at,updated:at,history:[{state:0,at}],state:0,expires:Timestamp.fromMillis(t+86400000),fields:{email,lang,issue:'PRIVATE'},shot:'PRIVATE',note:'PRIVATE'});return ref}
await add(0,'old@example.org','TR',-5000);
await tick(0);assert.equal(sent.length,1);
const r=await add(1,'user@example.org');await add(2,'');await add(3,'bad@example.org,another@example.org');await add(4,'test@example.org','EN');
await tick(30000);assert.equal(sent.length,7);assert(sent.some(m=>m.text.includes('Ticket number')));
await tick(60000);assert.equal(sent.length,7);
async function update(state,dt){const at=t+dt;await r.update({state,updated:at,history:[...(await r.get()).data().history,{state,at}]})}
await update(1,65000);await tick(79000);assert.equal(sent.length,8);assert(sent.at(-1).text.includes('İnceleniyor'));
await update(1,81000);await tick(95000);assert.equal(sent.length,8);
await update(3,98000);fail=true;await tick(110000);assert.equal(sent.length,8);await tick(240000);assert.equal(sent.length,9);
await tick(23460000);await tick(23600000);assert.equal(sent.length,10);assert(sent.at(-1).text.includes('Açık talepler: 4'));assert(sent.at(-1).text.includes('Tamamlanan talepler: 1'));
console.log('PASS 10 messages: MIME, activation, old, new, staff, no email, invalid email, duplicate, status, note, retry, Monday totals');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.terminate())
