(()=>{const links=document.querySelectorAll('[data-bot-launch]');if(!links.length)return;
fetch('https://katya-abdulova.devotedsnipe8.chatgpt.site/api/bot-status',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5500)}).then(r=>r.ok?r.json():null).then(s=>{if(s?.active===true)links.forEach(a=>a.removeAttribute('hidden'))}).catch(()=>{})})();

// The mail links still work if JS, the database or the account service is unavailable.
;(()=>{
 'use strict';
 const en=document.documentElement.lang==='en',tr=(ru,eng)=>en?eng:ru;
 const endpoint='https://katya-abdulova.devotedsnipe8.chatgpt.site/api/public-brief';
 const goal=name=>window.portfolioGoal?.(name);
 const source=document.getElementById('letter');
 if(!source&&!document.querySelector('.hero-shot'))return;
 const message=document.getElementById('message');
 const subject=document.getElementById('purpose');
 const make=(tag,label)=>{const n=document.createElement(tag);if(label)n.textContent=label;return n};
 if(!window.HTMLDialogElement?.prototype.showModal||!crypto.randomUUID)return;
 const dialog=make('dialog');dialog.className='ym-disable-keys';
 dialog.setAttribute('aria-labelledby','inquiry-title');
 dialog.style.cssText='margin:auto;padding:clamp(16px,4vw,36px);max-width:min(93vw,540px);width:100%;max-height:90dvh;overflow:auto;background:var(--paper,#fff);color:inherit;border:1px solid currentColor;font:inherit;box-sizing:border-box';
 const form=make('form');form.style.cssText='display:grid;gap:14px;min-width:0;font:inherit';form.method='dialog';
 const title=make('strong');title.id='inquiry-title';
 const close=make('button',tr('Закрыть','Close'));close.type='button';close.onclick=()=>dialog.close();
 const contact=make('input'),body=make('textarea'),check=make('input'),trap=make('input');
 const error=make('p');error.role='status';error.style.overflowWrap='anywhere';
 const send=make('button',tr('Отправить через сайт','Submit online'));
 const mail=make('a',tr('Открыть почту','Open email app'));
 mail.className='under';send.type='submit';send.className=source?'button':'pill';close.className=source?'outline-link':'under';
 contact.type='email';contact.autocomplete='email';contact.required=true;contact.maxLength=254;
 body.required=true;body.rows=5;body.maxLength=4000;
 trap.type='text';trap.hidden=true;trap.autocomplete='off';trap.tabIndex=-1;
 check.type='checkbox';check.required=true;check.style.cssText='width:1em;height:1em;appearance:auto;margin-right:8px';
 const label=(title,field)=>{
  const item=make('label',title);item.style.minWidth='0';
  field.className='ym-disable-keys';field.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;color:inherit;background:transparent;padding:9px;border:1px solid currentColor';
  item.append(field);return item;
 };
 const agreement=make('label'),link=make('a',tr('обработку данных для ответа','processing my data to reply'));
 link.href=(en?'/en':'')+'/dokumenty/soglasie/#obrashcheniya';link.target='_blank';link.rel='noopener noreferrer';link.style.textDecoration='underline';
 agreement.append(check,tr('Даю ООО «АЭЛИТА ПРОДАКШЕН» согласие на ','I consent to AELITA PRODUCTION LLC '),link);
 form.append(title,label(tr('Почта для ответа','Email for a reply'),contact),label(tr('Сообщение','Message'),body),trap,agreement,send,error,mail,close);
 dialog.append(form);document.body.append(dialog);
 let topic='',address='',busy=false,started=false,prepared=false;
 const tickets=new Map();
 function start(){if(!started){started=true;goal('brief_start')}}
 function draftReady(){
   if(!prepared&&body.value.trim()){prepared=true;goal('brief_draft')}
 }
 function update(){
   const href='mailto:'+address+'?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(body.value);
   mail.href=href.length>1900?'mailto:'+address:href;
   mail.textContent=href.length>1900?tr('Скопируйте сообщение и откройте почту','Copy the message and open your email app'):tr('Открыть почту','Open email app');
 }
 function open(a,name){
   if(busy){dialog.showModal();return}
   if(!message&&topic!==name){body.value='';prepared=false}
   topic=name;address=a.href.slice(7).split('?')[0];title.textContent=topic;
   if(message)body.value=message.value;
   error.textContent='';check.checked=false;send.disabled=false;update();
   dialog.showModal();start();draftReady()
 }
 form.addEventListener('input',()=>{
   if(!busy){error.textContent='';send.disabled=false;draftReady()}
   if(message&&document.activeElement===body){message.value=body.value;message.dispatchEvent(new Event('input',{bubbles:true}))}
   update()
 });
 mail.addEventListener('click',update);
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy||!check.checked||trap.value||!form.reportValidity())return;
   if(!body.value.trim()){body.focus();return}
   const data={topic,message:body.value.trim(),email:contact.value.trim(),consent:'2026-12-24',website:''};
   const key=JSON.stringify(data);
   if(!tickets.has(key))tickets.set(key,{id:crypto.randomUUID()});
   const ticket=tickets.get(key);
   busy=send.disabled=contact.disabled=body.disabled=check.disabled=true;
   error.textContent=tr('Сохраняем…','Saving…');
   try{
     if(!ticket.receipt){
       const r=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000),
         headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...data,id:ticket.id})});
       const result=r.ok&&await r.json();
       if(!result?.ok||result.id!=='web-'+ticket.id)throw Error();
       ticket.receipt=result.id;
       if(!result.duplicate)goal('brief_submit')
     }
     error.textContent=tr('Заявка сохранена. Номер ','Saved. Reference ')+ticket.receipt;
   }catch{
     error.textContent=tr('Нет подтверждения. Повторите попытку или напишите на почту. Текст сохранён в форме.','No confirmation. Retry or use email. Your draft is still here.');
     send.disabled=false
   }finally{busy=contact.disabled=body.disabled=check.disabled=false}
 });
 if(source&&subject&&message){
   const draft=document.getElementById('draft'),row=source.querySelector('.letter-buttons');
   const online=make('button',tr('Отправить через сайт','Submit online'));
   online.className='outline-link';online.type='button';online.hidden=true;row.append(online);
   const reveal=()=>{start();online.hidden=!message.value.trim()};
   message.addEventListener('input',reveal);
   const preparedLetter=()=>{if(message.value.trim()&&!prepared){prepared=true;goal('brief_draft')}};
   document.getElementById('copy-letter')?.addEventListener('click',preparedLetter);
   draft.addEventListener('click',preparedLetter);
   online.onclick=()=>open(draft,subject.selectedOptions[0].text);
 }else{
   const mark=()=>document.querySelectorAll('.email a[href^="mailto:"], a.under[href^="mailto:"]').forEach(a=>a.dataset.onlineChoice='');
   mark();new MutationObserver(mark).observe(document.querySelector('#portfolio-root')||document.body,{childList:true,subtree:true});
   document.addEventListener('click',e=>{
     const a=e.target.closest('[data-online-choice]');
     if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
     e.preventDefault();open(a,a.matches('.under')?tr('Занятия и мастермайнды','Classes and mastermind groups'):tr('Сотрудничество','Collaboration'))
   });
 }
})();
