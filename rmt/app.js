const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString('pt-BR'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),date=(t,full=true)=>new Date(t).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',...(full?{year:'numeric',hour:'2-digit',minute:'2-digit'}:{})}),input=$('form input'),money=()=>cur==='orb'?'Gemas':'Coins',opt=id=>$(id).selectedOptions[0].text,period=()=>$('#dates .on').textContent
let data,cur='orb',days=30,page=0,rows=[],base=[],stats=[],bars=[],seq=0
const buying=r=>r[5].toLowerCase()===data.nick.toLowerCase(),other=r=>buying(r)?r[4]:r[5],label=r=>buying(r)?'Compra':'Venda',details=r=>[r[7]?'✦ Shiny':'',r[8]?'P'+r[8]:'',r[9]?'Q '+fmt(r[9]):'',r[10]?'IV '+r[10]:'',r[11]?'N '+fmt(r[11]):''].filter(Boolean).join('  ·  '),order=(a,b)=>b[3]-a[3],pages=()=>Math.ceil(rows.length/10)
async function lookup(n){
 const id=++seq;input.value=n;$('#report').hidden=true;$('#status').textContent='Consultando o mercado…'
 try{
 let r=await fetch('https://lexirmt.163-176-229-134.sslip.io/api/player?nick='+encodeURIComponent(n));if(!r.ok)throw Error(r.status===429?'Muitas consultas. Tente em um minuto.':r.status===400?'Confira o nick completo.':'Consulta indisponível. Tente novamente.')
 const result=await r.json();if(id!==seq)return
 if(!result.rows.length)throw Error('Nenhuma negociação encontrada para esse nick. Confira a grafia.')
 data=result;$("#depositLink").href="./?depositos&nick="+encodeURIComponent(n);$('#nick').textContent=n;$('#stamp').textContent='Última transação da base em '+date(data.at)+' · Brasília'
 $('#report').hidden=false;$('#status').textContent='';$('#term').value='';for(let s of ['#side','#kind','#sort','#limit'])$(s).selectedIndex=0
 if(!data.rows.some(r=>r[2]===cur))cur=data.rows[0][2]
 if(days&&!data.rows.some(r=>r[2]===cur&&r[0]>=Date.now()-days*864e5))days=0
 render();if(id>1)$('#report').scrollIntoView({behavior:'smooth'})
 }catch(e){if(id===seq)$('#status').textContent=e.message}
}
$('form').onsubmit=e=>{e.preventDefault();lookup(input.value.trim())}
$('#help').onclick=()=>$('#info').showModal()
function category(r){
 if(r[1]==='casa'||(r[1]==='item'&&/\bHouse\s*#\s*\d+/i.test(r[6])))return 'house'
 if(r[1]==='bicicleta'||(r[1]==='item'&&/\bBicycle\s*#\s*\d+/i.test(r[6])))return 'bike'
 return r[1]
}
function render(){
 for(let b of document.querySelectorAll('[data-c],[data-d]')){let active=b.dataset.c===cur||Number(b.dataset.d)===days;b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)}
 let k=$('#kind').value,end=Date.now(),start=days?end-days*864e5:0
 document.getElementById('historyKind').value=k; base=data.rows.filter(r=>r[2]===cur&&r[0]>=start&&(!k||category(r)===k||k==='shiny'&&r[1]==='pokemon'&&r[7]))
 if(!days)start=Math.min(base.at(-1)?.[0]||end-864e5,end-864e5)
 let buy=base.filter(buying),sell=base.filter(r=>!buying(r)),sum=a=>a.reduce((s,r)=>s+r[3],0)
 stats=[['Compras',sum(buy),fmt(buy.length)+' transações','↙'],['Vendas',sum(sell),fmt(sell.length)+' transações','↗'],['Saldo bruto',sum(sell)-sum(buy),'Vendas menos compras','⇄']]
 $('#totals').innerHTML=stats.map(([s,n,t,i])=>'<article><b>'+s+' · '+money()+'</b><i>'+i+'</i><strong>'+fmt(n)+'</strong><em>'+t+'</em></article>').join('')
 const count=days===7?7:days===1?8:10,step=(end-start)/count
 bars=Array.from({length:count},(_,i)=>[0,0,days===1?date(start+i*step).slice(-5):date(start+i*step,false)])
 for(let r of base)bars[Math.min(count-1,Math.floor((r[0]-start)/step))][buying(r)?0:1]+=r[3]
 graph()
 $('#top').innerHTML=[...base].sort(order).slice(0,4).map((r,i)=>'<div class="trade"><small>0'+(i+1)+'</small><div><b>'+esc(r[6])+'</b><span class="muted">'+label(r)+' · '+esc(other(r))+'</span></div><strong>'+fmt(r[3])+'</strong></div>').join('')||'<p>Sem negociações neste filtro.</p>'
 historyRows()
}
function graph(){
 let w=Math.max(250,$('#graph').clientWidth),max=Math.max(1,...bars.flatMap(b=>b.slice(0,2))),step=(w-52)/bars.length,bw=Math.min(17,step*.36)
 let svg='<svg role="img" aria-label="Compras e vendas por intervalo" viewBox="0 0 '+w+' 210" preserveAspectRatio="none" font-family="Nunito" font-size="11" fill="#bdb9d4">'
 for(let i=0;i<5;i++){let y=15+i*41;svg+='<path d="M48 '+y+'H'+w+'" stroke="#44415f" stroke-dasharray="4 3"/><text x="42" text-anchor="end" y="'+(y+4)+'">'+Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(max*(4-i)/4)+'</text>'}
 bars.forEach(([a,b,t],i)=>{let x=50+(i+.5)*step;svg+='<g><title>'+t+' · Compras '+fmt(a)+' · Vendas '+fmt(b)+'</title>';[a,b].forEach((v,j)=>{let h=v?Math.max(2,v/max*164):0;svg+='<rect x="'+(x+(j?1:-bw-1))+'" y="'+(179-h)+'" width="'+bw+'" height="'+h+'" rx="3" fill="'+(j?'#60e2c2':'#aa89ff')+'"/>'});if(step>42||i%2===0)svg+='<text x="'+x+'" y="200" text-anchor="middle">'+t+'</text>';svg+='</g>'})
 $('#graph').innerHTML=svg+'</svg>'
}
function historyRows(){
 const term=$('#term').value.trim().toLowerCase(),side=$('#side').value
 rows=base.filter(r=>(!side||(side==='1')===buying(r))&&[r[6],other(r),details(r)].join(' ').toLowerCase().includes(term))
 if(+$('#sort').value)rows.sort(+$('#sort').value===1?order:(a,b)=>order(b,a))
 if(+$('#limit').value)rows=rows.slice(0,+$('#limit').value)
 page=0;$('.history .wrap').style.minHeight='';table()
}
function table(){
 $('#count').textContent=fmt(rows.length);$('#value').textContent='Valor · '+money()
 $('tbody').innerHTML=(rows.slice(page*10,page*10+10)).map(r=>'<tr><td>'+date(r[0])+'</td><td><span class="tag '+(buying(r)?'':'sell')+'">'+label(r)+'</span></td><td><b>'+esc(r[6])+'</b><div class="muted">'+esc(details(r))+'</div>'+saleIds(r)+'</td><td><button class="player">'+esc(other(r))+'</button></td><td>'+fmt(r[3])+'</td></tr>').join('')||'<tr><td colspan="5">Nenhuma transação neste filtro.</td></tr>'
 $('#pager').innerHTML='<span>Página '+(rows.length?page+1:0)+' de '+pages()+'</span><div><button id="prev" '+(page?'':'disabled')+'>Anterior</button><button id="next" '+(page+1>=pages()?'disabled':'')+'>Próxima</button></div>'
 function move(delta){
  const wrap=$('.history .wrap')
  wrap.style.minHeight=wrap.offsetHeight+'px'
  page+=delta;table()
 }
 $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
}
$('tbody').onclick=e=>{if(e.target.classList.contains('player'))lookup(e.target.textContent)}
for(const b of document.querySelectorAll('[data-c],[data-d]'))b.onclick=()=>{if(b.dataset.c)cur=b.dataset.c;else days=+b.dataset.d;render()}
$('#historyKind').onchange=e=>{$('#kind').value=e.target.value;render()};$('#kind').onchange=render;for(const s of ['#side','#sort','#limit','#term'])$(s).oninput=historyRows
window.onresize=()=>{if(data)graph()}
if(!new URLSearchParams(location.search).has('depositos'))lookup(new URLSearchParams(location.search).get('nick')||'Lexipedia')

function saleIds(row){
 const field=(label,id,title)=>{
  if(!Number.isSafeInteger(id)||id<=0)return '<span>'+label+' indisponível</span>'
  return '<button type="button" class="sale-id" data-copy="'+id+'" aria-label="Copiar '+title+' '+id+'" title="Copiar '+title+'">'+label+' <strong>'+id+'</strong><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M3 11H2V2h9v1"/></svg></button>'
 }
 return '<div class="sale-ids">'+(row[1]==='pokemon'?field('ID Pokémon',row[12],'ID do Pokémon'):'')+field('ID RMT',row[13],'ID da transação no histórico RMT')+'</div>'
}
const copyNotice=document.createElement('div')
copyNotice.className='copy-notice'
copyNotice.setAttribute('role','status')
document.body.append(copyNotice)
let hideNotice
$('tbody').addEventListener('click',async e=>{
 const button=e.target.closest('.sale-id')
 if(!button)return
 const id=button.dataset.copy
 try{
  await navigator.clipboard.writeText(id)
  copyNotice.textContent='ID '+id+' copiado'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(button.querySelector('strong'))
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  copyNotice.textContent='Copie o número selecionado'
 }
 clearTimeout(hideNotice)
 hideNotice=setTimeout(()=>copyNotice.textContent='',2000)
})
