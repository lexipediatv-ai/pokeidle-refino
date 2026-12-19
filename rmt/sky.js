function sky(){
 const canvas=document.querySelector('#sky'),w=canvas.width=Math.round(canvas.clientWidth/3),h=canvas.height=Math.round(canvas.clientHeight/3)
 const c=canvas.getContext('2d');let seed=41
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 function box(x,y,a,b,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 const gradient=c.createLinearGradient(0,0,0,h)
 ;['#211e54','#504483','#9c5b9f','#f58a90','#ffd07e','#af627f','#463875','#1c1a3f'].forEach((v,i)=>gradient.addColorStop(i/7,v))
 box(0,0,w,h,gradient)
 for(let i=0;i<w*.7;i++){const x=rnd()*w,y=rnd()*.44*h;box(x,y,1,1,'#ffe3baac');if(i%19===0){box(x-1,y,3,1,'#ffeaba');box(x,y-1,1,3,'#ffeaba')}}
 const x0=w*.62,y0=h*.43,r=Math.round(Math.min(h*.145,w*.062))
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
 const d=Math.abs(x/w-.67),y=h*(.95+layer*.08-d*.49+.02*Math.sin(x/13))
 box(x,y,1,h,color)
 if(rnd()<.11)tree(x,y+4,Math.round((.1+.85*d)*(.25+rnd()*.61)*h),color)
 }}
}
sky();window.addEventListener('resize',sky)

