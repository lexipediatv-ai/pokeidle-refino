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
function render(){
 for(let b of document.querySelectorAll('[data-c],[data-d]')){let active=b.dataset.c===cur||Number(b.dataset.d)===days;b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)}
 let k=$('#kind').value,end=Date.now(),start=days?end-days*864e5:0
 base=data.rows.filter(r=>r[2]===cur&&r[0]>=start&&(!k||r[1]===k||k==='shiny'&&r[7]))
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
function table(all=false){
 $('#count').textContent=fmt(rows.length);$('#value').textContent='Valor · '+money()
 $('#printinfo').textContent=[period(),money(),opt('#kind'),opt('#side'),opt('#sort'),$('#term').value].filter(Boolean).join(' · ')
 $('tbody').innerHTML=(all?rows:rows.slice(page*10,page*10+10)).map(r=>'<tr><td>'+date(r[0])+'</td><td><span class="tag '+(buying(r)?'':'sell')+'">'+label(r)+'</span></td><td><b>'+esc(r[6])+'</b><div class="muted">'+esc(details(r))+'</div></td><td><button class="player">'+esc(other(r))+'</button></td><td>'+fmt(r[3])+'</td></tr>').join('')||'<tr><td colspan="5">Nenhuma transação neste filtro.</td></tr>'
 $('#pager').innerHTML='<span>Página '+(rows.length?page+1:0)+' de '+pages()+'</span><div><button id="prev" '+(page?'':'disabled')+'>Anterior</button><button id="next" '+(page+1>=pages()?'disabled':'')+'>Próxima</button></div>'
 function move(delta){
  const wrap=$('.history .wrap')
  wrap.style.minHeight=wrap.offsetHeight+'px'
  page+=delta;table()
 }
 $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
 $('#export').disabled=!rows.length
}
$('tbody').onclick=e=>{if(e.target.classList.contains('player'))lookup(e.target.textContent)}
for(const b of document.querySelectorAll('[data-c],[data-d]'))b.onclick=()=>{if(b.dataset.c)cur=b.dataset.c;else days=+b.dataset.d;render()}
$('#kind').onchange=render;for(const s of ['#side','#sort','#limit','#term'])$(s).oninput=historyRows
window.onresize=()=>{if(data)graph()};window.onbeforeprint=()=>{if(data)table(true)};window.onafterprint=()=>{if(data)table()};$('#print').onclick=()=>window.print()
$('#export').onclick=()=>{$('#summary').textContent=fmt(rows.length)+' transações em '+pages()+' página(s). Os totais representam o período inteiro na categoria selecionada.';$('#progress').textContent='';$('#all').hidden=pages()<2;$('#download').showModal()}
if(!new URLSearchParams(location.search).has('depositos'))lookup(new URLSearchParams(location.search).get('nick')||'Lexipedia')
async function imageFor(p){
 await document.fonts.ready
 let list=rows.slice(p*10,p*10+10),c=document.createElement('canvas');c.width=1320;c.height=690+list.length*86
 let ctx=c.getContext('2d'),H=c.height,mint='#80f1d6',muted='#b2c4dd',white='#f6f6ff',gold='#ffda84',lilac='#bdadff',g=ctx.createLinearGradient(0,0,1280,H)
 g.addColorStop(0,'#282345');g.addColorStop(.45,'#101d35');g.addColorStop(1,'#0b343e')
 function box(x,y,w,h,r,color,outline){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();if(outline){ctx.lineWidth=3;ctx.strokeStyle=outline;ctx.stroke()}}
 function txt(s,x,y,size,color=white,width=1100,right=false){
 ctx.fillStyle=color;ctx.textAlign=right?'right':'left';ctx.font='800 '+size+'px Nunito, Arial';s=String(s)
 if(ctx.measureText(s).width>width){while(s&&ctx.measureText(s+'…').width>width)s=s.slice(0,-1);s+='…'}
 ctx.fillText(s,x,y)}
 ctx.fillStyle='#101329';ctx.fillRect(0,0,c.width,H);box(14,14,1292,H-28,34,g,lilac)
 box(60,52,41,41,21,mint);box(59,70,43,6,0,'#181b34');box(69,61,23,23,12,'#181b34');box(75,67,11,11,6,gold)
 txt('LEXIPEDIA    /    EXTRATO RMT',120,82,25,mint);txt('✦   '+money().toUpperCase()+'    ·    '+period().toUpperCase(),1260,82,25,gold,640,true)
 txt(data.nick,60,166,61,white,680);txt(opt('#kind'),1260,158,29,muted,485,true)
 stats.forEach(([s,n,t],i)=>{let x=60+i*405;box(x,205,388,134,17,'#ffffff0c','#425171');txt(s.toUpperCase(),x+22,243,20,muted);txt(fmt(n),x+22,293,38,[lilac,mint,gold][i],345);txt(t,x+22,321,18,muted)})
 txt('MOVIMENTAÇÃO',62,395,21,mint);txt('● Compras',62,439,20,lilac);txt('● Vendas',62,470,20,mint)
 let max=Math.max(1,...bars.flatMap(b=>b.slice(0,2)))
 bars.forEach(([a,b,t],i)=>{let x=294+(i+.5)*960/bars.length;[a,b].forEach((v,j)=>{let h=v?Math.max(3,v/max*108):1;box(x+(j?2:-24),473-h,22,h,3,j?mint:lilac)});txt(t,x-23,502,17,muted)})
 txt([opt('#side'),opt('#sort'),$('#term').value].filter(Boolean).join('  ·  '),60,554,21,muted,950);txt((p+1)+' / '+pages(),1260,554,20,muted,180,true)
 list.forEach((r,i)=>{let y=572+i*86;box(54,y,1212,81,9,i%2?'#ffffff06':'#ffffff0c')
 txt(date(r[0]).replace(',',''),70,y+49,20,muted,206);txt(label(r),289,y+49,21,buying(r)?lilac:mint)
 let dt=details(r);txt(r[6],421,y+(dt?35:49),23,white,359);if(dt)txt(dt,421,y+63,17,gold,359)
 txt(other(r),798,y+49,21,muted,231);txt(fmt(r[3]),1242,y+49,24,gold,209,true)})
 txt('Valores brutos   •   Brasília   •   Base até '+date(data.at),60,H-47,19,muted)
 txt('PokéIdle Manager    ✦',1260,H-47,21,mint,380,true)
 return new Promise((ok,bad)=>c.toBlob(b=>b?ok(b):bad(Error()),'image/png'))
}
function save(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function download(all){
 let name='RMT-'+data.nick.replace(/[^a-z0-9_-]/gi,'_')+'-'+money(),files={}
 const buttons=$('#download').querySelectorAll('button');buttons.forEach(b=>b.disabled=true);$('#download').oncancel=e=>e.preventDefault()
 try{
 if(!all)save(await imageFor(page),name+'-'+(page+1)+'.png')
 else for(let i=0;i<pages();i++){
 $('#progress').textContent='Gerando imagem '+(i+1)+' de '+pages()
 files[name+'-'+String(i+1).padStart(3,'0')+'.png']=new Uint8Array(await (await imageFor(i)).arrayBuffer())
 if((i+1)%50===0||i+1===pages()){save(new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'}),name+'-parte-'+(1+Math.floor(i/50))+'.zip');files={}}
 }
 $('#download').close()
 }catch{$('#progress').textContent='Não foi possível exportar. Tente um período menor.'}
 finally{buttons.forEach(b=>b.disabled=false);$('#download').oncancel=null}
}
$('#one').onclick=()=>download(false);$('#all').onclick=()=>download(true)

