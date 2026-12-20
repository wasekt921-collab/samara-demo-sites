const $ = s => document.querySelector(s);
const statuses = ['Новый','Написала','Ответили','Не интересно'];
let saved = {};
try { saved=JSON.parse(localStorage.getItem('houseLeadsV1')||'{}'); } catch {}
function persist(){try{localStorage.setItem('houseLeadsV1',JSON.stringify(saved));}catch{}}
function element(tag,text,cls){
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(cls)e.className=cls;
  return e;
}
function initialMessage(r){
  return 'Здравствуйте! Увидела компанию «'+r.name+'» в Яндекс Картах. Я оформляю сайты для строительных компаний. У меня есть готовый пример сайта для домов под ключ. Могу адаптировать его под ваши проекты, показать этапы строительства и добавить удобную заявку в WhatsApp. Клиенты смогут выбрать дом и сразу написать вам. Можно прислать пример?';
}
function message(r){return saved[r.wa]?.message??initialMessage(r);}
function status(r){return saved[r.wa]?.status??'Новый';}
function waLink(r,text){return 'https://wa.me/'+r.wa+'?text='+encodeURIComponent(text);}
function tgDraft(r){return r.telegram+'?text='+encodeURIComponent(message(r));}
function telegramChat(r){return ['Чат / профиль','По номеру'].includes(r.telegram_type);}
function link(text,href,cls){
  const a=element('a',text,cls);
  if(/^https?:\/\//i.test(href)){a.href=href;a.target='_blank';a.rel='noopener noreferrer';}
  return a;
}
let timer;
function toast(text){
  const t=$('#toast');t.textContent=text;t.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,1800);
}
function visibleRows(){
  const q=$('#search').value.toLocaleLowerCase('ru').trim(), s=$('#status-filter').value, t=$('#telegram-filter').value;
  return leads.map((r,i)=>({r,i})).filter(({r})=>
    (r.name+' '+r.address).toLocaleLowerCase('ru').includes(q)&&(!s||status(r)===s)
      &&(!t||t==='any'&&!!r.telegram||t==='chat'&&telegramChat(r)||t==='channel'&&r.telegram_type==='Канал'));
}
function render(){
  const body=$('#rows');body.replaceChildren();
  const visible=visibleRows();
  $('#count').textContent='Показано '+visible.length+' из '+leads.length;
  for(const {r,i} of visible){
    const row=element('tr');
    const cell=(label,text)=>{const td=element('td',text);td.dataset.label=label;row.append(td);return td;};
    cell('A',String(i+1).padStart(3,'0'));
    const company=cell('B',r.name);
    if(r.site)company.append(link('Сайт ↗',r.site,'source'));
    if(r.maps)company.append(link('Яндекс Карты ↗',r.maps,'source'));
    cell('C',r.address||'—');
    cell('D',r.rating?'★ '+r.rating:'—');
    cell('E',r.reviews?r.reviews+' отз.':'—');
    const contact=cell('F');
    const wa=link('Открыть WhatsApp ↗',waLink(r,message(r)),'wa');
    contact.append(wa,element('span','+'+r.wa,'phone'));
    let tg;
    if(r.telegram){
      tg=link(telegramChat(r)?'Telegram · черновик ↗':'Telegram ↗',telegramChat(r)?tgDraft(r):r.telegram,'tg-link');
      contact.append(tg,element('small',r.telegram_type,'tg-type'));
    }
    const msg=cell('G · Текст сообщения');
    const area=element('textarea');area.value=message(r);area.setAttribute('aria-label','Сообщение для '+r.name);
    area.addEventListener('input',()=>{
      saved[r.wa]??={};saved[r.wa].message=area.value;persist();
      wa.href=waLink(r,area.value);
      if(tg&&telegramChat(r))tg.href=r.telegram+'?text='+encodeURIComponent(area.value);
    });
    const actions=element('div',undefined,'actions'), copy=element('button','Копировать');
    copy.type='button';
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(area.value);toast('Текст скопирован');}
      catch{area.focus();area.select();if(document.execCommand('copy'))toast('Текст скопирован');else toast('Текст выделен для копирования');}
    };
    actions.append(copy);msg.append(area,actions);
    const state=cell('H · Статус'), select=element('select');
    select.setAttribute('aria-label','Статус '+r.name);
    statuses.forEach(s=>select.add(new Option(s,s)));
    select.value=status(r);
    select.onchange=()=>{saved[r.wa]??={};saved[r.wa].status=select.value;persist();if($('#status-filter').value)render();};
    state.append(select);body.append(row);
  }
}
function exportCsv(){
  const quote=v=>{
    let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const rows=[['A','Компания','Адрес','Рейтинг','Отзывы','WhatsApp','Текст сообщения','Статус','Сайт','Карта','Telegram','Тип Telegram']];
  visibleRows().forEach(({r,i})=>rows.push([i+1,r.name,r.address,r.rating,r.reviews,'https://wa.me/'+r.wa,message(r),status(r),r.site,r.maps,r.telegram,r.telegram_type]));
  const blob=new Blob(['\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob), a=element('a');a.href=url;a.download='doma-pod-klyuch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#search').addEventListener('input',render);
$('#status-filter').addEventListener('change',render);
$('#telegram-filter').addEventListener('change',render);
$('#export').addEventListener('click',exportCsv);
render();
