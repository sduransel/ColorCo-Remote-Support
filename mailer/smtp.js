const nodemailer=require('nodemailer');
const mailbox='support@colorcoglobal.com';
function transport(pass){
 if(!pass||/[\n\r]/.test(pass))throw Error('SMTP credential missing');
 return nodemailer.createTransport({host:'mail.kurumsaleposta.com',port:465,secure:true,
 tls:{minVersion:'TLSv1.2',rejectUnauthorized:true,servername:'mail.kurumsaleposta.com'},
 auth:{user:mailbox,pass},connectionTimeout:10000,socketTimeout:18000,greetingTimeout:10000,
 disableFileAccess:true,disableUrlAccess:true,logger:false,debug:false});
}
module.exports={mailbox,transport};
