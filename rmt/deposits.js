if(new URLSearchParams(location.search).has('depositos')){
 document.body.classList.add('deposits')
 document.title='Lexipedia • Depósitos RMT'
 $('.intro h1').innerHTML='Depósitos <em>RMT</em>'
 $('.intro p').textContent='Consulte um treinador ou deixe o campo vazio para ver todos.'
 input.required=false;input.placeholder='Nick ou todos os jogadores'
 $('.navlinks a').href='./'
 $('.title small').textContent='DEPÓSITOS PÚBLICOS'
 $('.title').insertAdjacentHTML('beforeend','<button id="reset">Todos os jogadores</button>')
 $('.filters').innerHTML=$('#dates').outerHTML+'<select id="order" aria-label="Ordenar depósitos"><option value="recent">Mais recentes</option><option value="amount">Maior depósito</option></select>'
 $('.charts').remove()
 $('.history').innerHTML='<div class="line"><h2>Depósitos <span id="count"></span></h2><span class="muted">Selecione um nick para consultar esse jogador.</span></div><div id="depRows"></div><div id="pager" class="line"></div>'
 $('footer').innerHTML='Fonte: <a href="https://mafiapoke.pages.dev/player-rmt.html">MafiaPoke</a> · Histórico público parcial. Horários de Brasília. Valores em USDT conforme o registro original.'
 $('#info').innerHTML='<h2>Depósitos públicos</h2><p>Informe o nick completo ou deixe o campo vazio para ver todos os jogadores. Os totais consideram todo o período selecionado. Cada linha mostra uma operação.</p><p>A consulta usa o histórico público do MafiaPoke, verificado a cada hora. O primeiro e o último registro indicam a cobertura disponível. Os filtros de dias contam a partir de agora.</p><p>Os valores são expressos em USDT. Não representam vendas, saques ou o saldo da conta.</p><button class="primary" onclick="this.parentElement.close()">Entendi</button>'
 window.onresize=null
 let result,who=new URLSearchParams(location.search).get('nick')||'',range=0,version=0
 const usd=v=>(v/1e6).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:6})
 const summary=()=>[['Depositado · USDT',usd(result.usd),'Valor registrado','↗'],['Gemas creditadas',fmt(result.gems),'Total do período','✦'],['Depósitos',fmt(result.total),fmt(result.players)+(result.players===1?' jogador':' jogadores'),'#']]
 async function loadDep(nick=who,page=0,paging=false){
  const request=++version
  input.value=who=nick
  const list=$('#depRows')
  if(paging){
   list.style.minHeight=list.offsetHeight+'px'
   $('#pager').setAttribute('aria-busy','true')
   $('#pager span').textContent='Consultando…'
  }else{
   list.style.minHeight=''
   $('#status').textContent='Consultando depósitos…';$('#report').hidden=true
  }
  for(const b of document.querySelectorAll('[data-d]')){b.classList.toggle('on',+b.dataset.d===range);b.setAttribute('aria-pressed',+b.dataset.d===range)}
  try{
   const q=new URLSearchParams({nick,days:range,page,order:$('#order').value})
   const r=await fetch('https://lexirmt.163-176-229-134.sslip.io/api/deposits?'+q)
   if(!r.ok)throw Error(r.status===429?'Muitas consultas. Aguarde um minuto.':r.status===400?'Confira o nick.':'Falha ao consultar a base. Tente novamente.')
   const a=await r.json()
   if(version!==request)return
   result=a
   $('#status').textContent='';$('#report').hidden=false
   $('#nick').textContent=nick||'Todos os jogadores'
   $('.tabs a').href=nick?'./?nick='+encodeURIComponent(nick):'./'
   $('#stamp').textContent='Base pública de '+date(a.first)+' até '+date(a.last)+' · Brasília'
   $('#totals').innerHTML=summary().map(([s,n,t,i])=>'<article><b>'+s+'</b><i>'+i+'</i><strong>'+n+'</strong><em>'+t+'</em></article>').join('')
   $('#count').textContent=fmt(a.total)
   $('#depRows').innerHTML=a.rows.map(([t,name,g,u])=>'<div class="depRow"><time>'+date(t)+'</time><button class="player">'+esc(name)+'</button><span>'+fmt(g)+' gemas</span><b>'+usd(u)+' USDT</b></div>').join('')||'<p>Nenhum depósito encontrado. Confira o nick ou amplie o período.</p>'
   const last=Math.ceil(a.total/10)-1
   $('#pager').innerHTML=last<0?'':'<span>Página '+fmt(a.page+1)+' de '+fmt(last+1)+'</span><div>'+[[0,'Primeira'],[a.page-1,'Anterior'],[a.page+1,'Próxima'],[last,'Última']].map(([p,l])=>'<button data-page="'+p+'" '+(p===a.page||p<0||p>last?'disabled':'')+'>'+l+'</button>').join('')+'</div>'

   $('#pager').removeAttribute('aria-busy')
  }catch(e){if(version===request){
    $('#pager').removeAttribute('aria-busy')
    if(paging)$('#pager span').textContent=e.message
    else $('#status').textContent=e.message
   }}
 }
 $('form').onsubmit=e=>{e.preventDefault();loadDep(input.value.trim())}
 $('#reset').onclick=()=>loadDep('')
 $('#order').onchange=()=>loadDep()
 $('#depRows').onclick=e=>{if(e.target.matches('.player'))loadDep(e.target.textContent)}
 $('#pager').onclick=e=>{if(e.target.dataset.page)loadDep(who,+e.target.dataset.page,true)}
 for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>{range=+b.dataset.d;loadDep()}
 loadDep()
}
