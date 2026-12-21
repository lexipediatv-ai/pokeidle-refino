const bands=[
 [800,'Fraca',5],[900,'Fraca',5],[1000,'Comum',34.03846],[1100,'Incomum',20],[1200,'Incomum',10],
 [1300,'Rara',10],[1400,'Rara',10],[1500,'Épica',5],[1700,'Lendária',.67308],[1800,'Lendária',.28846]
]
const colors={Fraca:'#ff9791',Comum:'#dcd9ee',Incomum:'#82e8aa',Rara:'#73c8ff','Épica':'#d3a0ff','Lendária':'#ffcf71'}
const dec=q=>(q/1000).toFixed(3).replace('.',',')
const pct=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:5})+'%'
function qualityName(q){return q>1600&&q<1700?'Fora do sorteio':bands.findLast(b=>q>=b[0])[1]}
function grade(){
 const q=Number(el('demoQ').value),name=qualityName(q)
 el('qtitle').textContent=name
 el('qtitle').style.color=colors[name]||'#eee'
 el('demoNumber').textContent=dec(q)
 el('qtext').textContent=q===1600?'Valor do inicial pela regra atual.':q>1600&&q<1700?'Exemplo teórico. Esse valor fica fora do sorteio.':q===1000?'Ponto neutro. Não há ganho nem redução.':q<1000?'A qualidade reduz os atributos. O HP e o SPD perdem mais.':'O ganho é gradual. Mudar de categoria não dá um bônus extra.'
 bandButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',q>=bands[i][0]&&q<Math.min(bands[i][0]+100,1801)))
 el('effect').innerHTML=[['HP e SPD',.95],['ATK, DEF, SP. ATK e SP. DEF',.8]].map(([label,e])=>{
  const val=100*(q/1000)**e
  return '<div class="line"><b>'+label+'</b><strong>'+Math.round(val)+'</strong></div><div class="meter"><i style="width:'+val/2+'%"></i></div><p>'+(val>100?'+':'')+pct(Math.round((val-100)*10)/10)+' antes de arredondar</p>'
 }).join('')
}
const bandButtons=buttons('bands',bands,([q,name,chance])=>'<span>'+dec(q)+(q<1800?' – '+dec(q+99):' exato')+'</span><b style="color:'+colors[name]+'">'+name+'</b><span>'+pct(chance)+'</span>',i=>{
 el('demoQ').value=bands[i][0]+(i===9?0:50);grade()
 if(matchMedia('(max-width:760px)').matches)el('qtitle').closest('.experiment').scrollIntoView()
})
bandButtons.forEach(b=>b.className='band')
el('demoQ').oninput=grade
grade()
function openLab(){render();location.hash='lab';el('lab').scrollIntoView()}
el('tryQ').onclick=()=>{el('quality').value=el('demoQ').value;openLab()}
el('starter').onclick=()=>{reset();ivs.fill(27);el('quality').value=1600;openLab()}
function powerLesson(){
 const shiny=el('powerShiny').checked
 el('ptable').innerHTML=powers.map((m,i)=>'<div class="prow"><b>P'+(i+1)+'</b><span>'+pct([74.495,20,5,.5,.005][i])+'</span><span>+'+pct(Math.round((m-1)*100))+'</span><div><i style="width:'+m*(shiny?50:100/6)+'%"></i></div><strong>'+Math.round(m*(shiny?300:100))+'</strong></div>').join('')
 el('ptext').textContent=shiny?'P4 shiny dá 100 × 1,25 × 3 = 375. Em P5 shiny, 100 × 2 × 3 = 600.':'P2 acrescenta 5 pontos a cada 100. P5 dobra o resultado, de 100 para 200.'
}
el('powerShiny').onchange=powerLesson
powerLesson()
const sides=['A','B']
el('duelControls').innerHTML=sides.map((s,i)=>`<div><b>Blastoise ${s}</b>
<label>Potência <select id="p${s}">${powers.map((m,j)=>'<option value="'+m+'" '+(j===(i?3:0)?'selected':'')+'>P'+(j+1)+'</option>').join('')}</select></label>
<label for="q${s}">Qualidade <output id="v${s}"></output></label>
<input type="range" id="q${s}" min="800" max="1800" step="1" value="${i?1000:1500}"></div>`).join('')
function duel(){
 const [a,b]=sides.map(s=>{
  const q=+el('q'+s).value
  el('v'+s).textContent=dec(q)+' · '+qualityName(q)
  return attrs.map((attr,i)=>Math.round((attr[2]+2*initial[i])*(q/1000)**([0,5].includes(i) ? .95 : .8)*Number(el('p'+s).value)))
 })
 const wins=a.filter((v,i)=>v>b[i]).length,loss=b.filter((v,i)=>v>a[i]).length
 el('duelResults').innerHTML=attrs.map(([label],i)=>{
  const top=Math.max(a[i],b[i])
  return `<div><strong>${a[i]}</strong><span><i style="width:${a[i]/top*100}%"></i></span><b>${label}</b><span><i style="width:${b[i]/top*100}%"></i></span><strong>${b[i]}</strong></div>`
 }).join('')
 el('verdict').textContent=(wins===6||loss===6?'Blastoise '+(wins===6?'A':'B')+' vence nos seis atributos.':!wins&&!loss?'As fichas empatam nos seis atributos.':'Vantagens de A em '+wins+' atributos, de B em '+loss+'. Empates em '+(6-wins-loss)+'.')+' '+(a[3]===b[3]?'Os dois têm o mesmo SP. ATK.':'Para golpes especiais, '+(a[3]>b[3]?'A':'B')+' tem '+Math.abs(a[3]-b[3])+' pontos a mais de SP. ATK.')
}
el('reverse').onclick=()=>{el('pA').value=1;el('pB').value=1.25;el('qA').value=1300;el('qB').value=1000;duel()}
el('duelControls').oninput=duel
duel()
function showCategory(){
 const n=qualityName(+el('quality').value)
 el('category').textContent='· '+n
 el('category').style.color=colors[n]||'#ddd'
}
showCategory()
el('quality').addEventListener('input',showCategory)
el('lab').addEventListener('reset',showCategory)
for(const id of ['starter','tryQ'])el(id).addEventListener('click',showCategory)
