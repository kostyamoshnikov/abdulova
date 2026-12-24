(() => {
  const notice = document.querySelector("[data-cookie-notice]");
  const close = notice?.querySelector("[data-cookie-dismiss]");
  if (!notice || !close) return;

  const storageKey = "katya.cookie-notice.v1";
  const lifetime = 180 * 24 * 60 * 60 * 1000;

  const wasSeen = () => {
    try {
      const timestamp = Number(localStorage.getItem(storageKey));
      return timestamp > 0 && timestamp <= Date.now() && Date.now() - timestamp < lifetime;
    } catch {
      return false;
    }
  };

  let opener = null;
  notice.hidden = wasSeen();
  window.addEventListener("pageshow", () => { notice.hidden = wasSeen(); });

  function hide() {
    notice.hidden = true;
    opener?.focus();
    opener = null;
  }

  close.addEventListener("click", () => {
    try {
      localStorage.setItem(storageKey, String(Date.now()));
    } catch {
      // The notice can be dismissed when browser storage is unavailable.
    }
    hide();
  });

  notice.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });

  document.querySelectorAll("[data-cookie-settings]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const sheet = link.closest("#footer-documents");
      opener = sheet ? document.querySelector("[data-legal-open]") : link;
      if (sheet?.open) sheet.close();
      notice.hidden = false;
      close.focus();
    });
  });
})();



// Optional analytics. Dismissing the essential storage notice is not consent.
;(()=>{
 'use strict';
 const id=115468057,host='katya-abdulova.ru',key='analytics-opt-in-'+id;
 const en=document.documentElement.lang==='en';
 const enabled=()=>{try{const ts=Number(localStorage.getItem(key));return ts>0&&ts<=Date.now()&&Date.now()-ts<15552000000}catch{return false}};
 const button=document.querySelector('[data-analytics-choice]');
 const active=()=>enabled()&&location.hostname===host&&location.protocol==='https:';
 function boot(){
   if(!active()||window.portfolioMetrics)return;
   window.portfolioMetrics=true;
   window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};
   window.ym.l=Date.now();
   const script=document.createElement('script');
   script.referrerPolicy='no-referrer';script.async=true;
   script.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
   window.ym(id,'init',{ssr:true,clickmap:false,trackLinks:false,webvisor:false,trackHash:false,accurateTrackBounce:true,
     url:location.origin+location.pathname,referrer:''});
   document.head.append(script);
 }
 if(button){
   const label=()=>button.textContent=enabled()?(en?'Turn off analytics':'Отключить аналитику'):(en?'Allow Yandex Metrica':'Разрешить Яндекс Метрику');
   label();
   button.addEventListener('click',()=>{
     try{
       if(enabled()){localStorage.removeItem(key);window.ym?.(id,'destruct');location.reload();return}
       localStorage.setItem(key,String(Date.now()));label();boot()
     }catch{button.textContent=en?'Storage unavailable. Analytics off.':'Хранилище недоступно. Аналитика выключена.'}
   });
 }
 boot();
 window.addEventListener('storage',e=>{if(e.key===key||!e.key){if(!enabled()&&window.portfolioMetrics)location.reload();else boot()}});
 const goals=new Set(['brief_start','brief_draft','brief_copy','brief_mail_open','brief_submit','account_open','support_open','ticket_open']);
 const goal=name=>{
   if(!active()||!goals.has(name)||!window.ym)return;
   try{window.ym(id,'reachGoal',name);window.ym(id,'params',{contact_action:name})}catch{}
 };
 window.portfolioGoal=goal;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a,button');
   if(!a)return;
   if(a.id==='copy-letter')goal('brief_copy');
   if(a.matches('[data-bot-launch]'))goal('support_open');
   if(a.href?.startsWith('mailto:')&&!a.matches('[data-online-choice]'))goal('brief_mail_open');
   if(a.href?.includes('/kabinet'))goal('account_open');
   if(a.matches('[data-ticket]'))goal('ticket_open');
 },true);
})();
