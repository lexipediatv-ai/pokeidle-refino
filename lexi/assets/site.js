const slides=[
['ranking','Ranking de XP','Escolha a hunt de XP','Ative Auto Hunt · XP. A cada 30 segundos, a extensão compara as hunts liberadas. Ela procura o maior XP/h entre as que rendem pelo menos 100 abates por hora e tiram menos de 20% do HP por golpe.'],
['outland','Hunts de Outland','Compare as regiões','Escolha uma região para filtrar a tabela. A cor dourada destaca os bônus de Prey. O filtro muda apenas a visualização. A escolha automática continua comparando as regiões disponíveis.'],
['config','Configuração de itens','Defina a reserva de coins','Abra Configurar. Em “Abaixo de”, indique quando comprar. Em “Repor até”, escolha a quantidade final. Por exemplo, com 80 bolas e limites de 100 e 1.000, a extensão tenta comprar 920, respeitando a reserva. Salve e ligue Compra e uso.']
]
const q=s=>document.querySelector(s)
let at=0
function select(i){
 at=(i+slides.length)%slides.length
 const img=q('.gallery img')
 img.src='assets/'+slides[at][0]+'.png';img.alt=slides[at][1]
 q('#legend').textContent=img.alt
 Array.from(q('#dots').children).forEach((b,j)=>{b.classList.toggle('active',j===at);b.setAttribute('aria-pressed',j===at)})
}
function guide(i){
 const img=q('#illustration')
 img.src='assets/'+slides[i][0]+'.png';img.alt=slides[i][1]
 Array.from(q('#topics').children).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-expanded',i===j);b.lastChild.hidden=i!==j})
}
slides.forEach(([,title,label,desc],i)=>{
 const dot=document.createElement('button');dot.setAttribute('aria-label',title);dot.onclick=()=>select(i);q('#dots').append(dot)
 const tab=document.createElement('button'),txt=document.createElement('p')
 tab.textContent=label;txt.textContent=desc;tab.append(txt);tab.onclick=()=>guide(i);q('#topics').append(tab)
})
select(0);guide(0)
q('.switch > button:first-child').onclick=()=>select(at-1)
q('.switch > button:last-child').onclick=()=>select(at+1)
const modal=q('dialog')
document.querySelectorAll('.shot').forEach(b=>b.onclick=()=>{
 const img=q('dialog img');img.src=b.firstChild.src;img.alt=b.firstChild.alt;modal.showModal();modal.scrollLeft=0
})
modal.onclick=e=>{if(e.target.tagName!=='IMG')modal.close()}
document.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{
 const val=b.firstChild.textContent
 try{await navigator.clipboard.writeText(val);b.lastChild.textContent='Copiado!';setTimeout(()=>b.lastChild.textContent='Copiar',1800)}
 catch{const r=document.createRange();r.selectNodeContents(b.firstChild);getSelection().removeAllRanges();getSelection().addRange(r)}
})
function sky(){
 const canvas=q('#sky'),w=canvas.width=Math.round(canvas.clientWidth/3),h=canvas.height=Math.round(canvas.clientHeight/3)
 const c=canvas.getContext('2d');let seed=41
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 function box(x,y,a,b,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 const gradient=c.createLinearGradient(0,0,0,h)
 ;['#211e54','#504483','#9c5b9f','#f58a90','#ffd07e','#af627f','#463875','#1c1a3f'].forEach((v,i)=>gradient.addColorStop(i/7,v))
 box(0,0,w,h,gradient)
 for(let i=0;i<w*.7;i++){const x=rnd()*w,y=rnd()*.44*h;box(x,y,1,1,'#ffe3baac');if(i%19===0){box(x-1,y,3,1,'#ffeaba');box(x,y-1,1,3,'#ffeaba')}}
 const x0=w*.475,y0=h*.485,r=Math.round(Math.min(h*.11,w*.062))
 for(let y=-r;y<=r;y++){const a=Math.sqrt(r*r-y*y);box(x0-a,y0+y,a*2,1,'#ffe598')}
 for(let i=0;i<30;i++){const x=rnd()*w,y=h*(.22+rnd()*.35);box(x,y,rnd()*44+9,1,'#ffb79985');box(x+3,y-2,14,2,'#ffad9966')}
 const water=h*.72
 for(let layer=0;layer<3;layer++){
 let noise=0
 for(let x=0;x<w;x++){
 noise=noise*.93+rnd()*2-1
 const y=h*(.57+layer*.055+.032*Math.sin(x*.08+layer*3)+.022*Math.cos(x*.16+layer*7)-.13*Math.abs(x/w-.48))+noise
 box(x,y,1,water-y+1,['#a45885','#633e78','#352c60'][layer])
 if(layer===2&&rnd()<.34)box(x,y-2-rnd()*5,1,10,'#352c60')
 }}
 for(let i=0;i<340;i++)box(rnd()*w,water+rnd()*h*.27,rnd()*12+1,1,'#ef8c974d')
 function tree(x,y,n,color){box(x-1,y-n,2,n,color);for(let j=1;j<n*.88;j++){const v=Math.floor((j/n*.14+.04)*n*(.6+(j%7)/11));box(x-v,y-n+j,2*v+1,1,color)}}
 for(let layer=0;layer<2;layer++){
 const color=layer?'#13132e':'#25214b'
 for(let x=0;x<w;x++){
 const d=Math.abs(x/w-.46),y=h*(.95+layer*.08-d*.49+.02*Math.sin(x/13))
 box(x,y,1,h,color)
 if(rnd()<.11)tree(x,y+4,Math.round((.1+.85*d)*(.25+rnd()*.61)*h),color)
 }}
}
sky();window.addEventListener('resize',sky)

const tutorial=q('.lesson video'),chapters=[...document.querySelectorAll('#chapters button')]
let localVideo
if(location.protocol==='https:'){
 localVideo=fetch(tutorial.src).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
  if(!tutorial.paused||tutorial.currentTime>0)return
  return new Promise(resolve=>{
   tutorial.addEventListener('loadedmetadata',resolve,{once:true})
   tutorial.addEventListener('error',resolve,{once:true})
   tutorial.src=URL.createObjectURL(blob)
  })
 }).catch(()=>{})
}
for(const btn of chapters)btn.onclick=async()=>{
 await localVideo
 tutorial.currentTime=Number(btn.dataset.time)
 tutorial.play().catch(()=>{})
 const rect=tutorial.getBoundingClientRect()
 if(rect.top<80||rect.bottom>innerHeight)tutorial.scrollIntoView({block:'center'})
}
tutorial.ontimeupdate=()=>{
 const active=chapters.filter(b=>Number(b.dataset.time)<=tutorial.currentTime).pop()
 for(const b of chapters)b.setAttribute('aria-current',String(b===active))
}
