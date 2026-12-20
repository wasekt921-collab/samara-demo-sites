const $=s=>document.querySelector(s), form=$('form'),dialog=$('dialog')
const jobs=[
 ['Ремонт и диагностика подвески','Проверка элементов подвески и устранение неисправностей'],
 ['Ремонт двигателя и навесного оборудования','Диагностика и ремонт двигателя и его навесного оборудования'],
 ['Техническое обслуживание (ТО)','Плановое обслуживание автомобиля'],
 ['Электронная диагностика автомобиля','Проверка электронных систем автомобиля'],
 ['Диагностика АКБ и МКПП','Проверка аккумулятора и механической коробки передач'],
 ['Мелкий ремонт','Небольшие ремонтные работы'],
 ['Кузовной ремонт автомобилей','Восстановление кузовных элементов']]

function edit(){
 $('#title').textContent='Быстрая заявка'
 $('#result').hidden=true;form.hidden=false;dialog.scrollTop=0
}
function openForm(index=0){
 edit();form.elements.service.selectedIndex=index;dialog.showModal()
}
jobs.forEach(([title,desc],i)=>{
 const b=document.createElement('button')
 b.className='row'
 b.innerHTML=`<strong>${title}<small>${desc}</small></strong><b>По запросу</b><span>↗</span>`
 b.onclick=()=>openForm(i+1)
 $('#rows').append(b)
 form.elements.service.add(new Option(title))
})
document.querySelectorAll('.order').forEach(b=>b.onclick=()=>openForm())
$('#close').onclick=()=>dialog.close()
$('#result button').onclick=edit
form.oninput=()=>form.elements.problem.setCustomValidity('')
form.onsubmit=e=>{
 e.preventDefault()
 const {service,car,problem,phone}=form.elements
 if(!problem.value.trim()){problem.setCustomValidity('Опишите проблему');problem.reportValidity();return}
 $('#result p').textContent=[service.value,car.value.trim(),problem.value.trim(),phone.value.trim(),'Демо-заявка не отправлена. Данные остаются на устройстве.'].filter(Boolean).join('\n\n')
 $('#title').textContent='Демо-заявка готова'
 form.hidden=true;$('#result').hidden=false;dialog.scrollTop=0;$('#result button').focus()
}
function menu(on){
 $('nav').classList.toggle('open',on)
 $('#burger').setAttribute('aria-expanded',on)
 $('#burger').textContent=on?'×':'☰'
}
$('#burger').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
gsap.registerPlugin(ScrollTrigger)

