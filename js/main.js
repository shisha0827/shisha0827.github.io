'use strict';
/* All interactions stay in this page. No fetch, cookies or persistent storage. */
document.documentElement.classList.add('js');
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');
function closeMenu(){toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Открыть меню');navigation?.classList.remove('open');}
toggle?.addEventListener('click',()=>{
 const open=toggle.getAttribute('aria-expanded')!=='true';
 toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');navigation?.classList.toggle('open',open);
});
navigation?.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle?.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});

// Position filter: native buttons and an announced result count.
const filters=[...document.querySelectorAll('[data-position-filter]')];
const players=[...document.querySelectorAll('[data-player-position]')];
filters.forEach(button=>button.addEventListener('click',()=>{
 const position=button.dataset.positionFilter;
 filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
 players.forEach(card=>{card.hidden=position!=='all'&&card.dataset.playerPosition!==position;});
 const count=players.filter(card=>!card.hidden).length;
 document.querySelector('[data-player-count]').textContent='Показано игроков: '+count;
}));

// Accessible match tabs. With JavaScript disabled, both lists remain readable.
const tabs=[...document.querySelectorAll('[data-match-tab]')];
function activateTab(button){
 tabs.forEach(tab=>{
  const active=tab===button;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
 });
}
tabs.forEach((button,index)=>{
 button.addEventListener('click',()=>activateTab(button));
 button.addEventListener('keydown',event=>{
  let next=index;
  if(event.key==='ArrowRight')next=(index+1)%tabs.length;
  else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=tabs.length-1;
  else return;
  event.preventDefault();activateTab(tabs[next]);tabs[next].focus();
 });
});
if(tabs.length)activateTab(tabs[0]);

// The fixed fixture is explicitly a learning example; dates carry Moscow's offset.
const timer=document.querySelector('[data-countdown]');
function updateCountdown(){
 if(!timer)return;
 const difference=Math.max(0,new Date(timer.dataset.countdown).getTime()-Date.now());
 const values={days:Math.floor(difference/86400000),hours:Math.floor(difference/3600000)%24,minutes:Math.floor(difference/60000)%60};
 for(const [key,value] of Object.entries(values))timer.querySelector('[data-'+key+']').textContent=String(value).padStart(2,'0');
 document.querySelector('[data-countdown-state]').textContent=difference===0?'Учебная дата наступила. Это не действующее расписание.':'';
}
if(timer){updateCountdown();setInterval(updateCountdown,30000);}

// A native dialog supplies modal semantics, focus containment and Escape handling.
const gallery=[...document.querySelectorAll('[data-lightbox]')];
const lightbox=document.querySelector('.lightbox');
let imageIndex=0,returnFocus=null;
function showImage(index){
 imageIndex=(index+gallery.length)%gallery.length;
 const source=gallery[imageIndex];const image=lightbox.querySelector('[data-lightbox-image]');
 image.src=source.getAttribute('href');image.alt=source.dataset.caption;
 lightbox.querySelector('[data-lightbox-caption]').textContent=source.dataset.caption;
 lightbox.querySelector('[data-lightbox-counter]').textContent=(imageIndex+1)+' / '+gallery.length;
}
if(lightbox&&typeof lightbox.showModal==='function'){
 gallery.forEach((link,index)=>link.addEventListener('click',event=>{event.preventDefault();returnFocus=link;showImage(index);lightbox.showModal();}));
 lightbox.querySelector('[data-lightbox-close]').addEventListener('click',()=>lightbox.close());
 lightbox.querySelector('[data-lightbox-prev]').addEventListener('click',()=>showImage(imageIndex-1));
 lightbox.querySelector('[data-lightbox-next]').addEventListener('click',()=>showImage(imageIndex+1));
 lightbox.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();showImage(imageIndex-1);}if(event.key==='ArrowRight'){event.preventDefault();showImage(imageIndex+1);}});
 lightbox.addEventListener('click',event=>{if(event.target===lightbox){const r=lightbox.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)lightbox.close();}});
 lightbox.addEventListener('close',()=>returnFocus?.focus({preventScroll:true}));
}

// Shared inline validation; errors are attached to their corresponding field.
function fieldError(field,message){
 field.setAttribute('aria-invalid',String(Boolean(message)));
 const error=document.getElementById(field.id+'-error');error.textContent=message;
 field.setAttribute('aria-describedby',error.id);
 return !message;
}
function clearErrors(form){form.querySelectorAll('[aria-invalid]').forEach(field=>fieldError(field,''));}
function moscowDay(){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 return ['year','month','day'].map(type=>parts.find(part=>part.type===type).value).join('-');
}
const trial=document.querySelector('[data-tryout-form]');
if(trial){
 const age=trial.querySelector('#tryout-age'),position=trial.querySelector('#tryout-position'),date=trial.querySelector('#tryout-date');
 const today=moscowDay(),last=new Date(today+'T00:00:00Z');last.setUTCDate(last.getUTCDate()+59);
 date.min=today;date.max=last.toISOString().slice(0,10);
 const result=trial.querySelector('[data-tryout-result]'),status=trial.querySelector('[data-tryout-status]');
 trial.addEventListener('submit',event=>{
  event.preventDefault();result.hidden=true;status.textContent='';
  const years=Number(age.value);let valid=true;
  if(!fieldError(age,!age.value?'Укажите возраст для учебного примера.':!Number.isInteger(years)||years<14||years>45?'Введите целое число от 14 до 45.':''))valid=false;
  if(!fieldError(position,!position.value?'Выберите амплуа.':''))valid=false;
  if(!fieldError(date,!date.value?'Выберите желаемую дату.':date.value<date.min||date.value>date.max?'Выберите дату в ближайшие 60 дней.':''))valid=false;
  if(!valid){status.textContent='Проверьте выделенные поля. Ничего не отправлено.';trial.querySelector('[aria-invalid=true]').focus();return;}
  const formatted=new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(date.value+'T00:00:00Z'));
  trial.querySelector('[data-tryout-summary]').textContent=years+' лет · '+position.value+' · '+formatted;
  result.hidden=false;status.textContent='Учебный итог показан. Заявка не отправлена и не сохранена.';
 });
 trial.addEventListener('input',()=>{result.hidden=true;status.textContent='';});
 trial.addEventListener('reset',()=>{clearErrors(trial);result.hidden=true;status.textContent='Выбор очищен.';trial.querySelector('[data-tryout-summary]').textContent='';});
 trial.querySelector('[data-demo-submit]').disabled=false;
}
const contact=document.querySelector('[data-contact-form]');
if(contact){
 const topic=contact.querySelector('#contact-topic'),message=contact.querySelector('#contact-message'),status=contact.querySelector('[data-contact-status]');
 message.addEventListener('input',()=>{contact.querySelector('[data-message-count]').textContent=message.value.length+' / 500';status.textContent='';});
 contact.addEventListener('submit',event=>{
  event.preventDefault();let valid=true;
  if(!fieldError(topic,!topic.value?'Выберите тему обращения.':''))valid=false;
  if(!fieldError(message,message.value.trim().length<10?'Напишите учебный пример не короче 10 знаков.':message.value.length>500?'Максимум 500 знаков.':''))valid=false;
  if(!valid){status.textContent='Проверьте поля. Сообщение не отправлено.';contact.querySelector('[aria-invalid=true]').focus();return;}
  contact.reset();clearErrors(contact);contact.querySelector('[data-message-count]').textContent='0 / 500';
  status.textContent='Учебный пример проверен. Ничего не отправлено; содержимое полей очищено.';
 });
 contact.querySelector('[data-demo-submit]').disabled=false;
}
