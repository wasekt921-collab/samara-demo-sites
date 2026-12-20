const stages=['Автомобиль в сборе','Кузов и шасси','Тормозная система','Подвеска','Двигатель','Обратная сборка']
const stops=[0,2,3.8,5.5,7.2,10]
let current=0,scroller
const model=$('#model')
const ns='http://www.w3.org/2000/svg'
function group(id,parent=model){
 const g=document.createElementNS(ns,'g')
 g.id=id;parent.append(g);return g
}
const assembly=group('assembly')
for(const id of ['frame','shell','left','right'])assembly.append($('#'+id))
const guides=group('guides')
guides.innerHTML=`<path d="M106 113V307M448 113V307M278 129V195" stroke="#d8ff3b" stroke-dasharray="3 5" stroke-width=".8"/>
<g fill="none" stroke="#d8ff3b" stroke-width=".8"><circle cx="106" cy="223" r="32"/><circle cx="448" cy="223" r="32"/></g>`
const dial=group('dial')
dial.innerHTML=`<circle cx="277" cy="185" r="151" fill="#121619" fill-opacity=".72" stroke="#ffffff30"/>
<circle cx="277" cy="185" r="143" fill="none" stroke="#e0e9ed66" stroke-width="4" stroke-dasharray="1 9"/>
<path d="M126 185a151 151 0 0 1 98-141M330 326a151 151 0 0 0 98-141" stroke="#d8ff3b" stroke-width="2" fill="none"/>`
const brakes=group('brakes'),strut=group('strut'),engine=group('engine')
function part(parent,id,box,x,y,w,h){
 const g=group(id,parent)
 g.innerHTML=`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}" overflow="hidden"><image href="parts.webp" width="768" height="512"/></svg>`
}
part(brakes,'rotor','77 0 235 237',143,73,222,224)
part(brakes,'caliper','490 0 145 241',320,105,95,158)
part(strut,'spring','134 237 119 275',219,51,116,268)
part(engine,'motor','357 242 380 270',133,82,288,205)
function notes(id,items){
 const g=group(id)
 g.innerHTML=items.map(([label,x,y,a,b])=>{
 const l=x<277
 return `<path d="M${x} ${y}H${l?122:435}L${a} ${b}" fill="none" stroke="#d8ff3b" stroke-width="1"/><circle cx="${a}" cy="${b}" r="3" fill="#d8ff3b"/><text x="${x}" y="${y-8}" font-size="16" font-family="Arial" fill="white" text-anchor="${l?'start':'end'}">${label}</text>`
 }).join('')
}
notes('brakeText',[['Диск',6,100,182,155],['Суппорт',548,276,370,219]])
notes('strutText',[['Пружина',6,111,250,134],['Амортизатор',548,282,279,246]])
notes('engineText',[['Коллектор',6,95,211,167],['Привод',548,277,385,219]])
gsap.set('#guides,#dial,#brakes,#strut,#engine,#brakeText,#strutText,#engineText',{opacity:0})
const tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
const wheel=(id,x,xShift,angle,t)=>{
 tl.to(id,{svgOrigin:x+' 237',rotation:angle,x:xShift,y:68,duration:1.55},t)
   .to(id,{rotation:0,x:0,y:0,duration:1.49},8.3+t*.55)
}
wheel('#left',106,-14,-65,.12)
wheel('#right',448,14,65,.32)
tl.to('#frame',{opacity:1,duration:.65},.08)
 .to('#shell',{y:-129,duration:1.86},.04)
 .to('#frame',{y:-14,duration:1.55},.32)
 .to('.ground',{yPercent:166,opacity:.43,duration:1.7},.1)
 .to('#guides',{opacity:.85,duration:.6},1.26)
 .to('#guides',{opacity:0,duration:.52},2.12)
 .to('#assembly',{svgOrigin:'277 185',scale:1.045,opacity:.085,duration:.95},2.14)
 .to('#dial',{opacity:1,duration:.76},2.37)
 .to('#dial',{svgOrigin:'277 185',rotation:155,duration:5.54,ease:'none'},2.37)
 .to('#rotor',{svgOrigin:'254 185',rotation:135,duration:1.96},2.45)
 .fromTo('#caliper',{x:78,opacity:0},{x:0,opacity:1,duration:.72},2.91)
 .to('#caliper',{x:62,opacity:0,duration:.52},4)
 .fromTo('#spring',{svgOrigin:'277 185',rotation:-24},{rotation:10,duration:1.2},4.41)
 .to('#spring',{scaleY:.85,duration:.33,repeat:1,yoyo:true},5.3)
function inspect(id,label,x,y,origin,start){
 tl.fromTo(id,{svgOrigin:origin,scale:.16,x,y,opacity:0},{scale:1,x:0,y:0,opacity:1,duration:1.06},start)
 .to(label,{opacity:1,duration:.42},start+.85)
 .to(label,{opacity:0,duration:.32},start+1.57)
 .to(id,{opacity:0,scale:.19,x,y,duration:.86},start+1.55)
}
inspect('#brakes','#brakeText',-171,28,'277 185',2.4)
inspect('#strut','#strutText',171,15,'277 185',4.13)
inspect('#engine','#engineText',-118,-8,'277 185',5.86)
tl.to('#dial',{opacity:0,duration:.64},7.56)
 .to('#assembly',{scale:1,opacity:1,duration:.92},7.54)
 .to('#shell',{y:0,duration:1.73},8.27)
 .to('#frame',{y:0,duration:1.5},8.32)
 .to('#frame',{opacity:0,duration:.48},9.52)
 .to('.ground',{yPercent:0,opacity:1,duration:1.65},8.35)
function render(t){
 tl.time(t)
 const next=stops.reduce((a,b,i)=>Math.abs(t-b)<Math.abs(t-stops[a])?i:a,0)
 if(current!==next){
 current=next
 $('#num').textContent='0'+(current+1)
 $('#stage').textContent=stages[current]
 }
 $('.rail').style.setProperty('--progress',10+t*9+'%')
}
let target=null
function jump(dir){
 const i=((target??current)+dir+6)%6
 if(!scroller){render(stops[i]);return}
 target=i
 scrollTo({top:scroller.end*stops[i]/10,behavior:'smooth'})
}
for(const type of ['wheel','touchstart','scrollend','keydown'])window.addEventListener(type,()=>{target=null},{passive:true})
$('#prev').onclick=()=>jump(-1)
$('#next').onclick=()=>jump(1)
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
 $('#home').classList.add('motion')
 const data={t:0}
 scroller=ScrollTrigger.create({trigger:'#home',start:'top top',end:()=>'+='+($('#home').offsetHeight-$('.hero').offsetHeight),scrub:.56,animation:gsap.to(data,{t:10,ease:'none',onUpdate:()=>render(data.t)})})
 gsap.from('.intro > *',{opacity:0,y:15,stagger:.09,duration:.65})
 gsap.from('.machine',{opacity:0,x:35,duration:1,ease:'power3.out'})
 document.querySelectorAll('.row,section h2').forEach(el=>gsap.from(el,{opacity:0,y:22,duration:.55,scrollTrigger:{trigger:el,start:'top 98%',once:true}}))
 return ()=>{scroller=null;$('#home').classList.remove('motion');render(0)}
})

