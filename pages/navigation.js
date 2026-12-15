(() => {
  const all = selector => document.querySelectorAll(selector)
  const el = (tag, cls, label) => {
    const node = document.createElement(tag)
    node.className = cls
    if (label) node.textContent = label
    return node
  }
  all('.mobile-nav a').forEach(link => link.addEventListener('click', () => link.closest('[popover]')?.hidePopover?.()))
  const form = document.querySelector('.inquiry-form')
  if (!form) return
  const site = 'https://katya-abdulova.ru'
  const controls = form.querySelector('fieldset')
  const send = form.querySelector('[type=submit]')
  const topic = form.querySelector('[name=topic]')
  const note = el('p','form-note')
  note.setAttribute('role','status')
  form.append(note)
  let previous, id, pending = false
  let selected = ''
  const reset = () => {
    if (topic.value !== 'event') selected = ''
    send.textContent = selected ? 'Отправить заявку' : 'Отправить предложение'
  }
  topic.onchange = reset
  const fallback = () => {
    const a=el('a','', 'Написать на почту')
    a.href='mailto:aelita.production@yandex.ru'
    note.append(' ',a)
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault()
    if(pending)return
    const values=Object.fromEntries(new FormData(form))
    const entry={...values,consent:values.consent==='on',eventId:selected}
    if(entry.topic==='event'&&!selected){note.textContent='Выберите событие в афише.';return}
    pending=true; controls.disabled=true; note.textContent='Отправляем…'
    try {
      const signature=JSON.stringify(entry)
      if(signature!==previous){id=crypto.randomUUID();previous=signature}
      const res=await fetch(site+'/api/inquiries',{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({...entry,id}),signal:AbortSignal.timeout(14000)})
      const data=await res.json()
      if(!data.message)throw Error()
      note.textContent=data.message
      if(res.ok){controls.hidden=true;return}
      fallback()
    } catch {
      note.textContent='Нет подтверждения отправки. Повторите попытку или свяжитесь напрямую.'
      fallback()
    } finally {pending=false;controls.disabled=false}
  })
  send.disabled=false
  const area=document.querySelector('#afisha .wrap')
  if(!area)return
  const film=area.querySelector('.cinema')
  const ended=()=>Date.now()>=Date.parse('2026-12-20T20:00:00+03:00')
  if(ended())film?.remove()
  else if(Date.now()>=Date.parse('2026-12-20T17:00:00+03:00'))film?.querySelector('.cinema-box')?.remove()
  const message=el('p','agenda-empty')
  area.append(message)
  async function load(){
    try{
      const response=await fetch(site+'/api/schedule',{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8500)})
      if(!response.ok)throw Error()
      const data=await response.json()
      if(!Array.isArray(data.regular))throw Error()
      if(!data.film||ended())film?.remove()
      else if(film){
        film.querySelector('h2').textContent=data.film.title
        film.querySelector('.cinema-copy p').textContent=data.film.description
        const venue=film.querySelector('.cinema-ticket .cinema-format > span')
        if(venue)venue.textContent=data.film.location
      }
      const list=el('div','agenda-list')
      for(const row of data.regular){
        if(!row.id||row.startsAt<Date.now())continue
        const item=el('article','event'), body=el('div','')
        const date=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Moscow'}).format(row.startsAt)
        body.append(el('p','eyebrow',date+' · МСК'),el('h3','',row.title),el('p','event-place',row.location),el('p','',row.description))
        const action=el('a','outline-link','Подать заявку')
        action.href='#contact'
        action.onclick=()=>{
          topic.querySelector('option[value=event]')?.remove()
          topic.add(new Option('Событие · '+row.title,'event',false,true))
          selected=row.id;reset()
        }
        item.append(body,action);list.append(item)
      }
      area.append(list)
      if(!film?.isConnected&&!list.childElementCount)message.textContent='Ближайшие даты пока не объявлены.'
    }catch{message.textContent='Не удалось обновить афишу. Уточните даты и наличие мест у организатора.'}
  }
  void load()
})()
