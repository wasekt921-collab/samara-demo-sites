const $=s=>document.querySelector(s), projects=[
['Сосны','c02',420,2,'Панорамная гостиная выходит к бассейну. На втором этаже — четыре спальни с видом на кроны сосен. Глубокий вынос кровли защищает террасу от дождя.'],
['Роща','656',285,1,'Одноэтажный дом огибает берёзовую рощу. Спальни и общую зону разделяет внутренний двор, а вдоль сада проходит крытая терраса.'],
['Озеро','e01',340,2,'В центре дома — гостиная со вторым светом и видом на озеро. В боковом крыле расположены сауна и гостевые комнаты с отдельным выходом к воде.']]
const dialog=$('dialog'),article=$('article'),arrow='<svg><use href="#arrow"/></svg>',motion=matchMedia('(prefers-reduced-motion:no-preference)')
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
 show('<h3>Обсудить проект</h3><p>Заполните детали. Кнопка откроет почтовое приложение с черновиком письма.</p><form><label>Проект<select>'+['Индивидуальный',...projects.map(p=>p[0]),'Каркасный дом под ключ','Комплектация коробки'].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Площадь, м²<input type="number" min="1" required placeholder="Например, 250"></label><label>Пожелания<textarea placeholder="Участок, комнаты, сроки…"></textarea></label><button class="cta">Подготовить письмо</button><output></output></form>')
 $('select').value=name
 $('input').value=projects.find(p=>p[0]===name)?.[2]||''
 $('form').onsubmit=e=>{
  e.preventDefault()
  const message='Здравствуйте! Хочу обсудить проект с Каркас на века.\nНаправление: '+$('select').value+'\nПлощадь: '+$('input').value+' м²\nПожелания: '+$('textarea').value
  window.location.href='mailto:valery@karkas-na-veka.ru?subject='+encodeURIComponent('Запрос на строительство дома')+'&body='+encodeURIComponent(message)
  $('output').textContent='Проверьте черновик в почтовом приложении перед отправкой.'
 }
}
document.querySelectorAll('.brief').forEach(b=>b.onclick=()=>brief())
function detail(i){
 const [name,img,size,floors,desc]=projects[i]
 show(`<img alt="${name}" src="../global-house/assets/${img}.webp"><h3>${name} · ${size} м²</h3><p>${desc}</p><button class="cta">Обсудить проект ${arrow}</button>`)
 $('article button').onclick=()=>brief(name)
}
projects.forEach(([name,img,size,floors],i)=>{
 const b=document.createElement('button')
 b.innerHTML=`<div><img src="../global-house/assets/${img}.webp" alt=""></div>${name} ↗ <small>${size} м² · ${floors===1?'1 этаж':'2 этажа'}</small>`
 b.onclick=()=>detail(i);$('.grid').append(b)
})
projects.forEach(([name,file],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML=`<img alt="" src="../global-house/assets/${file}.webp"><span>${name}</span>`
 btn.onclick=()=>change(i-index)
 $('.choices').append(btn)
})
function change(step){
 index=(index+step+3)%3
 const [name,img,size]=projects[index]
 $('h1').innerHTML='Дом <br>«'+name+'»'
 $('.intro p').textContent=size+' м²  ·  '+(projects[index][3]===1?'1 этаж':'2 этажа')
 $('.intro a').href=index?'#projects':'#build'
 $('.intro a').innerHTML=(index?'Все проекты':'Как строим')+arrow
 document.querySelectorAll('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 $('.current').innerHTML=`<img src="../global-house/assets/${img}.webp" alt=""><span>Дом «${name}»<small>${size} м²</small></span>${arrow}`
 $('#num').textContent='0'+(index+1)
 $('.ctrl').style.setProperty('--progress',(index+1)*100/3+'%')
 if(!step)return
 window.selectBuild?.(index)
 const photo=new Image();photo.alt=name;photo.src='../global-house/assets/'+(index?img:'stage0')+'.webp'
 const box=$('.photos'),old=box.lastElementChild
 box.append(photo)
 if(motion.matches)gsap.fromTo(photo,{opacity:0,y:8},{opacity:1,y:0,duration:.65,ease:'power3.inOut',onComplete:()=>old.remove()})
 else old.remove()
}
change(0)
$('.current').onclick=()=>detail(index)
document.querySelectorAll('.ctrl button').forEach((b,i)=>b.onclick=()=>change(i?1:-1))
const menu=$('.menu')
function toggle(open){$('nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>toggle(!$('nav').classList.contains('open'))
$('nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
;[['Знакомство и участок','Обсуждаем состав семьи, привычки и бюджет. Изучаем рельеф, подъезд и стороны света.'],['Проектирование','Согласуем планировку и фасады, готовим конструктивные чертежи и схемы инженерных сетей.'],['Строительство','Фиксируем смету и график. Возводим фундамент, стены и кровлю, монтируем окна и коммуникации.'],['Отделка и сдача','Завершаем отделку, проверяем инженерные системы и передаём ключи вместе с документацией.']].forEach(([t,d],i)=>$('#steps').insertAdjacentHTML('beforeend',`<details><summary>0${i+1}　${t}</summary><p>${d}</p></details>`))
gsap.registerPlugin(ScrollTrigger)
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
 gsap.timeline().from('.photos',{opacity:0,y:18,duration:.95,ease:'power3.out'}).from('.intro > *',{y:24,duration:.7,stagger:.1,ease:'power3.out'},0).from('.bar',{opacity:0,duration:.6},.45)
 for(const el of document.querySelectorAll('.block h2,.grid button,details'))gsap.from(el,{y:35,opacity:0,duration:.75,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 98%',once:true}})
})
document.addEventListener('toggle',()=>ScrollTrigger.refresh(),true)


