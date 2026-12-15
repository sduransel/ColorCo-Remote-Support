const {mailbox}=require('./smtp');
const {createHash}=require('node:crypto');
const hash=s=>createHash('sha256').update(s).digest('hex');
const dict={
 TR:['Destek talebiniz alındı','Destek talebiniz güncellendi','Kayıt numarası','Durum','Özel takip kodunuzu kullanarak kaydınızı görüntüleyebilirsiniz.','Talebi takip et','Alındı','İnceleniyor','Bilgi bekleniyor','Çözüldü','Kapatıldı'],
 EN:['We received your support request','Your support request has been updated','Ticket number','Status','Use your private tracking code to view your ticket.','Track request','Received','In review','Awaiting information','Resolved','Closed'],
 RU:['Заявка получена','Статус заявки изменён','Номер заявки','Статус','Используйте личный код для просмотра заявки.','Проверить статус','Получена','На рассмотрении','Ожидается информация','Решено','Закрыта'],
 UZ:['So‘rov qabul qilindi','So‘rov holati yangilandi','So‘rov raqami','Holat','So‘rovingizni ko‘rish uchun maxfiy kodingizdan foydalaning.','So‘rovni kuzatish','Qabul qilindi','Tekshirilmoqda','Ma’lumot kutilmoqda','Hal qilindi','Yopildi'],
 PT:['Recebemos seu pedido de suporte','Seu pedido de suporte foi atualizado','Número do chamado','Status','Use o código privado para consultar o chamado.','Acompanhar pedido','Recebido','Em análise','Aguardando informações','Resolvido','Fechado']
};
const esc=x=>String(x).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const safeEmail=x=>typeof x==='string'&&x.length<=80&&/^[a-z0-9_+%.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(x)&&!x.includes('..')&&!x.startsWith('.')&&!x.includes('.@');
function message(j,fields={}){
 const internal=['admin','report','ready'].includes(j.kind);
 const lang=internal?'TR':Object.hasOwn(dict,fields.lang)?fields.lang:'EN';
 const t=dict[lang],to=internal?mailbox:fields.email?.trim();
 if(!safeEmail(to)||!internal&&to.toLowerCase()===mailbox)return null;
 const portal='https://support.colorcoglobal.com/';
 const url=internal?portal+'ekip.html':portal+'?lang='+lang+'#track';
 const button=internal?'Yönetici panelini aç':t[5];
 let title,lines;
 if(j.kind==='report'){
 const n=j.counts;title='Haftalık destek özeti · '+j.week;
 lines=['Açık talepler: '+(n[0]+n[1]+n[2]),'Tamamlanan talepler: '+(n[3]+n[4]),...n.map((v,i)=>t[6+i]+': '+v),'Saklama süresi dolmamış tüm kayıtların anlık durumudur.'];
 }else if(j.kind==='ready'){
 title='Destek bildirimleri etkin';lines=['Yeni takipli kayıtlar bu adrese bildirilecek.','Haftalık özet pazartesi günleri saat 09.00’da (Türkiye saati) hazırlanacak.'];
 }else{
 if(!/^CC-[A-F0-9]{12}$/.test(j.ticket)||!Number.isInteger(j.state)||j.state<0||j.state>4)throw Error('Invalid event');
 title=internal?'Yeni uzaktan destek talebi':t[j.kind==='new'?0:1];
 lines=[t[2]+': '+j.ticket,t[3]+': '+t[6+j.state],internal?'Talep ayrıntılarını ve varsa eki yönetici panelinde inceleyin.':t[4]];
 }
 const html='<div lang="'+lang.toLowerCase()+'" style="font:16px/1.55 Arial,sans-serif;color:#243e51;max-width:560px;margin:auto;padding:24px"><div style="border-bottom:1px solid #dce5ea;padding-bottom:16px;font-size:18px"><b>ColorCo Global</b></div><h2 style="font-size:22px">'+esc(title)+'</h2>'+lines.map(x=>'<p>'+esc(x)+'</p>').join('')+'<p><a style="display:inline-block;background:#294f66;color:white;text-decoration:none;padding:12px 18px;border-radius:7px" href="'+esc(url)+'">'+esc(button)+'</a></p><p style="font-size:14px">'+mailbox+'</p></div>';
 return {from:{name:'ColorCo Global',address:mailbox},to:{address:to,name:''},replyTo:mailbox,
 subject:'ColorCo Global | '+title+(j.ticket?' · '+j.ticket:''),text:[title,...lines,button+' '+url,mailbox].join('\n\n'),html,
 messageId:'<'+hash(j.key)+'@colorcoglobal.com>'};
}
module.exports={message,hash,safeEmail};
