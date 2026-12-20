(()=>{
const wrap=$('#build'),hero=$('.hero'),rail=$('.rail'),canvas=$('.photos canvas'),ctx=canvas.getContext('2d')
const labels=['Фундамент','Каркас','Второй этаж','Кровля','Фасады','Готовый дом']
const images=['stage0','stage3','stage4','c02'].map(name=>{
 const img=new Image();img.src='assets/'+name+'.webp';return img
})
const [base,steel,glass,home]=images
const clamp=x=>Math.min(1,Math.max(0,x))
let ready=false,progress=0,trigger,last=-1
ctx.setTransform(canvas.width/700,0,0,canvas.height/394,0,0)
function face(material,points,alpha=1){
 ctx.save();ctx.globalAlpha=alpha
 ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.closePath()
 if(typeof material==='string'){ctx.fillStyle=material;ctx.fill()}
 else{ctx.clip();ctx.drawImage(material,0,0,700,394)}
 ctx.restore()
}
// Each column grows from its own footing. Its top follows the slab in perspective.
function post(x,b,y,w,q){
 if(!q)return
 const top=b-(b-y)*q
 face(steel,[[x,top],[x+w,top],[x+w,b],[x,b]])
 face('#676970',[[x,top],[x+w,top],[x+w+2,top-1.6],[x+2,top-1.6]])
}
function draw(p){
 progress=p
 const t=p*5,n=Math.round(t)
 if(last!==n){
 last=n;rail.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===n)))
 canvas.setAttribute('aria-label','Дом «Сосны» · '+labels[n])
 $('.intro a').innerHTML=(n===5?'К проектам':'Далее ↓').replace('Далее ↓',n===0?'Как строим':'Следующий этап')+arrow
 }
 rail.style.setProperty('--pct',p*100+'%')
 if(!ready)return
 const phase=(start,duration)=>clamp((t-start)/duration)
 ctx.drawImage(base,0,0,700,394)
 if(p===0)return
 const core=phase(.06,.68),top=304-80*core
 if(core){
 face(steel,[[433,top],[525,top],[525,304],[433,304]])
 face('#79736a',[[433,top],[481,top-5],[525,top],[480,top+4]])
 }
 ;[[254,304,230,6],[281,304,233,6],[337,302,240,4],[359,310,216,10],[413,311,204,11],[542,304,229,7],[604,316,172,14],[681,309,207,9]].forEach(([x,b,y,w],i)=>post(x,b,y,w,phase(.018*i,.63)))
 const slab=phase(.72,.28)
 if(slab){
 const x=254+446*slab,y=229-72*slab
 face(steel,[[254,229],[x,y],[x,238+10*slab],[254,238]])
 face(steel,[[254,237],[x,237],[x,304+12*slab],[254,304]],slab)
 }
 ;[[256,229,191,4],[281,225,182,6],[337,215,190,5],[359,212,137,10],[413,203,121,11],[479,195,152,7],[604,174,61,13],[681,161,116,10]].forEach(([x,b,y,w],i)=>post(x,b,y,w,phase(1+.024*i,.81)))
 const roof=phase(2,.97)
 if(roof){
 const x=700-544*roof
 ctx.save();ctx.beginPath();ctx.rect(x,0,700-x,245);ctx.clip()
 face(steel,[[156,158],[545,0],[700,0],[700,154],[335,200],[156,178]])
 ctx.restore()
 }
 if(t>=3){
 // Glazed bays and timber screens follow the two separate floor lines.
 for(let f=0;f<2;f++){
 const edges=[254,295,339,357,413,487,521,598,652,701]
 edges.slice(0,-1).forEach((x,i)=>{
 const r=edges[i+1],q=phase(3+f*.39+i*.04,.29)
 if(!q)return
 const edge=k=>{
 const bottom=f?230-(k-254)*.16:305+(k-254)*.019
 const upper=f?195-(k-254)*.38:230-(k-254)*.16
 return [bottom,bottom+(upper-bottom)*q]
 }
 const [a,b]=edge(x),[c,d]=edge(r)
 face(glass,[[x,a],[x,b],[r,d],[r,c]])
 })
 }
 const finish=phase(3.84,.16)
 if(finish)face(glass,[[0,0],[700,0],[700,394],[0,394]],finish)
 if(t>4){ctx.globalAlpha=phase(4,.98);ctx.drawImage(home,0,0,700,394);ctx.globalAlpha=1}
 }
}
function go(i){
 if(!motion.matches){draw(i/5);return}
 window.scrollTo({top:wrap.offsetTop+Math.max(0,hero.offsetHeight-innerHeight)+(wrap.offsetHeight-hero.offsetHeight)*i/5,behavior:'smooth'})
}
labels.forEach((s,i)=>{
 const b=document.createElement('button')
 b.innerHTML=`<b>0${i+1}</b><span>${s}</span>`;b.setAttribute('aria-label',s)
 b.onclick=()=>go(i);rail.append(b)
})
function setup(){
 trigger?.kill();trigger=null
 const active=index===0
 rail.hidden=!active;canvas.hidden=!active
 wrap.classList.toggle('active',active)
 if(active){
 last=-1;draw(0)
 if(motion.matches){
 const state={p:0}
 const timeline=gsap.timeline({paused:true}).to(state,{p:1,duration:1,ease:'none',onUpdate:()=>draw(state.p)})
 trigger=ScrollTrigger.create({trigger:wrap,animation:timeline,scrub:.22,start:()=>wrap.offsetTop+Math.max(0,hero.offsetHeight-innerHeight),end:()=>'+='+(wrap.offsetHeight-hero.offsetHeight),invalidateOnRefresh:true})
 }
 }
 ScrollTrigger.refresh()
}
new ResizeObserver(()=>{hero.style.setProperty('--offset',Math.min(0,innerHeight-hero.offsetHeight)+'px');ScrollTrigger.refresh()}).observe(hero)
window.selectBuild=()=>{
 const y=window.scrollY
 setup()
 if(index&&y>0)window.scrollTo({top:0,behavior:'instant'})
}
$('.intro a').addEventListener('click',e=>{
 if(index)return
 e.preventDefault()
 if(last===5)$('#projects').scrollIntoView()
 else go(last+1)
})
$('nav a[href="#build"]').onclick=e=>{e.preventDefault();if(index)change(-index);go(1)}
motion.addEventListener('change',setup)
setup()
Promise.all(images.map(img=>img.decode())).then(()=>{ready=true;draw(progress)})
})()
