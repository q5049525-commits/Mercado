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
    [['','Sort: Default'],['low','Price: Low to High'],['high','Price: High to Low'],['az','Name: A to Z']]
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
      products.sort((a,b)=>v==='low'?a.price-b.price:v==='high'?b.price-a.price:v==='az'?a.name.localeCompare(b.name):a.id-b.id);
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
