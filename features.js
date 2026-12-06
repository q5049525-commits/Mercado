/* SabKuchKart extra features: sort, wishlist, low-stock tags, back-to-top, related products */
(function(){
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  let wish=[];try{wish=JSON.parse(localStorage.getItem('wish'))||[]}catch(e){}
  const saveWish=()=>{try{localStorage.setItem('wish',JSON.stringify(wish))}catch(e){}};
  let all=[];
  const css=document.createElement('style');
  css.textContent=`
  .tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}
  .tools select,.tools button{font:600 14px Arial,sans-serif;padding:9px 16px;border-radius:30px;border:1px solid #ddd;background:#fff;color:#1c1c1c;cursor:pointer}
  .tools button.on,.tools button.on:hover{background:#e0245e !important;color:#fff !important;border-color:#e0245e !important}
  .card button.heart{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;border:0;background:#fff !important;color:#999 !important;font-size:18px;line-height:1;padding:0 !important;border:0 !important;box-shadow:0 2px 8px #0002 !important;cursor:pointer}
  .card button.heart.on{color:#e0245e !important}
  .card{position:relative}
  .tag{align-self:flex-start;font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;background:#fff1e0;color:#b45309}
  .tag.out{background:#fde8e8;color:#b91c1c}
  #top{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50% !important;padding:0 !important;font-size:20px;display:none;z-index:5}
  .related{margin-top:32px}
  .related h2{margin-bottom:12px}
  .rel{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
  .rel a{background:#fff;border-radius:16px;padding:10px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:6px;font-size:14px}
  .rel img{width:100%;height:110px;object-fit:contain;border-radius:10px;background:#f1efea}
  `;
  document.head.append(css);

  fetch('products.json').then(r=>r.json()).then(list=>{all=list;init()}).catch(()=>{});

  function init(){
    if($('grid'))home();
    if($('box'))productPage();
    const up=el('button','', '↑');up.id='top';up.title='Back to top';
    up.onclick=()=>scrollTo({top:0,behavior:'smooth'});
    document.body.append(up);
    addEventListener('scroll',()=>{up.style.display=scrollY>500?'block':'none'});
  }

  function home(){
    const bar=el('div','tools');
    const sel=el('select');
    [['','Sort: Default'],['low','Price: Low to High'],['high','Price: High to Low'],['az','Name: A to Z'],['new','Newest first']]
      .forEach(o=>{const op=el('option','',o[1]);op.value=o[0];sel.append(op)});
    const fav=el('button','','♥ My wishlist');
    bar.append(sel,fav);
    $('grid').before(bar);
    let onlyFav=false;
    const decorate=()=>{
      document.querySelectorAll('#grid .card').forEach(card=>{
        const a=card.querySelector('a[href*="product.html?id="]');if(!a)return;
        const id=Number(a.href.split('id=')[1]);
        const p=all.find(x=>x.id===id);
        if(!card.querySelector('.heart')){
          const h=el('button','heart','♥');h.title='Add to wishlist';
          h.onclick=()=>{wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];saveWish();decorate()};
          card.append(h);
        }
        card.querySelector('.heart').classList.toggle('on',wish.includes(id));
        if(p&&!card.querySelector('.tag')){
          if(p.stock<=0){card.querySelector('small').after(el('div','tag out','Out of stock'))}
          else if(p.stock<=5){card.querySelector('small').after(el('div','tag','Only '+p.stock+' left'))}
        }
        card.style.display=(onlyFav&&!wish.includes(id))?'none':'';
      });
    };
    let busy=false;
    new MutationObserver(()=>{if(busy)return;busy=true;decorate();busy=false}).observe($('grid'),{childList:true});
    sel.onchange=()=>{
      if(typeof products==='undefined'||typeof showProducts!=='function')return;
      const v=sel.value;
      products.sort((a,b)=>v==='low'?a.price-b.price:v==='high'?b.price-a.price:v==='az'?a.name.localeCompare(b.name):v==='new'?b.id-a.id:a.id-b.id);
      showProducts();
    };
    fav.onclick=()=>{onlyFav=!onlyFav;fav.classList.toggle('on',onlyFav);decorate()};
    decorate();
  }

  function productPage(){
    const id=Number(new URLSearchParams(location.search).get('id'));
    const p=all.find(x=>x.id===id);if(!p)return;
    const cat=p.category;
    const rel=all.filter(x=>x.id!==id&&x.category===cat).slice(0,6);
    if(!rel.length)return;
    const box=el('div','related');box.append(el('h2','','You may also like'));
    const g=el('div','rel');
    rel.forEach(x=>{
      const a=el('a');a.href='product.html?id='+x.id;
      if(x.imageUrl){const i=el('img');i.src=x.imageUrl.replace(/^\//,'');i.alt=x.name;a.append(i)}
      a.append(el('b','',x.name),el('span','','₹'+Number(x.price).toLocaleString('en-IN')));
      g.append(a);
    });
    box.append(g);
    $('box').after(box);
  }
})();

/* ---- More features: price filter, cart + / clear, WhatsApp order, toast, share, recently viewed ---- */
(function(){
  const WHATSAPP='';   // <-- put your WhatsApp number here, like '919876543210' (country code, no + or spaces)
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const rupees=n=>'₹'+Number(n).toLocaleString('en-IN');
  const css=document.createElement('style');
  css.textContent=`
  #toast{position:fixed;left:50%;bottom:26px;translate:-50% 20px;background:#1c1c1c;color:#fff;padding:12px 22px;border-radius:30px;font:600 14px Arial,sans-serif;opacity:0;pointer-events:none;transition:.3s;z-index:9}
  #toast.show{opacity:1;translate:-50% 0}
  .qty{display:flex;gap:6px;align-items:center}
  .qty button{width:32px;height:32px;padding:0 !important;border-radius:50% !important}
  .wa{display:block;text-align:center;text-decoration:none;margin-top:10px;padding:12px;border-radius:30px;background:#25d366;color:#fff;font:700 15px Arial,sans-serif}
  .clr{width:100%;margin-top:10px;background:transparent !important;color:#b91c1c !important;border:1px solid #b91c1c !important;box-shadow:none !important}
  .recent{margin:26px 0 0}
  .recent h2{margin-bottom:10px}
  .strip{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px}
  .strip a{flex:0 0 120px;background:#fff;border-radius:14px;padding:8px;text-decoration:none;color:inherit;font-size:13px;display:flex;flex-direction:column;gap:4px}
  .strip img{width:100%;height:90px;object-fit:contain;border-radius:10px;background:#f1efea}
  .share{align-self:flex-start;display:inline-block;text-decoration:none;font:600 14px Arial,sans-serif;padding:9px 18px;border-radius:30px;background:#25d366;color:#fff}
  `;
  document.head.append(css);
  const toast=el('div');toast.id='toast';document.body.append(toast);
  let tt;const say=m=>{toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),1800)};

  // toast when adding to cart
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&b.textContent.trim()==='Add to cart'&&!b.disabled)say('Added to cart ✓');
  });

  fetch('products.json').then(r=>r.json()).then(all=>{
    if($('grid'))home(all);
    if($('box'))product(all);
  }).catch(()=>{});

  function home(all){
    // price filter
    const bar=document.querySelector('.tools');
    if(bar){
      const f=el('select');
      [['','Price: Any'],['0-500','Under ₹500'],['500-2000','₹500 - ₹2,000'],['2000-20000','₹2,000 - ₹20,000'],['20000-99999999','Above ₹20,000']]
        .forEach(o=>{const op=el('option','',o[1]);op.value=o[0];f.append(op)});
      bar.append(f);
      const apply=()=>{
        const [lo,hi]=f.value?f.value.split('-').map(Number):[0,Infinity];
        document.querySelectorAll('#grid .card').forEach(c=>{
          const a=c.querySelector('a[href*="id="]');const p=all.find(x=>x.id===Number(a.href.split('id=')[1]));
          c.dataset.pf=(p&&(p.price<lo||p.price>=hi))?'1':'';
          c.style.display=c.dataset.pf?'none':(c.style.display==='none'&&!c.dataset.pf&&c.dataset.wf?'none':c.style.display);
        });
      };
      f.onchange=()=>{document.querySelectorAll('#grid .card').forEach(c=>c.style.display='');apply()};
      new MutationObserver(()=>{if(f.value)apply()}).observe($('grid'),{childList:true});
    }
    // recently viewed
    let rv=[];try{rv=JSON.parse(localStorage.getItem('recent'))||[]}catch(e){}
    const items=rv.map(id=>all.find(x=>x.id===id)).filter(Boolean).slice(0,8);
    if(items.length){
      const box=el('div','recent');box.append(el('h2','','Recently viewed'));
      const s=el('div','strip');
      items.forEach(x=>{const a=el('a');a.href='product.html?id='+x.id;
        if(x.imageUrl){const i=el('img');i.src=x.imageUrl.replace(/^\//,'');i.alt=x.name;a.append(i)}
        a.append(el('b','',x.name),el('span','',rupees(x.price)));s.append(a)});
      box.append(s);$('grid').after(box);
    }
    cartExtras();
  }

  function product(all){
    const id=Number(new URLSearchParams(location.search).get('id'));
    const p=all.find(x=>x.id===id);if(!p)return;
    try{let rv=JSON.parse(localStorage.getItem('recent'))||[];rv=[id,...rv.filter(x=>x!==id)].slice(0,8);localStorage.setItem('recent',JSON.stringify(rv))}catch(e){}
    // share button
    const t=setInterval(()=>{
      const info=document.querySelector('.info');
      if(info&&!info.querySelector('.share')){
        const a=el('a','share','Share on WhatsApp');
        a.href='https://wa.me/?text='+encodeURIComponent(p.name+' - '+rupees(p.price)+'\n'+location.href);
        a.target='_blank';a.rel='noopener';
        const btn=info.querySelector('button');btn?btn.after(a):info.append(a);
        clearInterval(t);
      }
    },300);
    setTimeout(()=>clearInterval(t),5000);
  }

  function cartExtras(){
    const items=$('items'),total=$('total');if(!items||typeof cart==='undefined')return;
    const decorate=()=>{
      const vals=[...cart.values()];
      items.querySelectorAll('.row').forEach((row,i)=>{
        if(row.querySelector('.qty'))return;
        const item=vals[i];if(!item)return;
        const minus=row.querySelector('button');
        const box=el('div','qty');
        const plus=el('button','','+');
        plus.onclick=()=>{item.qty++;showCart()};
        minus.replaceWith(box);box.append(minus,plus);
      });
      const side=$('cart');
      let extra=side.querySelector('.cx');
      if(!extra){extra=el('div','cx');side.append(extra)}
      extra.replaceChildren();
      if(vals.length){
        const clr=el('button','clr','Clear cart');
        clr.onclick=()=>{cart.clear();showCart()};
        extra.append(clr);
        if(WHATSAPP){
          const msg='Hello SabKuchKart, I want to order:\n'+vals.map(v=>'- '+v.p.name+' x '+v.qty+' = '+rupees(v.p.price*v.qty)).join('\n')+'\nTotal: '+rupees(vals.reduce((s,v)=>s+v.p.price*v.qty,0));
          const a=el('a','wa','Order on WhatsApp');
          a.href='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg);a.target='_blank';a.rel='noopener';
          extra.append(a);
        }
      }
    };
    let busy=false;
    new MutationObserver(()=>{if(busy)return;busy=true;decorate();busy=false}).observe(items,{childList:true});
    decorate();
  }
})();

/* ---- Version 3: dark mode, search suggestions, image zoom, install as app ---- */
(function(){
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const css=document.createElement('style');
  css.textContent=`
  #theme{position:fixed;left:16px;bottom:16px;width:44px;height:44px;border-radius:50% !important;padding:0 !important;font-size:20px;z-index:5}
  #sug{position:fixed;z-index:20;background:#fff;color:#1c1c1c;border-radius:16px;box-shadow:0 10px 30px #0003;overflow:hidden;display:none}
  #sug a{display:flex;gap:10px;align-items:center;padding:9px 14px;text-decoration:none;color:inherit;font:14px Arial,sans-serif}
  #sug a:hover{background:#f1efff}
  #sug img{width:34px;height:34px;object-fit:contain;border-radius:8px;background:#f1efea}
  #zoom{position:fixed;inset:0;background:#000d;display:none;align-items:center;justify-content:center;z-index:30;cursor:zoom-out}
  #zoom img{max-width:92vw;max-height:90vh;object-fit:contain;border-radius:14px}
  .pic img{cursor:zoom-in}
  html[data-theme=dark] body{background:linear-gradient(135deg,#0f1226,#1d1535 50%,#10222a) fixed !important;color:#eceefb !important}
  html[data-theme=dark] header,html[data-theme=dark] .hero,html[data-theme=dark] .cat,html[data-theme=dark] .card,html[data-theme=dark] .info,html[data-theme=dark] #box>.pic,html[data-theme=dark] #cart,html[data-theme=dark] header a{background:linear-gradient(135deg,rgba(40,44,80,.75),rgba(25,28,55,.6)) !important;border-color:rgba(255,255,255,.14) !important;color:#eceefb !important}
  html[data-theme=dark] .card small,html[data-theme=dark] .hero p,html[data-theme=dark] .hero small,html[data-theme=dark] .text,html[data-theme=dark] .spec span,html[data-theme=dark] .spec b{color:#b9bde0 !important}
  html[data-theme=dark] .tools select,html[data-theme=dark] #search{background:#1d2142 !important;color:#eceefb !important;border-color:#3a3f6b !important}
  html[data-theme=dark] .rel a,html[data-theme=dark] .strip a{background:#1d2142;color:#eceefb}
  html[data-theme=dark] h1,html[data-theme=dark] h2,html[data-theme=dark] h3,html[data-theme=dark] .price,html[data-theme=dark] .logo{color:#fff !important}
  `;
  document.head.append(css);

  // dark mode (remembered)
  let dark=false;try{dark=localStorage.getItem('theme')==='dark'}catch(e){}
  const root=document.documentElement;
  const t=el('button','','🌙');t.id='theme';t.title='Dark / light mode';
  const apply=()=>{dark?root.setAttribute('data-theme','dark'):root.removeAttribute('data-theme');t.textContent=dark?'☀️':'🌙'};
  t.onclick=()=>{dark=!dark;try{localStorage.setItem('theme',dark?'dark':'light')}catch(e){}apply()};
  apply();document.body.append(t);

  fetch('products.json').then(r=>r.json()).then(all=>{
    // search suggestions
    const s=$('search');
    if(s){
      const box=el('div');box.id='sug';document.body.append(box);
      const show=()=>{
        const q=s.value.trim().toLowerCase();
        if(q.length<2){box.style.display='none';return}
        const m=all.filter(p=>p.name.toLowerCase().includes(q)).slice(0,5);
        if(!m.length){box.style.display='none';return}
        const r=s.getBoundingClientRect();
        Object.assign(box.style,{display:'block',left:r.left+'px',top:r.bottom+6+'px',width:Math.max(r.width,240)+'px'});
        box.replaceChildren(...m.map(p=>{
          const a=el('a');a.href='product.html?id='+p.id;
          if(p.imageUrl){const i=el('img');i.src=p.imageUrl.replace(/^\//,'');i.alt='';a.append(i)}
          a.append(el('span','',p.name));return a}));
      };
      s.addEventListener('input',show);
      document.addEventListener('click',e=>{if(e.target!==s&&!box.contains(e.target))box.style.display='none'});
    }
    // image zoom on product page
    if($('box')){
      const z=el('div');z.id='zoom';const zi=el('img');z.append(zi);document.body.append(z);
      z.onclick=()=>z.style.display='none';
      document.addEventListener('click',e=>{
        const img=e.target.closest('#box .pic img');
        if(img){zi.src=img.src;z.style.display='flex'}
      });
      addEventListener('keydown',e=>{if(e.key==='Escape')z.style.display='none'});
    }
  }).catch(()=>{});

  // install as app
  const l=document.createElement('link');l.rel='manifest';l.href='manifest.json';document.head.append(l);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();


/* ---- Version 4: category counts, Buy now, footer ---- */
(function(){
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const css=document.createElement('style');
  css.textContent=`
  .cnt{display:block;font:600 11px Arial,sans-serif;opacity:.65;margin-top:2px}
  .buy{width:100%;background:#fff !important;color:#5b5bf0 !important;border:2px solid #5b5bf0 !important;box-shadow:none !important}
  html[data-theme=dark] .buy{background:transparent !important;color:#b9b9ff !important;border-color:#b9b9ff !important}
  #foot{margin:40px 0 20px;padding:22px;border-radius:24px;text-align:center;font:14px Arial,sans-serif;background:rgba(255,255,255,.5);color:#4a4a68}
  #foot a{color:inherit;font-weight:700;margin:0 8px}
  html[data-theme=dark] #foot{background:rgba(40,44,80,.6);color:#b9bde0}
  `;
  document.head.append(css);
  fetch('products.json').then(r=>r.json()).then(all=>{
    // Buy now on product page
    if($('box')){
      const t=setInterval(()=>{
        const info=document.querySelector('.info');
        const addBtn=info&&[...info.querySelectorAll('button')].find(b=>b.textContent.trim()==='Add to cart');
        if(addBtn&&!info.querySelector('.buy')){
          const b=el('button','buy','Buy now');
          b.onclick=()=>{addBtn.click();setTimeout(()=>{location.href='./#cart'},250)};
          addBtn.after(b);clearInterval(t);
        }
      },300);
      setTimeout(()=>clearInterval(t),5000);
    }
    // footer
    const f=el('div');f.id='foot';
    const a1=el('a','','Home');a1.href='./';
    const a2=el('a','','Cart');a2.href='./#cart';
    f.append(el('b','','SabKuchKart'),el('div','','Electronics, fashion, grocery and more.'),a1,a2,el('div','','© '+new Date().getFullYear()+' SabKuchKart'));
    const host=document.querySelector('main')||document.body;
    host.append(f);
  }).catch(()=>{});
})();

/* ---- Version 5: more photos per product (gallery.json) ---- */
(function(){
  if(!document.getElementById('box'))return;
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const css=document.createElement('style');
  css.textContent=`
  .thumbs{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px}
  .thumbs button{width:64px;height:64px;padding:3px !important;border-radius:14px !important;background:#fff !important;border:2px solid transparent !important;box-shadow:0 2px 8px #0002 !important;cursor:pointer}
  .thumbs button.on{border-color:#5b5bf0 !important}
  .thumbs img{width:100%;height:100%;object-fit:contain;border-radius:10px;cursor:pointer}
  #box>.pic{flex-direction:column}
  `;
  document.head.append(css);
  const id=Number(new URLSearchParams(location.search).get('id'));
  Promise.all([fetch('products.json').then(r=>r.json()),fetch('gallery.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([all,gal])=>{
    const extra=gal[id];if(!extra||!extra.length)return;
    const t=setInterval(()=>{
      const pic=document.querySelector('#box>.pic'),main=pic&&pic.querySelector('img');
      if(!main||pic.querySelector('.thumbs'))return;
      clearInterval(t);
      const first=main.getAttribute('src');
      const list=[first,...extra.map(x=>x.replace(/^\//,''))];
      const row=el('div','thumbs');
      list.forEach((src,i)=>{
        const b=el('button');b.type='button';if(i===0)b.className='on';
        const im=el('img');im.src=src;im.alt='Photo '+(i+1);b.append(im);
        b.onclick=()=>{main.src=src;row.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on')};
        row.append(b);
      });
      pic.append(row);
    },300);
    setTimeout(()=>clearInterval(t),6000);
  }).catch(()=>{});
})();

/* ---- Version 6: Liquid glass side menu (tap to open), jelly press, pointer sheen ---- */
(function(){
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const spring='cubic-bezier(.34,1.56,.64,1)';
  const css=document.createElement('style');
  css.textContent=`
  body{padding-bottom:30px !important}
  @media (max-width:700px){#dock{top:150px !important}#set{top:150px !important}}
  #theme{display:none !important}
  #top{bottom:18px !important;right:16px !important}
  #dock{position:fixed;left:0;top:92px;z-index:12;width:68px;padding:4px 4px 4px 2px;border-radius:0 34px 34px 0;display:flex;flex-direction:column-reverse;
    background:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.22));
    -webkit-backdrop-filter:blur(22px) saturate(190%);backdrop-filter:blur(22px) saturate(190%);
    border:1px solid rgba(255,255,255,.8);
    box-shadow:0 14px 40px rgba(60,60,140,.25),inset 0 1px 1px #fff,inset 0 -10px 18px rgba(255,255,255,.18);
    animation:dockin .8s ${spring} backwards .3s}
  @keyframes dockin{from{translate:-90px 0;opacity:0}}
  #dock .items{display:flex;flex-direction:column;max-height:0;opacity:0;overflow:hidden;transition:max-height .55s ${spring},opacity .3s}
  #dock.open .items{max-height:340px;opacity:1}
  #dock button.dk{position:relative;z-index:1;background:none !important;border:0 !important;box-shadow:none !important;color:#14142b !important;
    width:60px;height:56px;flex:none;border-radius:30px !important;padding:0 !important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:700 11px Arial,sans-serif;-webkit-tap-highlight-color:transparent}
  #dock button.dk b{font-size:21px;line-height:1;transition:scale .35s ${spring},rotate .45s ${spring}}
  #dock button.dk.press b{scale:1.3}
  #dock .tg{height:48px !important}#dock .tg b{font-size:24px !important}
  #dock .lens{position:absolute;left:4px;top:0;width:60px;height:56px;border-radius:30px;pointer-events:none;opacity:0;
    background:linear-gradient(160deg,rgba(255,255,255,.85),rgba(255,255,255,.25) 60%,rgba(255,255,255,.55));
    -webkit-backdrop-filter:blur(3px) saturate(220%) brightness(1.08);backdrop-filter:blur(3px) saturate(220%) brightness(1.08);
    border:1px solid #fff;box-shadow:0 8px 22px rgba(80,80,200,.3),inset 0 2px 3px #fff,inset 0 -6px 12px rgba(120,120,255,.18);
    transition:translate .55s ${spring},opacity .25s,scale .35s ${spring}}
  #dock .lens.on{opacity:1}
  #dock .lens.press{scale:1.18 1.18}
  #dock .lens.stretch{animation:stretch .55s ease}
  @keyframes stretch{40%{transform:scale(.86,1.28)}70%{transform:scale(1.08,.94)}}
  #dock .badge{position:absolute;top:4px;right:6px;min-width:18px;height:18px;border-radius:9px;background:#e0245e;color:#fff;font:700 11px/18px Arial,sans-serif;text-align:center;padding:0 5px}
  html[data-theme=dark] #dock{background:linear-gradient(135deg,rgba(70,76,130,.6),rgba(30,34,70,.45));border-color:rgba(255,255,255,.25)}
  html[data-theme=dark] #dock button.dk{color:#eceefb !important}
  html[data-theme=dark] #dock .lens{background:linear-gradient(160deg,rgba(255,255,255,.35),rgba(255,255,255,.08) 60%,rgba(255,255,255,.2))}
  button:not(.heart):not(.dk){transition:transform .4s ${spring},filter .2s}
  button:not(.heart):not(.dk):active{scale:1 !important;transform:scale(1.08,.9)}
  @keyframes jelly{30%{transform:scale(1.1,.9)}55%{transform:scale(.95,1.06)}80%{transform:scale(1.03,.98)}}
  .cat:hover{animation:jelly .6s ease !important}
  .card,.cat,.hero,.info,#box>.pic{--mx:50%;--my:0%}
  .card::before,.cat::before,.hero::before,.info::before,#box>.pic::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;
    background:radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.75),rgba(255,255,255,0) 55%);mix-blend-mode:soft-light}
  .card:hover::before,.cat:hover::before,.hero:hover::before,.info:hover::before,#box>.pic:hover::before{opacity:1}
  .cat,.info,#box>.pic{position:relative}
  @media (prefers-reduced-motion:reduce){#dock,#dock .lens,#dock b,#dock .items{animation:none !important;transition:none !important}}
  `;
  document.head.append(css);

  document.addEventListener('pointermove',e=>{
    const t=e.target.closest&&e.target.closest('.card,.cat,.hero,.info,#box>.pic');
    if(!t)return;const r=t.getBoundingClientRect();
    t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px');
  });

  const dock=el('nav');dock.id='dock';
  const lens=el('div','lens');
  const box=el('div','items');
  dock.append(lens,box);
  const close=()=>{dock.classList.remove('open');lens.classList.remove('on');tg.querySelector('b').textContent='❯'};
  const mk=(icon,label,fn,stay)=>{const b=el('button','dk');b.type='button';b.append(el('b','',icon),el('span','',label));b.onclick=()=>{fn();if(!stay)setTimeout(close,250)};box.append(b);return b};
  const home=mk('🏠','Home',()=>{if($('grid'))scrollTo({top:0,behavior:'smooth'});else location.href='./'});
  const cartB=mk('🛒','Cart',()=>{if($('open'))$('open').click();else location.href='./#cart'});
  const wish=mk('♥','Wishlist',()=>{const w=document.querySelector('.tools button');if(w)w.click();else location.href='./'});
  const theme=mk('🌙','Mode',()=>{const t=$('theme');if(t)t.click()},true);
  const setB=mk('⚙️','Settings',()=>{window.skkSettings&&window.skkSettings()},true);
  const badge=el('i','badge');badge.style.display='none';cartB.append(badge);
  const tg=el('button','dk tg');tg.type='button';tg.setAttribute('aria-label','Menu');tg.append(el('b','','❯'));
  tg.onclick=()=>{const o=dock.classList.toggle('open');tg.querySelector('b').textContent=o?'❮':'❯';if(!o)lens.classList.remove('on')};
  dock.append(tg);
  document.body.append(dock);
  document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))close()});

  const items=[home,cartB,wish,theme,setB,tg];
  const moveTo=b=>{
    const d=dock.getBoundingClientRect(),r=b.getBoundingClientRect();
    lens.style.translate='0 '+(r.top-d.top-1)+'px';
    lens.classList.remove('stretch');void lens.offsetWidth;lens.classList.add('stretch');
    lens.classList.add('on');
  };
  items.forEach(b=>{
    b.addEventListener('pointerenter',()=>moveTo(b));
    b.addEventListener('pointerdown',()=>{moveTo(b);b.classList.add('press');lens.classList.add('press')});
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{b.classList.remove('press');lens.classList.remove('press')}));
  });
  dock.addEventListener('pointerleave',()=>lens.classList.remove('on'));

  const upd=()=>{
    let n=0;try{n=(JSON.parse(localStorage.getItem('cart'))||[]).reduce((s,x)=>s+((x[1]&&x[1].qty)||0),0)}catch(e){}
    badge.textContent=n;badge.style.display=n?'block':'none';
    const dark=document.documentElement.getAttribute('data-theme')==='dark';
    theme.querySelector('b').textContent=dark?'☀️':'🌙';
  };
  setInterval(upd,600);upd();
})();

/* ---- Version 7: Settings panel ---- */
(function(){
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const spring='cubic-bezier(.34,1.56,.64,1)';
  const K='skkset';
  let S={size:1,hue:0,anim:true,compact:false};
  try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
  const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
  const st=document.createElement('style');document.head.append(st);
  const apply=()=>{
    st.textContent=`
    body{zoom:${S.size}}
    header a,.card>button,.hero button,#cart button,.info button{filter:hue-rotate(${S.hue}deg)}
    ${S.anim?'':'*,*::before,*::after{animation:none !important;transition:none !important}'}
    ${S.compact?'#grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr)) !important}':''}
    #set{position:fixed;left:80px;top:92px;z-index:13;width:270px;max-width:calc(100vw - 92px);padding:14px;border-radius:26px;
      background:linear-gradient(135deg,rgba(255,255,255,.7),rgba(255,255,255,.35));
      -webkit-backdrop-filter:blur(24px) saturate(190%);backdrop-filter:blur(24px) saturate(190%);
      border:1px solid rgba(255,255,255,.85);box-shadow:0 18px 50px rgba(60,60,140,.3),inset 0 1px 1px #fff;color:#14142b;font:14px Arial,sans-serif;
      transform-origin:left top;transition:transform .5s ${spring},opacity .25s;transform:scale(.4);opacity:0;pointer-events:none}
    #set.open{transform:scale(1);opacity:1;pointer-events:auto}
    #set h3{margin:0 0 10px;font-size:16px}
    #set .row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0}
    #set .row button{border:0;border-radius:16px;padding:7px 12px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.7) !important;color:#14142b !important;box-shadow:inset 0 1px 1px #fff,0 2px 8px #0002 !important}
    #set .row button.sw{background:var(--c) !important}
    #set .sw{display:inline-block;margin-left:3px;width:26px;height:26px;border-radius:50%;padding:0 !important;border:2px solid #fff !important}
    #set .row button.tgl{width:46px;height:26px;border-radius:14px !important;position:relative;padding:0 !important;background:#c9cbe0 !important;transition:background .3s}
    #set .tgl::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .35s ${spring};box-shadow:0 1px 4px #0004}
    #set .row button.tgl.on{background:#6c5ce7 !important}#set .tgl.on::after{left:23px}
    #set .reset{width:100%;margin-top:4px;border:0;border-radius:16px;padding:9px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.7) !important;color:#c0224f !important;box-shadow:inset 0 1px 1px #fff,0 2px 8px #0002 !important}
    html[data-theme=dark] #set{background:linear-gradient(135deg,rgba(70,76,130,.75),rgba(30,34,70,.6));border-color:rgba(255,255,255,.25);color:#eceefb}
    html[data-theme=dark] #set .row button:not(.sw):not(.tgl),html[data-theme=dark] #set .reset{background:rgba(255,255,255,.15) !important;color:#eceefb !important}
    `;
  };
  apply();
  const p=el('div');p.id='set';
  p.append(el('h3','','⚙️ Settings'));
  const row=(label,...kids)=>{const r=el('div','row');r.append(el('span','',label),...kids);p.append(r);return r};
  const dark=el('button','tgl');dark.onclick=()=>{const t=document.getElementById('theme');if(t)t.click();setTimeout(sync,60)};
  row('Dark mode',dark);
  const mn=el('button','','A−'),pl=el('button','','A+'),sz=el('span','');
  const setSize=v=>{S.size=Math.min(1.3,Math.max(.8,Math.round(v*10)/10));sz.textContent=Math.round(S.size*100)+'%';save();apply()};
  mn.onclick=()=>setSize(S.size-.1);pl.onclick=()=>setSize(S.size+.1);
  row('Page size',mn,sz,pl);
  const sw=el('span');
  [[0,'#6c5ce7'],[140,'#1fb86b'],[200,'#18a7d8'],[-50,'#e0449b'],[40,'#f08a24']].forEach(([h,c])=>{
    const b=el('button','sw');b.style.setProperty('--c',c);b.setAttribute('aria-label','Colour');b.onclick=()=>{S.hue=h;save();apply()};sw.append(b)});
  row('Colour',sw);
  const an=el('button','tgl');an.onclick=()=>{S.anim=!S.anim;save();apply();sync()};
  row('Animations',an);
  const cp=el('button','tgl');cp.onclick=()=>{S.compact=!S.compact;save();apply();sync()};
  row('Small cards',cp);
  const cw=el('button','','Clear wishlist');cw.onclick=()=>{try{localStorage.removeItem('wish')}catch(e){}location.reload()};
  const cr=el('button','','Clear recent');cr.onclick=()=>{try{localStorage.removeItem('recent')}catch(e){}location.reload()};
  row('',cw,cr);
  const rs=el('button','reset','Reset settings');rs.onclick=()=>{S={size:1,hue:0,anim:true,compact:false};save();apply();sync();setSize(1)};
  p.append(rs);
  document.body.append(p);
  function sync(){
    dark.classList.toggle('on',document.documentElement.getAttribute('data-theme')==='dark');
    an.classList.toggle('on',S.anim);cp.classList.toggle('on',S.compact);sz.textContent=Math.round(S.size*100)+'%';
  }
  sync();setInterval(sync,700);
  window.skkSettings=()=>{p.classList.toggle('open');sync()};
  document.addEventListener('pointerdown',e=>{
    const d=document.getElementById('dock');
    if(!p.contains(e.target)&&!(d&&d.contains(e.target)))p.classList.remove('open');
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')p.classList.remove('open')});
})();

/* ---- Version 8: iOS-style clear liquid glass (edge light + real refraction in Chrome) ---- */
(function(){
  const spring='cubic-bezier(.34,1.56,.64,1)';
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:absolute;pointer-events:none';
  svg.innerHTML='<filter id="skk-liquid" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .018" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.append(svg);
  const chrome=!!window.chrome&&!/Firefox/.test(navigator.userAgent);
  const st=document.createElement('style');
  st.textContent=`
  #dock{background:linear-gradient(145deg,rgba(255,255,255,.34),rgba(255,255,255,.10) 55%,rgba(255,255,255,.26)) !important;
    -webkit-backdrop-filter:blur(14px) saturate(200%) brightness(1.06);backdrop-filter:blur(14px) saturate(200%) brightness(1.06);
    border:0 !important;
    box-shadow:0 18px 44px rgba(40,40,110,.28),0 2px 6px rgba(40,40,110,.12),
      inset 0 0 0 1px rgba(255,255,255,.55),inset 3px 4px 8px -2px rgba(255,255,255,.9),inset -3px -4px 9px -3px rgba(255,255,255,.55),inset 0 0 24px rgba(255,255,255,.18) !important}
  #dock .lens{background:linear-gradient(155deg,rgba(255,255,255,.7),rgba(255,255,255,.12) 50%,rgba(255,255,255,.4)) !important;
    border:0 !important;
    box-shadow:0 10px 26px rgba(70,70,190,.3),inset 0 0 0 1px rgba(255,255,255,.8),inset 2px 3px 6px rgba(255,255,255,.95),inset -2px -4px 8px rgba(130,130,255,.25) !important}
  #set{background:linear-gradient(145deg,rgba(255,255,255,.5),rgba(255,255,255,.2)) !important;border:0 !important;
    box-shadow:0 22px 56px rgba(40,40,110,.3),inset 0 0 0 1px rgba(255,255,255,.6),inset 3px 4px 10px -3px #fff,inset -3px -4px 10px -4px rgba(255,255,255,.6) !important}
  #dock button.dk{text-shadow:0 1px 6px rgba(255,255,255,.7)}
  html[data-theme=dark] #dock{background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.04) 55%,rgba(255,255,255,.12)) !important;
    box-shadow:0 18px 44px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.28),inset 3px 4px 8px -2px rgba(255,255,255,.4),inset -3px -4px 9px -3px rgba(255,255,255,.2) !important}
  html[data-theme=dark] #dock button.dk{text-shadow:none}
  ${chrome?`#dock .lens{-webkit-backdrop-filter:blur(2px) url(#skk-liquid) saturate(230%) brightness(1.1);backdrop-filter:blur(2px) url(#skk-liquid) saturate(230%) brightness(1.1)}`:''}
  /* glass cards get the same bright rim */
  .card,.cat,.hero,.info{box-shadow:0 10px 30px rgba(60,60,140,.14),inset 0 0 0 1px rgba(255,255,255,.55),inset 2px 3px 6px -2px rgba(255,255,255,.95),inset -2px -3px 8px -3px rgba(255,255,255,.5) !important}
  html[data-theme=dark] .card,html[data-theme=dark] .cat,html[data-theme=dark] .hero,html[data-theme=dark] .info{box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.2),inset 2px 3px 6px -2px rgba(255,255,255,.3) !important}
  `;
  document.head.append(st);
})();
