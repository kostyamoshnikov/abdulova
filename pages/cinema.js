(()=>{
 const event={
  status:'postponed',startsAt:null,
  ru:{postponed:'Киноразбор переносится на неопределённый срок. О новой дате сообщим отдельно.',info:'https://aelita-production.ru/razgovor-o-kino-oderzhimost/',tickets:null},
  en:{postponed:'Postponed indefinitely. We’ll announce the new date separately.',info:'https://aelita-production.ru/en/razgovor-o-kino-oderzhimost/',tickets:null}
 };
 const en=document.documentElement.lang==='en',lang=en?'en':'ru',data=event[lang];
 const card=document.querySelector('[data-cinema]');
 if(!card)return;
 const time=card.querySelector('.cinema-time')||card.querySelector('p');
 const a=card.querySelector('.cinema-actions a')||card.querySelector('a');
 const info=a.textContent;
 function render(){
  const start=Date.parse(event.startsAt),timed=event.status==='scheduled'&&Number.isFinite(start)&&/[+-]\d\d:\d\d$|Z$/.test(event.startsAt);
  const selling=timed&&start>Date.now()&&['ru','en'].every(k=>/^https:\/\/aelita-production\.ru\//.test(event[k].tickets));
  card.dataset.postponed=String(!timed);
  time.textContent=timed?new Intl.DateTimeFormat(en?'en-GB':'ru-RU',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Moscow'}).format(new Date(start))+(en?' MSK':' МСК'):data.postponed;
  a.href=selling?data.tickets:data.info;
  a.textContent=selling?(en?'Tickets':'Билеты'):info;
  a.toggleAttribute('data-ticket',selling);
 }
 render();
 window.addEventListener('pageshow',render);
 if(event.status==='scheduled'){
  setInterval(render,15000);
  a.addEventListener('click',render);
  document.addEventListener('visibilitychange',render);
 }
})();
