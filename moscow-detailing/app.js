const $=s=>document.querySelector(s), cmp=$('.compare'),range=cmp.querySelector('input'),d=$('dialog'),f=$('form')
range.oninput=()=>cmp.style.setProperty('--split',range.value+'%')
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>menu(false))
function calc(){const n=Number(f.elements.pack.value)*Number(f.elements.size.value);$('output').textContent='Примерно от '+Math.round(n).toLocaleString('ru-RU')+' ₽'}
document.querySelectorAll('.book').forEach(b=>b.onclick=()=>{
 f.hidden=false;$('#result').hidden=true
 if(b.dataset.pack)f.elements.pack.selectedIndex=[...f.elements.pack.options].findIndex(o=>o.text===b.dataset.pack)
 calc();d.showModal()
})
f.onchange=calc
f.onsubmit=e=>{e.preventDefault();f.hidden=true;$('#result').hidden=false;$('#result').textContent='Демо-расчёт готов. '+$('output').textContent+'. Для реальной записи нужно подтвердить состояние автомобиля.'}
$('#close').onclick=()=>d.close()
