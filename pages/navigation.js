(() => {
  const en = document.documentElement.lang === 'en'
  for (const a of document.querySelectorAll('.mobile-nav a')) {
    a.addEventListener('click', () => a.closest('[popover]')?.hidePopover?.())
  }
  const area=document.querySelector('#afisha .wrap')
  if (area) {
    const tick=()=>{
      const film=area.querySelector('.cinema')
      if (!film || film.dataset.postponed) return
      if(Date.now()>=Date.parse('2026-12-20T20:00:00+03:00')) {
        const a=document.createElement('a')
        a.href=(en ? 'https://aelita-production.ru/en/tickets/' : 'https://aelita-production.ru/tickets/')
        a.className='text-link'
        a.textContent=(en ? 'Upcoming events at AELITA' : 'Ближайшие события в афише «Аэлиты»')
        film.replaceWith(a)
      } else if (Date.now()>=Date.parse('2026-12-20T17:00:00+03:00')) {
        film.querySelector('.cinema-box')?.remove()
      }
    }
    tick()
    window.addEventListener('pageshow',tick)
    document.addEventListener('visibilitychange',tick)
    setInterval(tick,60000)
  }
  const form=document.querySelector('#letter')
  if(!form)return
  const purpose=form.querySelector('select')
  const message=form.querySelector('textarea')
  const draft=form.querySelector('#draft')
  const copy=form.querySelector('#copy-letter')
  const note=form.querySelector('#letter-note')
  form.addEventListener('submit',e=>e.preventDefault())
  const address=()=>document.querySelector('.contact-links a[href^="mailto:"]')?.textContent.trim() || 'aelita.production@yandex.ru'
  const heading=()=> (en ? 'Katya Abdulova · ' : 'Катя Абдулова · ')+purpose.selectedOptions[0].text
  function update() {
    note.textContent=''
    draft.href='mailto:'+address()+'?subject='+encodeURIComponent(heading())+'&body='+encodeURIComponent(message.value.trim())
  }
  function picked() {
    const key=location.hash.slice(1)
    if(key==='proposal'||key==='individual')purpose.value=key
    update()
  }
  window.addEventListener('hashchange',picked)
  document.querySelector('[data-proposal]')?.addEventListener('click',()=>{purpose.value='proposal';update()})
  window.addEventListener('portfolio-ready',update)
  form.addEventListener('input',update)
  form.addEventListener('change',update)
  draft.addEventListener('click',()=>{update();note.textContent=(en ? 'If your email app didn’t open, copy the text and email aelita.production@yandex.ru.' : 'Если почта не открылась, скопируйте текст и напишите на aelita.production@yandex.ru.').replaceAll('aelita.production@yandex.ru',address())})
  copy.hidden=false
  copy.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(heading()+'\n\n'+message.value.trim())
      note.textContent=(en ? 'Text copied. Email your message to aelita.production@yandex.ru.' : 'Текст скопирован. Письмо можно отправить на aelita.production@yandex.ru.').replaceAll('aelita.production@yandex.ru',address())
    }catch{
      message.focus()
      message.select()
      note.textContent=(en ? 'Copy the selected text and email it to aelita.production@yandex.ru.' : 'Скопируйте выделенный текст и отправьте письмо на aelita.production@yandex.ru.').replaceAll('aelita.production@yandex.ru',address())
    }
  })
  picked()
})()
