const $=s=>document.querySelector(s), projects=[
['Панорама','c02',220,2,'Два этажа среди сосен. Из кухни-гостиной можно выйти на террасу у воды, а из спален наверху видны кроны деревьев.'],
['Семейный','656',150,1,'Все комнаты на одном уровне. Спальни выходят в тихий двор, а длинная крытая терраса соединяет гостиную с садом.'],
['Простор','e01',180,2,'Просторная гостиная со вторым светом и видом на воду. В отдельном крыле можно разместить кабинет и гостевую спальню.']]
const dialog=$('dialog'),article=dialog.querySelector('article'),arrow='<svg><use href="#arrow"/></svg>',motion=matchMedia('(prefers-reduced-motion:no-preference)')
let index=0
function show(html){
 article.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('.close').focus()
 if(motion.matches)gsap.fromTo(dialog,{y:18,opacity:0},{y:0,opacity:1,duration:.32})
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function brief(name='Индивидуальный'){
 show('<h3 id="modal-title">Обсудить проект</h3><p>Демо-форма. Перед отправкой вы сможете проверить текст в Telegram.</p><form><label>Проект<select>'+['Индивидуальный',...projects.map(p=>p[0])].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Желаемая площадь, м²<input type="number" min="1" max="10000" required placeholder="Например, 150"></label><label>Пожелания<textarea maxlength="500" placeholder="Участок, комнаты, сроки…"></textarea></label><button class="cta">Подготовить текст <svg><use href="#arrow"/></svg></button><div class="draft" hidden><output aria-live="polite"></output><a class="cta" target="_blank" rel="noreferrer">Открыть Telegram '+arrow+'</a></div></form>')
 $('select').value=name
 const form=$('dialog form'), draft=$('.draft'), submit=form.querySelector('button')
 const area=$('dialog input'), project=$('dialog select')
 function fill(){area.value=projects.find(p=>p[0]===project.value)?.[2]||''}
 fill()
 project.onchange=fill
 form.oninput=()=>{draft.hidden=true;submit.hidden=false}
 form.onsubmit=e=>{
   e.preventDefault()
   const desc=project.value==='Индивидуальный'?'Интересует индивидуальный проект.':'Понравился пример «'+project.value+'».'
   const msg='Здравствуйте! Хочу обсудить строительство дома площадью '+area.value+' м². '+desc+' '+$('dialog textarea').value.trim()+' Подскажите, что входит в стоимость и как получить предварительный расчёт?'
   $('dialog output').textContent=msg
   const link=draft.querySelector('a')
   link.href='https://t.me/doma_i_kottedzhi?text='+encodeURIComponent(msg)
   submit.hidden=true;draft.hidden=false;link.focus()
 }
}
document.querySelectorAll('.brief').forEach(b=>b.onclick=()=>brief())
function detail(i){
 const [name,img,size,floors,desc]=projects[i]
 show(`<img alt="${name}" src="assets/${img}.webp"><h3 id="modal-title">${name} · ${size} м²</h3><p>${desc}</p><button class="cta">Обсудить проект ${arrow}</button>`)
 $('dialog article button').onclick=()=>brief(name)
}
projects.forEach(([name,img,size,floors],i)=>{
 const b=document.createElement('button')
 b.innerHTML=`<div><img src="assets/${img}.webp" alt=""></div>${name} ↗ <small>${size} м² · ${floors===1?'1 этаж':'2 этажа'}</small>`
 b.onclick=()=>detail(i);$('.grid').append(b)
})
projects.forEach(([name,file],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML=`<img alt="" src="assets/${file}.webp"><span>${name}</span>`
 btn.onclick=()=>{if(i!==index)change(i-index)}
 $('.choices').append(btn)
})
function change(step){
 index=(index+step+3)%3
 const [name,img,size]=projects[index]

 $('.intro p').textContent=size+' м²  ·  '+(projects[index][3]===1?'1 этаж':'2 этажа')
 $('.intro a').href=index?'#projects':'#build'
 $('.intro a').innerHTML=(index?'Все проекты':'Как строим')+arrow
 document.querySelectorAll('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 $('.current').innerHTML=`<img src="assets/${img}.webp" alt=""><span>Дом «${name}»<small>${size} м²</small></span>${arrow}`
 $('#num').textContent='0'+(index+1)
 $('.ctrl').style.setProperty('--progress',(index+1)*100/3+'%')
 if(!step)return
 window.selectBuild?.(index)
 const photo=new Image();photo.alt=name;photo.src='assets/'+(index?img:'stage0')+'.webp'
 const box=$('.photos'),old=box.lastElementChild
 box.append(photo)
 if(motion.matches)gsap.fromTo(photo,{opacity:0,y:8},{opacity:1,y:0,duration:.65,ease:'power3.inOut',onComplete:()=>old.remove()})
 else old.remove()
}
change(0)
$('.current').onclick=()=>detail(index)
document.querySelectorAll('.ctrl button').forEach((b,i)=>b.onclick=()=>change(i?1:-1))
const menu=$('.menu')
function toggle(open){$('nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');menu.textContent=open?'×':'☰';if(open)$('nav a').focus()}
menu.onclick=()=>toggle(!$('nav').classList.contains('open'))
$('nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)})
gsap.registerPlugin(ScrollTrigger)
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
 gsap.timeline().from('.photos',{opacity:0,y:18,duration:.85,ease:'power3.out',clearProps:'transform,opacity'}).from('.intro > *',{y:24,duration:.7,stagger:.1,ease:'power3.out'},0).from('.bar',{opacity:0,duration:.6},.45)
 for(const el of document.querySelectorAll('.block h2,.grid button,details'))gsap.from(el,{y:35,opacity:0,duration:.75,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 98%',once:true}})
})
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')ScrollTrigger.refresh()},true)
