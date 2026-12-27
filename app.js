const $ = s => document.querySelector(s)
const services = ['איפור כלות','איפור ערב','הדבקת ריסים','ייעוץ והתאמת איפור']
const descriptions = ['מראה אישי ליום החתונה שלך','מטבעי ועד מעושן, לפי הסגנון שלך','הדגשה עדינה או מראה מלא','בחירת גוונים ומראה לאירוע']
const form = $('form'), booking = $('#booking'), album = $('#album'), success = $('#success')
const fields = form.elements
function toggle(open){
  $('nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick = () => toggle(!$('nav').classList.contains('open'))
$('nav').onclick = () => toggle(false)
function book(i=0){
  album.close()
  success.hidden=true
  form.hidden=false
  fields.service.selectedIndex=i
  fields.date.min = new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jerusalem'})
  $('[role=alert]').textContent=''
  booking.showModal()
}
services.forEach((name,i)=>{
  fields.service.add(new Option(name,i))
  const card=document.createElement('button')
  card.className='card'
  card.innerHTML='<div class="photo p'+i+'"></div><h3>'+name+'<svg><use href="#arrow"/></svg></h3>'+descriptions[i]
  card.onclick=()=>book(i)
  $('.cards').append(card)
})
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>book())
document.querySelectorAll('.close,#success button').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function slide(i){
  i=(i+3)%3
  $('#album .photo').className='photo p'+i
  $('#album h2').textContent=services[i]
  $('#album .primary').onclick=()=>book(i)
  $('#album .actions button:first-child').onclick=()=>slide(i-1)
  $('#album .actions button:last-child').onclick=()=>slide(i+1)
}
$('#gallery').onclick=()=>{slide(0);album.showModal()}
const whatsapp = '972546155333'
const localBooking = ['localhost','127.0.0.1'].includes(location.hostname)
if (!localBooking) {
  $('form small').textContent='בוואטסאפ תיפתח הודעה עם הפרטים שמילאת. לחצי שם על שליחה. התור ייקבע רק לאחר אישור מאפרת.'
  $('form button').firstChild.textContent='להמשך בוואטסאפ '
  $('#faq details:first-of-type').lastChild.textContent='בחרי שירות, תאריך ושעה מועדפת ומלאי את הפרטים. לחצי על ״להמשך בוואטסאפ״ ושלחי את ההודעה שנפתחה. אחזור אלייך לתיאום המחיר, המקום והשעה. התור סופי רק אחרי אישור ממני.'
  fields.phone.required=false
  fields.phone.closest('label').firstChild.textContent='טלפון לחזרה (לא חובה)'
}

function requestViaWhatsApp(data,error){
  const now=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Jerusalem'})
  if (data.date+' '+data.time <= now.slice(0,16)){
    error.textContent='בחרי תאריך ושעה עתידיים לפי שעון ישראל.'
    return
  }
  const phone=data.phone.trim().replace(/[ ()-]/g,'').replace(/^\+972/,'0')
  if (data.phone.trim() && !/^0(?:[23489]\d{7}|[57]\d{8})$/.test(phone)){
    error.textContent='בדקי את מספר הטלפון או השאירי את השדה ריק.'
    fields.phone.focus()
    return
  }
  const message=[
    'היי אפרת, אני '+data.name.trim()+'.',
    'אשמח לבדוק זמינות לתור עבור '+services[data.service]+'.',
    'תאריך מועדף: '+data.date.split('-').reverse().join('/'),
    'שעה מועדפת: '+data.time,
    phone && 'טלפון לחזרה: '+phone,
    data.notes.trim() && 'הערות: '+data.notes.trim()
  ].filter(Boolean).join('\n')
  window.location.assign('https://wa.me/'+whatsapp+'?text='+encodeURIComponent(message))
}

form.onsubmit=async e=>{
  e.preventDefault()
  const button=$('form button'), error=$('[role=alert]')
  const data=Object.fromEntries(new FormData(form))
  error.textContent=''
  if(!localBooking) return requestViaWhatsApp(data,error)
  button.disabled=true
  try{
    const response=await fetch('/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    if(!response.ok){error.textContent=(await response.json()).error;return}
    $('#success p:last-of-type').textContent=services[data.service]+' · '+data.date.split('-').reverse().join('/')+' · '+data.time
    form.hidden=true
    success.hidden=false
    form.reset()
  }catch{error.textContent='לא ניתן לאשר שהבקשה נשמרה. בדקי את החיבור לשרת.'}
  finally{button.disabled=false}
}
