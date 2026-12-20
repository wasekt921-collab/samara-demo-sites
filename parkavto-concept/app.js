const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (window.gsap && !reduced.matches) {
  gsap.from('.hero-copy > *', {opacity:0, y:14, duration:.55, stagger:.07, ease:'power2.out', clearProps:'all'});
}
const menu = $('.menu-toggle'), nav = $('#navlinks');
function closeMenu() {
  menu.setAttribute('aria-expanded','false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
});
nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
});
matchMedia('(min-width: 721px)').addEventListener('change', e => { if(e.matches) closeMenu(); });
const nodes = [
  ['Двигатель','Проверяем причины нестабильной работы, потери мощности и посторонних шумов.'],
  ['Подвеска','Осматриваем рычаги, стойки и втулки. Проверяем люфты и причины стуков.'],
  ['Тормоза','Проверяем колодки, диски и состояние тормозной системы.'],
  ['Электрика','Проверяем питание, аккумулятор и электронные ошибки автомобиля.'],
  ['КПП','Уточняем симптомы при переключении и проверяем состояние трансмиссии.']
];
let selectedNode = 0;
$$('[data-node]').forEach(button => button.addEventListener('click', () => {
  selectedNode = Number(button.dataset.node);
  $$('[data-node]').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
  $('#diag-title').textContent = nodes[selectedNode][0];
  $('#diag-description').textContent = nodes[selectedNode][1];
  if (window.gsap && !reduced.matches) gsap.fromTo('.diag-text',{opacity:.45,y:4},{opacity:1,y:0,duration:.25,overwrite:true});
}));
$('#diag-book').addEventListener('click', () => { $('[name="service"]').value = nodes[selectedNode][0]; });
const prices = [
  ['Подвеска','Диагностика подвески',1000],['Подвеска','Замена стойки стабилизатора',1500],
  ['Подвеска','Замена амортизатора',2500],['Двигатель','Диагностика двигателя',1500],
  ['Двигатель','Замена навесного оборудования',2000],['Тормоза','Замена передних колодок',1800],
  ['Тормоза','Замена тормозных дисков',2800],['ТО','Замена масла и фильтра',1500],
  ['ТО','Комплексное техническое обслуживание',3500],['Электрика','Компьютерная диагностика',1500],
  ['Электрика','Проверка аккумулятора',700],['КПП','Диагностика коробки передач',1800]
];
let category='Все', vehicle=0;
const rub = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
function renderPrices() {
  const query = $('#search').value.trim().toLocaleLowerCase('ru');
  const rows = prices.filter(([cat,name]) => (category==='Все'||cat===category) && (cat+' '+name).toLocaleLowerCase('ru').includes(query));
  const list = $('#price-list');
  list.replaceChildren();
  if (!rows.length) {
    const empty=document.createElement('p'); empty.className='empty'; empty.textContent='Услуга не найдена. Измените запрос или выберите «Все».'; list.append(empty); return;
  }
  rows.forEach(([cat,name,price]) => {
    const row=document.createElement('div'); row.className='price-row';
    const label=document.createElement('div'); label.textContent=name;
    const sub=document.createElement('small'); sub.textContent=cat; label.append(sub);
    const cost=document.createElement('strong'); cost.textContent='от '+rub(price + (vehicle ? Math.round(price*.25/100)*100 : 0));
    row.append(label,cost); list.append(row);
  });
}
function selectButton(button, selector) {
  $$(selector).forEach(b => b.setAttribute('aria-pressed',String(b===button)));
}
$$('[data-category]').forEach(b => b.addEventListener('click',() => {
  category=b.dataset.category; selectButton(b,'[data-category]'); renderPrices();
}));
$$('[data-vehicle]').forEach(b => b.addEventListener('click',() => {
  vehicle=Number(b.dataset.vehicle); selectButton(b,'[data-vehicle]'); renderPrices();
}));
$('#search').addEventListener('input',renderPrices);
renderPrices();
['#booking-form','#parts-form'].forEach(id => {
  const form=$(id);
  form.addEventListener('submit',e => {
    e.preventDefault();
    const result=form.querySelector('.form-result');
    result.textContent='Данные проверены. Это демо, запрос никуда не отправлен.';
    result.hidden=false;
  });
  form.addEventListener('input',() => { form.querySelector('.form-result').hidden=true; });
});
const photos=[['workshop.webp','Осмотр узла'],['parts.webp','Детали'],['car.webp','Автомобиль в мастерской']];
const dialog=$('#photo-dialog');
let photoIndex=0;
function showPhoto(index) {
  photoIndex=(index+photos.length)%photos.length;
  const [src,label]=photos[photoIndex];
  $('#large-photo').src=src; $('#large-photo').alt=label;
  $('#photo-label').textContent=label+' · '+(photoIndex+1)+' / '+photos.length;
}
$$('[data-photo]').forEach(b=>b.addEventListener('click',()=>{showPhoto(Number(b.dataset.photo));dialog.showModal();}));
$('.close-photo').addEventListener('click',()=>dialog.close());
$('#prev-photo').addEventListener('click',()=>showPhoto(photoIndex-1));
$('#next-photo').addEventListener('click',()=>showPhoto(photoIndex+1));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showPhoto(photoIndex-1);if(e.key==='ArrowRight')showPhoto(photoIndex+1);});
