(()=>{
 const lessons=[
 ['Potência','O que significa P5?', 'A potência dá um bônus aos seis atributos. P1 é o ponto de partida. P2 dá 5% a mais, P3 dá 10%, P4 dá 25% e P5 dá 100%.','P5 dobra cada atributo de um P1 com a mesma ficha.','P1','P5',{p:2},'O ataque especial passa de 117 para 234. O HP também dobra. Esse bônus vale desde o nascimento.'],
 ['Qualidade','Q 1,500 dá 50% a mais?', 'A qualidade afeta todos os atributos. Q 1,000 mantém o valor original. Abaixo disso, os valores caem. Acima, eles sobem.','HP e velocidade ganham mais com a qualidade do que ataque e defesa.','Q 1,000','Q 1,500',{q:1.5},'Com Q 1,500, o HP cresce cerca de 47% e o ataque especial, 38%. A cor da faixa indica a categoria. O bônus depende do número exato.'],
 ['IVs','Qual dos dois bate mais forte?', 'Cada atributo tem um IV de 1 a 32. Nos dois exemplos, os outros quatro IVs valem 16. Só trocamos os IVs dos dois ataques.','Os dois têm 104 IVs somados. Para golpes especiais, escolha B. Para golpes físicos, escolha A.','ATK 32 · ESP 8','ATK 8 · ESP 32',{a:8,e:32},'ESP indica o IV de ataque especial (SP.ATK). Cada ponto de IV soma 2 à base antes dos multiplicadores. A troca de 24 pontos muda o ataque especial em 48.',{a:32,e:8}],
 ['Refino','O que muda com +1?', 'O refino aumenta a base do atributo escolhido. Aqui aplicamos um ponto ao ataque especial. A potência, a qualidade e os IVs continuam iguais.','Um ponto de refino só afeta o atributo que recebeu a pedra.','Sem refino','+1 SP.ATK',{r:1},'No nível 100 com P1 e Q 1,000, o ataque especial sobe de 117 para 118. Com P5, a mesma pedra acrescentaria 2 pontos.'],
 ['Shiny','O que a estrela muda?', 'Um shiny recebe um multiplicador de três em todos os atributos. Ele pode ter qualquer potência e qualidade.','Mantendo o restante igual, um shiny tem o triplo dos atributos.','Normal','★ Shiny',{s:3},'O HP passa de 111 para 333. O IV de HP continua em 16. O multiplicador aumenta o resultado final.'],
 ['Comparação','P4 sempre ganha de P1?', 'Imagine dois Blastoise de mesmo nível com IVs iguais. A tem potência maior, mas qualidade menor. B tem potência menor, mas qualidade maior.','Neste caso, B vence nos seis atributos. Olhar só o P faria você escolher A.','P4 · Q 1,000','P1 · Q 1,500',{q:1.5},'Compare primeiro a mesma espécie no mesmo nível. Depois confira o atributo do golpe que você usa. Experimente outras combinações no comparador.',{p:1.25}]
 ]
 const get=id=>document.getElementById(id)
 const stats=({p=1,q=1,a=16,e=16,r=0,s=1})=>attrs.map(([label,,base],i)=>Math.round((base+(i===3?r:0)+2*(i===1?a:i===3?e:16))*q**(i===0||i===5 ? .95:.8)*p*s))
 let step=0
 const tabs=lessons.map(([title],i)=>{
  const b=document.createElement('button');b.textContent=(i+1)+' · '+title;b.onclick=()=>show(i);get('aula').querySelector('.choices').append(b);return b
 })
 function navigate(i){show(i);if(matchMedia('(max-width:820px)').matches)get('aula').querySelector('.lessonbox').scrollIntoView({block:'start'})}
 function show(i){
  step=i
  const [,title,text,tip,left,right,b,why,a={}]=lessons[i]
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j))
  get('aula').querySelector('.who span').textContent='Nível 100 · '+(i===3?'refino em B':'sem refino');get('question').textContent=title;get('plain').textContent=text;get('take').textContent=tip
  get('pair').innerHTML='<span>A · '+left+'</span><span>B · '+right+'</span>'
  const A=stats(a),B=stats(b),max=Math.max(...A,...B)
  get('numbers').innerHTML=attrs.map(([label,name],j)=>'<div class="statline"><div>'+name+' <small>'+label+'</small></div>'+[A[j],B[j]].map(v=>'<b style="--len:'+100*v/max+'%">'+v+'</b>').join('')+'</div>').join('')
  get('why').textContent=why
  get('countLesson').textContent=(i+1)+' de '+lessons.length
  get('prevLesson').disabled=!i
  get('nextLesson').textContent=i===5?'Testar no comparador →':lessons[i+1][0]+' →'
  get('aula').querySelector('img').src='assets/blastoise'+(i===4?'-shiny':'')+'.png'
 }
 get('prevLesson').onclick=()=>navigate(Math.max(0,step-1))
 get('nextLesson').onclick=()=>step===5?location.hash='comparar':navigate(step+1)
 show(0)
})()


