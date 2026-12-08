/* Mercado app look: splash screen + mobile bottom bar + 2-column cards on phones */
(function(){
  const spring='cubic-bezier(.34,1.56,.64,1)';
  const css=document.createElement('style');
  css.textContent=`
  #splash{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
    background:radial-gradient(circle at 20% 10%,#dfe4ff,transparent 55%),radial-gradient(circle at 85% 85%,#ffd9ea,transparent 50%),#f1f2fb;
    transition:opacity .6s,transform .6s}
  #splash.out{opacity:0;transform:scale(1.08);pointer-events:none}
  #splash .lg{font-size:92px;animation:sp 1s ${spring} both,spb 2.4s ease-in-out 1s infinite;filter:drop-shadow(0 14px 16px rgba(80,80,200,.3))}
  #splash h1{font:700 38px Arial,sans-serif;color:#14142b;animation:spt .8s ease .35s both}
  #splash p{font:14px Arial,sans-serif;color:#6b6b85;animation:spt .8s ease .6s both}
  #splash .bar{width:120px;height:4px;border-radius:4px;background:#0001;overflow:hidden;margin-top:14px}
  #splash .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#6c5ce7,#18a7d8);animation:ld 1.6s ease .3s forwards}
  @keyframes sp{from{transform:scale(.2) rotate(-25deg);opacity:0}}
  @keyframes spb{50%{transform:translateY(-10px)}}
  @keyframes spt{from{opacity:0;transform:translateY(16px)}}
  @keyframes ld{to{width:100%}}
  html[data-theme=dark] #splash{background:#0f1020}
  html[data-theme=dark] #splash h1{color:#eceefb}
  #tabs{display:none}
  @media(max-width:700px){
    #tabs{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:50;padding:6px;border-radius:30px;justify-content:space-around;
      background:linear-gradient(135deg,rgba(255,255,255,.6),rgba(255,255,255,.28));-webkit-backdrop-filter:blur(20px) saturate(190%);backdrop-filter:blur(20px) saturate(190%);
      box-shadow:0 14px 36px rgba(60,60,140,.25),inset 0 0 0 1px rgba(255,255,255,.7),inset 2px 3px 6px -2px #fff;animation:tin .7s ${spring} 1.2s backwards}
    @keyframes tin{from{transform:translateY(90px);opacity:0}}
    #tabs a{flex:1;text-align:center;text-decoration:none;color:#14142b;font:700 11px Arial,sans-serif;padding:7px 0;border-radius:22px;position:relative;transition:background .3s,transform .35s ${spring}}
    #tabs a b{display:block;font-size:21px;font-weight:400;line-height:1.1}
    #tabs a:active{transform:scale(1.12,.9)}
    #tabs a.on{background:linear-gradient(160deg,rgba(255,255,255,.9),rgba(255,255,255,.3));box-shadow:inset 0 0 0 1px #fff,0 6px 14px rgba(80,80,200,.2);color:#6c5ce7}
    #tabs .n{position:absolute;top:2px;left:55%;min-width:17px;height:17px;border-radius:9px;background:#e0245e;color:#fff;font:700 10px/17px Arial,sans-serif;padding:0 4px}
    html[data-theme=dark] #tabs{background:linear-gradient(135deg,rgba(70,76,130,.65),rgba(30,34,70,.5))}
    html[data-theme=dark] #tabs a{color:#eceefb}
    body{padding-bottom:96px !important}
    #grid{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:12px !important}
    #dock,#top{display:none !important}
  }
  @media(prefers-reduced-motion:reduce){#splash *,#tabs{animation:none !important}}
  `;
  document.head.append(css);

  /* splash: once for each visit (tab) */
  let seen=false;try{seen=sessionStorage.getItem('splash')==='1'}catch(e){}
  if(!seen){
    const s=document.createElement('div');s.id='splash';
    s.innerHTML='<div class="lg">🛍️</div><h1>Mercado</h1><p>Shop everything, right at your door</p><div class="bar"><i></i></div>';
    document.body.append(s);
    const hide=()=>{s.classList.add('out');setTimeout(()=>s.remove(),700)};
    setTimeout(hide,2000);
    s.addEventListener('click',hide);
    try{sessionStorage.setItem('splash','1')}catch(e){}
  }

  /* bottom tab bar for phones */
  const t=document.createElement('nav');t.id='tabs';
  const here=/product\.html/.test(location.pathname)?'':'home';
  const mk=(ic,txt,href,id,fn)=>{const a=document.createElement('a');a.href=href;a.id=id;a.innerHTML='<b>'+ic+'</b>'+txt;if(fn)a.onclick=fn;t.append(a);return a};
  const home=mk('🏠','Home','./','tb-home',e=>{if(document.getElementById('grid')&&!/#/.test(location.hash)){e.preventDefault();scrollTo({top:0,behavior:'smooth'})}});
  const wish=mk('♥','Saved','./','tb-wish',e=>{const w=document.querySelector('.tools button');if(w){e.preventDefault();w.click();scrollTo({top:document.getElementById('grid').offsetTop-80,behavior:'smooth'})}});
  const cart=mk('🛒','Cart','cart.html','tb-cart');
  const me=mk('👤','Login','login.html','tb-me');
  const n=document.createElement('i');n.className='n';n.style.display='none';cart.append(n);
  if(here==='home'&&/(index\.html)?$/.test(location.pathname))home.classList.add('on');
  if(/cart\.html/.test(location.pathname))cart.classList.add('on');
  if(/login\.html/.test(location.pathname))me.classList.add('on');
  document.body.append(t);
  const upd=()=>{let c=0;try{c=(JSON.parse(localStorage.getItem('cart'))||[]).reduce((s,x)=>s+((x[1]&&x[1].qty)||0),0)}catch(e){}n.textContent=c;n.style.display=c?'block':'none'};
  setInterval(upd,700);upd();
})();
