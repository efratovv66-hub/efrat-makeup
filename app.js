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
form.onsubmit=async e=>{
  e.preventDefault()
  const button=$('form button'), error=$('[role=alert]')
  const data=Object.fromEntries(new FormData(form))
  error.textContent=''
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

const localBooking = ['localhost','127.0.0.1'].includes(location.hostname)
if(!localBooking){
  const notice='הזמנת תורים באתר תיפתח בקרוב'
  $('#title').textContent=notice
  form.remove()
  $('#faq details:first-of-type').lastChild.textContent=notice+'.'
  $('#faq details:last-of-type').lastChild.textContent='כדאי להתחיל בגלריית ההשראה ולבחור את המראה שהכי מוצא חן בעינייך.'
  document.querySelectorAll('[data-book], #album .primary').forEach(b=>b.lastChild.textContent='תורים בקרוב')
}
