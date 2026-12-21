const el=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('pt-BR')
const attrs=[
 ['HP','Pontos de vida',79,'Quanto maior o HP, mais dano você pode receber.'],
 ['ATK','Ataque físico',83,'Aumenta o dano dos golpes físicos contra a DEF do alvo.'],
 ['DEF','Defesa física',100,'Reduz o dano recebido de golpes físicos.'],
 ['SP. ATK','Ataque especial',85,'Aumenta o dano dos golpes especiais contra a SP. DEF do alvo.'],
 ['SP. DEF','Defesa especial',105,'Reduz o dano recebido de golpes especiais.'],
 ['SPD','Velocidade',78,'A recarga dos golpes depende da velocidade base e do IV. O valor da barra não acelera a corrida.']
]
const powers=[1,1.05,1.1,1.25,2]
const initial=[4,27,16,28,12,28]
let ivs,refs,index,power
function buttons(id,items,html,click){
 return items.map((v,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.innerHTML=html(v,i)
  button.onclick=()=>{click(i);render()}
  el(id).append(button)
  return button
 })
}
const choices=buttons('power',powers,(_,i)=>'P'+(i+1),i=>power=i)
const rows=buttons('rows',attrs,a=>'<b>'+a[0]+'</b><span class="track"><i></i></span><strong></strong><small></small>',i=>index=i)
function reset(){
 ivs=initial.slice();refs=attrs.map(()=>0);index=3;power=1
 el('quality').value=1300;el('level').value=100;el('shiny').checked=false
 render()
}
function render(){
 const q=+el('quality').value/1000,l=+el('level').value,m=powers[power],sh=el('shiny').checked?3:1
 const exp=i=>(i===0||i===5) ? 0.95 : 0.8
 const original=attrs.map((a,i)=>Math.round((a[2]+2*initial[i])*1.3**exp(i)*1.05))
 const stats=attrs.map((a,i)=>Math.round((a[2]+refs[i]+2*ivs[i])*(l/100)*q**exp(i)*m*sh))
 const art='assets/blastoise'+(sh===3?'-shiny':'')+'.png'
 if(el('art').getAttribute('src')!==art)el('art').src=art
 el('art').alt=sh===3?'Blastoise shiny':'Blastoise'
 el('bonus').textContent='+'+Math.round((m-1)*100)+'% em todos'
 el('q').textContent=q.toFixed(3).replace('.',',')
 el('lv').textContent=fmt(l)
 el('total').textContent='IVs '+ivs.reduce((a,b)=>a+b)+'/192'
 choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===power))
 rows.forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===index)
  b.querySelector('i').style.width=100*stats[i]/Math.max(1,...stats)+'%'
  b.querySelector('strong').textContent=fmt(stats[i])
  b.querySelector('small').textContent='IV '+ivs[i]
 })
 const [abbr,title,base,desc]=attrs[index]
 el('name').textContent=title
 el('value').textContent=abbr+' '+fmt(stats[index])
 const diff=stats[index]-original[index]
 el('change').textContent=diff===0?'Igual ao exemplo inicial':(diff>0?'+':'−')+fmt(Math.abs(diff))+' em relação ao exemplo inicial ('+fmt(original[index])+')'
 el('gap').hidden=!(q>1.6&&q<1.7)
 el('meaning').textContent=desc+(index===0?' HP de combate de '+fmt(Math.max(24,stats[0]*12))+'.':index===5?' Com este IV, o intervalo entre ataques diminui '+(ivs[5]/100).toFixed(2).replace('.',',')+' s.':'')
 el('iv').value=ivs[index];el('ivn').textContent=ivs[index]+'/32'
 el('ref').disabled=index===5;el('ref').value=refs[index];el('rn').textContent=index===5?'Fixo':'+'+refs[index]
 el('calc').textContent=abbr+' = ('+base+' + '+refs[index]+' + 2 × '+ivs[index]+') × ('+l+' ÷ 100) × '+el('q').textContent+'^'+fmt(exp(index))+' × '+fmt(m)+' × '+sh+' ≈ '+fmt(stats[index])
}
el('lab').onreset=e=>{e.preventDefault();reset()}
el('lab').oninput=e=>{
 if(e.target.id==='iv')ivs[index]=+e.target.value
 if(e.target.id==='ref'&&index!==5)refs[index]=+e.target.value
 render()
}
reset()
function openFormula(){if(location.hash==='#formula')el('formula').open=true} addEventListener('hashchange',openFormula);openFormula()
