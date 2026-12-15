const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {onSchedule}=require('firebase-functions/v2/scheduler');
const {defineSecret}=require('firebase-functions/params');
const {transport}=require('./smtp');
const {run}=require('./worker');
const password=defineSecret('CC_SUPPORT_SMTP');
const db=getFirestore(initializeApp(),'cc-support-v3');
exports.ccTicketMailer=onSchedule({schedule:'*/2 * * * *',timeZone:'Europe/Istanbul',region:'europe-west1',timeoutSeconds:110,maxInstances:1,concurrency:1,memory:'256MiB',secrets:[password]},async()=>{
 const smtp=transport(password.value());try{await run(db,smtp)}finally{smtp.close()}
});
