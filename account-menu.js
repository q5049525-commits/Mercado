/* Mercado - iOS-style liquid-glass bar with a sliding glass lens
   (Home, Cart, Wishlist, Mode, Settings, Account). Replaces the old account-menu.js.
   Needs this line in index.html and product.html:  <script src="account-menu.js" defer></script> */
(function () {
  const K = 'mercado_user';
  const get = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
  const put = u => { try { localStorage.setItem(K, JSON.stringify(u)); } catch (e) {} };
  const wl = () => { try { return JSON.parse(localStorage.getItem('wishlist')) || []; } catch (e) { return []; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
    .mk-bar{position:fixed;top:12px;right:16px;z-index:9998;display:flex;gap:10px;align-items:center;font-family:system-ui,Arial,sans-serif}
    .mk-bar .mk-c{all:unset;box-sizing:border-box;position:relative;width:46px;height:46px;border-radius:50% !important;display:grid;place-items:center;cursor:pointer;border:1px solid rgba(255,255,255,.6) !important;
      color:#14213d !important;background:linear-gradient(145deg,rgba(255,255,255,.5),rgba(255,255,255,.14)) !important;
      backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);
      box-shadow:0 8px 24px rgba(20,33,61,.22),inset 0 1px 1px rgba(255,255,255,.9),inset 0 -6px 12px rgba(255,255,255,.12);
      transition:transform .2s cubic-bezier(.3,1.6,.5,1),box-shadow .2s ease;text-decoration:none;padding:0}
    .mk-c::after{content:'';position:absolute;top:3px;left:8px;right:8px;height:45%;border-radius:50%;background:linear-gradient(rgba(255,255,255,.65),rgba(255,255,255,0));pointer-events:none}
    .mk-bar .mk-c:hover{transform:translateY(-3px) scale(1.1);box-shadow:0 14px 30px rgba(20,33,61,.3),inset 0 1px 1px #fff}
    .mk-c svg{width:22px;height:22px;display:block;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .mk-c .mk-tip{position:absolute;top:54px;left:50%;transform:translateX(-50%);background:rgba(20,33,61,.9);color:#fff;font-size:12px;
      padding:4px 9px;border-radius:8px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}
    .mk-c:hover .mk-tip{opacity:1}
    .mk-badge{position:absolute;bottom:-3px;right:-3px;z-index:2;min-width:18px;height:18px;border-radius:9px;background:#e63946;color:#fff;font-size:11px;
      display:grid;place-items:center;padding:0 4px;font-weight:700}
    .mk-av{font-weight:700;font-size:16px;position:relative;z-index:1}
    .mk-c svg{position:relative;z-index:1}
    .mk-acc{position:relative}
    .mk-menu{display:none;position:absolute;right:0;top:56px;width:220px;background:linear-gradient(145deg,rgba(255,255,255,.6),rgba(255,255,255,.22));backdrop-filter:blur(26px) saturate(190%);
      -webkit-backdrop-filter:blur(26px) saturate(190%);border:1px solid rgba(255,255,255,.75);color:#14213d;border-radius:20px;padding:6px;box-shadow:0 18px 46px rgba(20,33,61,.3),inset 0 1px 1px rgba(255,255,255,.95);overflow:hidden}
    .mk-acc.open .mk-menu{display:block}
    .mk-menu div{padding:12px 16px;font-size:14px;cursor:pointer;border-radius:14px}
    .mk-menu div:hover{background:rgba(255,255,255,.55)}
    .mk-menu .mk-hd{cursor:default;font-weight:600;border-bottom:1px solid rgba(0,0,0,.08)}
    .mk-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);backdrop-filter:blur(6px);z-index:9999;display:grid;place-items:center;font-family:system-ui,Arial,sans-serif}
    .mk-card{background:linear-gradient(145deg,rgba(255,255,255,.78),rgba(255,255,255,.45));backdrop-filter:blur(26px) saturate(190%);-webkit-backdrop-filter:blur(26px) saturate(190%);color:#111;box-sizing:border-box;width:min(92vw,420px);max-height:86vh;overflow:auto;border-radius:20px;padding:22px;
      border:1px solid rgba(255,255,255,.8);box-shadow:0 20px 60px rgba(0,0,0,.35)}
    .mk-card h3{margin:0 0 14px}
    .mk-card label{display:block;font-size:13px;margin:10px 0 4px;color:#555}
    .mk-card input,.mk-card textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #ccc;border-radius:10px;font:inherit}
    .mk-row{display:flex;gap:10px;margin-top:16px}
    .mk-row button{flex:1;padding:10px;border-radius:999px;border:0;cursor:pointer;font-size:14px;background:#febd69}
    .mk-row button.g{background:#eee}
    .mk-item{padding:8px 0;border-bottom:1px solid #eee}
    html.mk-dark{filter:invert(1) hue-rotate(180deg)} html.mk-dark img,html.mk-dark video{filter:invert(1) hue-rotate(180deg)}
    .mk-hide{display:none !important}
    .mk-sel{position:relative;display:inline-block;vertical-align:middle}
    .mk-sel .mk-selb{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:14px 22px;border-radius:999px;
      font:inherit;font-weight:600;color:#14213d;background:linear-gradient(145deg,rgba(255,255,255,.65),rgba(255,255,255,.22));
      border:1px solid rgba(255,255,255,.75);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);
      box-shadow:0 8px 22px rgba(20,33,61,.18),inset 0 1px 1px rgba(255,255,255,.95);transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
    .mk-sel .mk-selb:hover{transform:translateY(-2px)}
    .mk-sel .mk-selb::after{content:'';width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s}
    .mk-sel.open .mk-selb::after{transform:rotate(225deg)}
    .mk-sel .mk-sell{display:none;position:absolute;left:0;top:calc(100% + 8px);min-width:100%;z-index:9990;padding:6px;border-radius:20px;
      background:linear-gradient(145deg,rgba(255,255,255,.68),rgba(255,255,255,.3));backdrop-filter:blur(26px) saturate(190%);-webkit-backdrop-filter:blur(26px) saturate(190%);
      border:1px solid rgba(255,255,255,.8);box-shadow:0 18px 46px rgba(20,33,61,.3),inset 0 1px 1px rgba(255,255,255,.95);color:#14213d;
      animation:mkPop .18s ease both;max-height:60vh;overflow:auto}
    .mk-sel.open .mk-sell{display:block}
    .mk-sel .mk-sell div{padding:11px 18px;border-radius:14px;cursor:pointer;white-space:nowrap;font:inherit;font-size:15px}
    .mk-sel .mk-sell div:hover{background:rgba(255,255,255,.6)}
    .mk-sel .mk-sell div.on{background:rgba(255,255,255,.8);font-weight:700}
    @keyframes mkPop{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:no-preference){
      html{scroll-behavior:smooth}
      @keyframes mkIn{from{opacity:0}to{opacity:1}}
      body{animation:mkIn .5s ease both}
      body.mk-leave{opacity:0 !important;transition:opacity .22s ease}
    }
    html body .mk-cta{background:linear-gradient(145deg,rgba(255,196,120,.85),rgba(255,160,60,.45)) !important;color:#14213d !important;
      border:1px solid rgba(255,255,255,.75) !important;backdrop-filter:blur(16px) saturate(180%) !important;-webkit-backdrop-filter:blur(16px) saturate(180%) !important;
      box-shadow:0 8px 22px rgba(231,118,0,.28),inset 0 1px 1px rgba(255,255,255,.95),inset 0 -6px 12px rgba(255,255,255,.18) !important;
      text-shadow:none !important;font-weight:700 !important;border-radius:999px !important;transition:transform .2s cubic-bezier(.3,1.6,.5,1) !important}
    html body .mk-cta:hover{transform:translateY(-2px) scale(1.03) !important}
    @media (max-width:900px){
      html body .mk-bar{top:auto !important;right:auto !important;left:50% !important;bottom:calc(12px + env(safe-area-inset-bottom)) !important;transform:translateX(-50%);
        gap:8px !important;padding:8px 10px;border-radius:999px;background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(255,255,255,.2));
        backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,.7);
        box-shadow:0 10px 34px rgba(20,33,61,.3),inset 0 1px 1px rgba(255,255,255,.9)}
      .mk-bar .mk-tip{display:none}
      .mk-bar .mk-menu{top:auto;bottom:58px;right:-40px}
      body{padding-bottom:96px !important}
    }

    html body .mk-bar{gap:2px !important;padding:6px 8px !important;border-radius:999px !important;top:12px;right:16px;
      background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(255,255,255,.16)) !important;
      backdrop-filter:blur(26px) saturate(190%);-webkit-backdrop-filter:blur(26px) saturate(190%);
      border:1px solid rgba(255,255,255,.8) !important;box-shadow:0 14px 38px rgba(20,33,61,.28),inset 0 1px 1px rgba(255,255,255,.95) !important}
    html body .mk-bar .mk-c{width:60px !important;height:54px !important;border-radius:999px !important;background:transparent !important;border:0 !important;
      box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;display:flex !important;flex-direction:column;
      align-items:center;justify-content:center;gap:3px;color:#14213d !important;z-index:1;transform:none !important;
      transition:color .25s ease !important;-webkit-tap-highlight-color:transparent}
    html body .mk-bar .mk-c::after{display:none !important}
    html body .mk-bar .mk-c:hover{transform:none !important;box-shadow:none !important}
    .mk-bar .mk-c svg{width:22px;height:22px;transition:transform .4s cubic-bezier(.3,1.6,.5,1)}
    html body .mk-bar .mk-c.on{color:#0a84ff !important}
    .mk-bar .mk-c.on svg{transform:scale(1.18)}
    .mk-lab{font-size:10px;font-weight:600;line-height:1;position:relative;z-index:1;letter-spacing:.2px}
    .mk-lens{position:absolute;top:5px;bottom:5px;left:0;width:60px;border-radius:999px;z-index:0;pointer-events:none;
      background:radial-gradient(130% 150% at 30% 0%,rgba(255,255,255,.95),rgba(255,255,255,.42));border:1px solid rgba(255,255,255,.95);
      box-shadow:0 4px 14px rgba(20,33,61,.22),inset 0 2px 3px #fff,inset 0 -3px 8px rgba(120,150,255,.28);
      backdrop-filter:blur(3px) saturate(220%) brightness(1.08);-webkit-backdrop-filter:blur(3px) saturate(220%) brightness(1.08);
      transition:translate .55s cubic-bezier(.3,1.35,.45,1),width .55s cubic-bezier(.3,1.35,.45,1),scale .28s ease}
    .mk-lens.sq{scale:1.16 .88}
    .mk-bar .mk-tip{display:none !important}
    .mk-bar .mk-badge{top:3px !important;bottom:auto !important;right:11px !important;min-width:16px !important;height:16px !important;font-size:10px !important;padding:0 3px !important;line-height:1}
    .mk-menu{z-index:5}
    @media (min-width:901px){html body .mk-bar .mk-menu{top:72px !important;bottom:auto !important}}
    @media (max-width:900px){
      html body .mk-bar{gap:0 !important;padding:6px !important}
      html body .mk-bar .mk-c{width:52px !important;height:52px !important}
      html body .mk-bar .mk-menu{top:auto !important;bottom:68px !important;right:-30px !important}
    }

    .mk-bar{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}
    .mk-bar a,.mk-bar img,.mk-bar svg{-webkit-user-drag:none}
    .mk-lens.drag{transition:translate .09s linear,width .3s ease,scale .28s ease !important}
    .mk-bar.hold .mk-lens{scale:1.3 1.5;background:radial-gradient(130% 150% at 30% 0%,rgba(255,255,255,.7),rgba(255,255,255,.22));
      box-shadow:0 10px 26px rgba(20,33,61,.32),inset 0 2px 4px #fff,inset 0 -4px 10px rgba(120,150,255,.35)}
    .mk-bar.hold .mk-c.on svg{transform:scale(1.4) translateY(-1px)}
    .mk-bar.hold .mk-c.on .mk-lab{transform:scale(1.18)}
    .mk-lab{transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
    html body .mk-card button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font:inherit;-webkit-tap-highlight-color:transparent}
    html body .mk-card .mk-row button{flex:1;padding:12px !important;border-radius:999px !important;font-size:14px;font-weight:600;color:#14213d !important;
      background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.4)) !important;border:1px solid rgba(255,255,255,.9) !important;
      box-shadow:0 6px 16px rgba(20,33,61,.15),inset 0 1px 1px #fff !important}
    html body .mk-card .mk-row button:not(.g){background:linear-gradient(145deg,rgba(255,196,120,.95),rgba(255,160,60,.55)) !important}
    html body .mk-card [data-c]{width:28px !important;height:28px !important;border-radius:50% !important;display:inline-grid;place-items:center;color:#14213d !important;
      background:rgba(255,255,255,.85) !important;border:1px solid rgba(255,255,255,.95) !important;box-shadow:0 2px 6px rgba(20,33,61,.15) !important;font-size:16px;line-height:1}
    html body .mk-card [data-c="x"]{background:transparent !important;border:0 !important;box-shadow:none !important;font-size:20px;width:26px !important}

    .mk-rev{max-width:860px;margin:28px auto;padding:22px;border-radius:24px;box-sizing:border-box;color:#14213d;font-family:system-ui,Arial,sans-serif;
      background:linear-gradient(145deg,rgba(255,255,255,.7),rgba(255,255,255,.35));backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);
      border:1px solid rgba(255,255,255,.85);box-shadow:0 14px 40px rgba(20,33,61,.18),inset 0 1px 1px #fff}
    .mk-rev h2{margin:0 0 6px;font-size:22px}
    .mk-rev .mk-avg{font-size:18px;margin-bottom:14px}
    .mk-rev .mk-avg b{color:#f5a623}
    .mk-rev .mk-avg span{font-size:14px;color:#555}
    .mk-stars{display:inline-flex;gap:4px;font-size:28px;color:#f5a623;cursor:pointer;user-select:none}
    .mk-stars span{transition:transform .15s cubic-bezier(.3,1.6,.5,1)} .mk-stars span:hover{transform:scale(1.25)}
    .mk-rev textarea,.mk-card input.mk-fld{width:100%;box-sizing:border-box;padding:12px;border:1px solid rgba(0,0,0,.15);border-radius:14px;font:inherit;background:rgba(255,255,255,.75);color:#111;margin-top:8px}
    html body .mk-rev button,html body .mk-card .mk-tab{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font:inherit;font-weight:600;padding:11px 20px !important;border-radius:999px !important;color:#14213d !important;
      background:linear-gradient(145deg,rgba(255,196,120,.95),rgba(255,160,60,.55)) !important;border:1px solid rgba(255,255,255,.9) !important;box-shadow:0 6px 16px rgba(20,33,61,.15),inset 0 1px 1px #fff !important;-webkit-tap-highlight-color:transparent}
    html body .mk-rev button.g{background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.4)) !important}
    .mk-rev .mk-btns{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap}
    .mkrvw{padding:14px 0;border-top:1px solid rgba(0,0,0,.08)}
    .mkrvw .mk-who{display:flex;align-items:center;gap:10px;font-weight:600}
    .mkrvw .mk-ava{width:32px;height:32px;border-radius:50%;background:linear-gradient(145deg,#ffd08a,#f59f3a);display:grid;place-items:center;color:#14213d;font-weight:700}
    .mkrvw .mk-stx{color:#f5a623;letter-spacing:1px} .mkrvw .mk-dt{font-size:12px;color:#777;font-weight:400}
    .mkrvw p{margin:6px 0 0;white-space:pre-wrap;word-break:break-word}
    .mk-note{font-size:12px;color:#777;margin-top:10px}
    .mk-msg{font-size:13px;color:#d62839;min-height:18px;margin-top:8px}
    .mk-tabs{display:flex;gap:10px;margin-bottom:12px}
    html body .mk-card .mk-tab{flex:1;background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.4)) !important}
    html body .mk-card .mk-tab.on{background:linear-gradient(145deg,rgba(255,196,120,.95),rgba(255,160,60,.55)) !important}

    .mk-bar.liq .mk-lens{background:radial-gradient(130% 150% at 28% 0%,rgba(255,255,255,.5),rgba(255,255,255,.08) 70%);
      box-shadow:0 6px 18px rgba(20,33,61,.22),inset 0 0 0 1px rgba(255,255,255,.85),inset 3px 3px 7px rgba(255,255,255,.75),inset -3px -4px 9px rgba(120,150,255,.32)}
    .mk-bar.liq.hold .mk-lens{background:radial-gradient(130% 150% at 28% 0%,rgba(255,255,255,.38),rgba(255,255,255,.03) 70%);
      box-shadow:0 12px 30px rgba(20,33,61,.3),inset 0 0 0 1.5px rgba(255,255,255,.95),inset 4px 4px 9px rgba(255,255,255,.8),inset -4px -5px 11px rgba(120,150,255,.4)}

    .mk-lens{top:3px !important;bottom:3px !important}
    .mk-bar.liq .mk-lens{scale:1.06 1.04;background:radial-gradient(130% 150% at 28% 0%,rgba(255,255,255,.42),rgba(255,255,255,.06) 70%);
      box-shadow:0 12px 28px rgba(20,33,61,.28),inset 0 0 0 2px rgba(255,255,255,.9),inset 7px 7px 14px rgba(255,255,255,.8),inset -6px -8px 16px rgba(110,140,255,.42),inset 0 -2px 3px rgba(255,255,255,.5)}
    .mk-bar.liq.hold .mk-lens{scale:1.34 1.55;box-shadow:0 18px 40px rgba(20,33,61,.36),inset 0 0 0 2.5px rgba(255,255,255,.95),inset 9px 9px 18px rgba(255,255,255,.85),inset -8px -10px 20px rgba(110,140,255,.5),inset 0 -3px 4px rgba(255,255,255,.6)}
    .mk-lens::before{content:'';position:absolute;left:14%;right:14%;top:4px;height:34%;border-radius:50%;pointer-events:none;
      background:linear-gradient(rgba(255,255,255,.85),rgba(255,255,255,0))}
    .mk-lens::after{content:'';position:absolute;left:22%;right:22%;bottom:3px;height:16%;border-radius:50%;pointer-events:none;
      background:linear-gradient(rgba(255,255,255,0),rgba(175,195,255,.55))}
    html body .mk-bar{border-width:1.5px !important;box-shadow:0 16px 40px rgba(20,33,61,.3),inset 0 2px 2px rgba(255,255,255,.95),inset 0 -3px 6px rgba(120,150,255,.22) !important}

    .mk-row .mk-fld{flex:2;margin:0;padding:10px 12px;box-sizing:border-box;border:1px solid rgba(0,0,0,.15);border-radius:999px;font:inherit;background:rgba(255,255,255,.75);color:#111;min-width:0}
    .mk-ord{padding:12px 0;border-top:1px solid rgba(0,0,0,.08)}
    .mk-tl{display:flex;margin:12px 0 4px}
    .mk-s{flex:1;text-align:center;font-size:10px;position:relative;color:#888;line-height:1.2;padding:0 1px}
    .mk-s i{display:block;width:12px;height:12px;border-radius:50%;background:#ccd;margin:0 auto 5px;position:relative;z-index:1}
    .mk-s::after{content:'';position:absolute;top:5px;left:50%;width:100%;height:2px;background:#ccd}
    .mk-s:last-child::after{display:none}
    .mk-s.on{color:#14213d;font-weight:600} .mk-s.on i{background:#0a84ff;box-shadow:0 0 0 3px rgba(10,132,255,.25)} .mk-s.on::after{background:#0a84ff}
    html body .mk-card .mk-ob{padding:8px 14px !important;border-radius:999px !important;font-size:13px;font-weight:600;color:#14213d !important;
      background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.4)) !important;border:1px solid rgba(255,255,255,.9) !important;box-shadow:0 4px 12px rgba(20,33,61,.15) !important}
    html body .mk-card .mk-ob.red{color:#c1121f !important}
    .mk-recsec{max-width:1100px;margin:30px auto;padding:0 16px;box-sizing:border-box;font-family:system-ui,Arial,sans-serif;color:#14213d}
    .mk-recsec h2{margin:0 0 12px;font-size:22px}
    .mk-strip{display:flex;gap:14px;overflow-x:auto;padding:6px 2px 16px;scroll-snap-type:x proximity}
    .mk-rc{flex:0 0 156px;scroll-snap-align:start;text-decoration:none;color:#14213d;border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:6px;
      background:linear-gradient(145deg,rgba(255,255,255,.7),rgba(255,255,255,.35));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
      border:1px solid rgba(255,255,255,.85);box-shadow:0 8px 22px rgba(20,33,61,.14),inset 0 1px 1px #fff;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
    .mk-rc:hover{transform:translateY(-4px)}
    .mk-rc img{width:100%;height:120px;object-fit:contain;border-radius:12px}
    .mk-rc span{font-size:13px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .mk-rc b{font-size:14px}
  `;
  document.head.appendChild(css);
  try { if (localStorage.getItem('mk_dark') === '1') document.documentElement.classList.add('mk-dark'); } catch (e) {}

  const I = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    mode: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    set: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
  };

  const bar = document.createElement('div');
  bar.className = 'mk-bar';
  document.body.appendChild(bar);

  function cartCount() {
    try {
      const arr = JSON.parse(localStorage.getItem('cart')) || [];
      return arr.reduce((n, e) => n + ((Array.isArray(e) ? (e[1] && (e[1].qty || e[1].quantity)) : (e.qty || e.quantity)) || 1), 0);
    } catch (e) { return 0; }
  }


  // iOS-style sliding glass "lens": it swells under your finger, follows it, and snaps to the nearest button
  let lens = null, cur = null, down = false, moved = false, sx = 0, ptype = 'mouse';
  function items() { return Array.from(bar.querySelectorAll('.mk-c')); }
  function nearest(x) {
    let best = null, bd = 1e9;
    items().forEach(el => { const r = el.getBoundingClientRect(); const d = Math.abs(x - (r.left + r.width / 2)); if (d < bd) { bd = d; best = el; } });
    return best;
  }
  function mark(el) { items().forEach(x => x.classList.toggle('on', x === el)); }
  function place(el, squash, instant) {
    if (!lens || !el) return;
    const br = bar.getBoundingClientRect(), r = el.getBoundingClientRect();
    const bw = parseFloat(getComputedStyle(bar).borderLeftWidth) || 0;
    if (instant) lens.style.transition = 'none';
    lens.style.width = r.width + 'px';
    lens.style.translate = (r.left - br.left - bw) + 'px 0';
    mark(el);
    if (instant) { void lens.offsetWidth; lens.style.transition = ''; }
    if (squash) { lens.classList.add('sq'); setTimeout(() => lens.classList.remove('sq'), 280); }
  }
  function follow(x) {
    const list = items(); if (!list.length) return;
    const br = bar.getBoundingClientRect(), bw = parseFloat(getComputedStyle(bar).borderLeftWidth) || 0;
    const w = lens.offsetWidth || list[0].offsetWidth;
    const minL = list[0].getBoundingClientRect().left - br.left - bw;
    const maxL = list[list.length - 1].getBoundingClientRect().right - br.left - bw - w;
    const left = Math.max(minL, Math.min(maxL, x - br.left - bw - w / 2));
    lens.classList.add('drag');
    lens.style.translate = left + 'px 0';
    mark(nearest(x));
  }

  // Real "liquid glass": the lens bends (refracts) the page behind it, like iOS 26.
  // Uses an SVG displacement filter inside backdrop-filter (works in Chrome / Edge / Android Chrome).
  const LIQ = /Chrome\//.test(navigator.userAgent) && !/CriOS|FxiOS|OPiOS/.test(navigator.userAgent);
  let svgF = null;
  function buildLiquid() {
    if (!LIQ || !lens) return;
    const W = lens.offsetWidth, H = lens.offsetHeight;
    if (!W || !H) return;
    const key = W + 'x' + H;
    if (svgF && svgF.dataset.k === key) return;
    const S = 2, cw = Math.round(W * S), ch = Math.round(H * S);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
    const hx = cw / 2, hy = ch / 2, r = Math.min(hx, hy), bezel = r * 1.0;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const px = x + 0.5 - hx, py = y + 0.5 - hy;
      const qx = Math.abs(px) - (hx - r), qy = Math.abs(py) - (hy - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const out = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;   // <0 inside
      const dist = -out;
      let nx = 0, ny = 0;
      if (ox > 0 || oy > 0) { const l = Math.hypot(ox, oy) || 1; nx = (ox / l) * Math.sign(px); ny = (oy / l) * Math.sign(py); }
      else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      let m = 0;
      if (dist > 0) { const t = Math.min(1, dist / bezel); m = Math.pow(1 - t, 1.6); }
      const i = (y * cw + x) * 4;
      d[i] = Math.round(128 - nx * m * 127);       // sample from inside: magnifies the rim
      d[i + 1] = Math.round(128 - ny * m * 127);
      d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const url = c.toDataURL('image/png');
    if (!svgF) {
      svgF = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgF.setAttribute('width', '0'); svgF.setAttribute('height', '0');
      svgF.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
      document.body.appendChild(svgF);
    }
    svgF.dataset.k = key;
    svgF.innerHTML = '<filter id="mk-liq" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '" color-interpolation-filters="sRGB">' +
      '<feImage href="' + url + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="none" result="map"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + Math.round(Math.min(W, H) * 1.5) + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
    bar.classList.add('liq');
    const bf = 'url(#mk-liq) blur(0.6px) saturate(1.9) brightness(1.1)';
    lens.style.setProperty('backdrop-filter', bf, 'important');
    lens.style.setProperty('-webkit-backdrop-filter', bf, 'important');
  }

  function setupLens() {
    lens = document.createElement('div');
    lens.className = 'mk-lens';
    bar.insertBefore(lens, bar.firstChild);
    cur = items()[0];
    items().forEach(el => el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !down) place(el, true); }));
    requestAnimationFrame(() => requestAnimationFrame(() => { place(cur, false, true); buildLiquid(); }));
  }
  bar.addEventListener('pointerdown', e => {
    if (e.button) return;
    down = true; moved = false; sx = e.clientX; ptype = e.pointerType || 'mouse';
    bar.classList.add('hold');
    place(nearest(e.clientX), false);
  });
  bar.addEventListener('pointermove', e => {
    if (!down) return;
    if (Math.abs(e.clientX - sx) > 6) moved = true;
    if (moved) follow(e.clientX);
  });
  function release(e) {
    if (!down) return;
    down = false;
    bar.classList.remove('hold');
    if (lens) lens.classList.remove('drag');
    if (moved) {
      const el = nearest(e.clientX);
      place(el, true);
      if (e.type === 'pointerup' && el) setTimeout(() => el.click(), 0);
    }
    if (ptype !== 'mouse') setTimeout(() => { if (!down) place(cur, true); }, 700);
  }
  bar.addEventListener('dragstart', e => e.preventDefault());
  bar.addEventListener('pointerup', release);
  bar.addEventListener('pointercancel', release);
  bar.addEventListener('pointerleave', e => { if (!down && e.pointerType === 'mouse') place(cur, true); });
  addEventListener('resize', () => { place(cur, false, true); buildLiquid(); });
  addEventListener('load', () => place(cur, false, true));

  function render() {
    const u = get(), name = u.name || '', n = cartCount(), w = wl().length;
    bar.innerHTML = `
      <a class="mk-c" href="./" aria-label="Home">${I.home}<span class="mk-lab">Home</span></a>
      <a class="mk-c" href="./#cart" data-a="cart" aria-label="Cart">${I.cart}${n ? '<span class="mk-badge">' + n + '</span>' : ''}<span class="mk-lab">Cart</span></a>
      <button class="mk-c" data-a="wish" aria-label="Wishlist">${I.heart}${w ? '<span class="mk-badge">' + w + '</span>' : ''}<span class="mk-lab">Wishlist</span></button>
      <button class="mk-c" data-a="mode" aria-label="Mode">${I.mode}<span class="mk-lab">Mode</span></button>
      <button class="mk-c" data-a="settings" aria-label="Settings">${I.set}<span class="mk-lab">Settings</span></button>
      <div class="mk-acc">
        <button class="mk-c" data-a="acc" aria-label="Account">${I.user}<span class="mk-lab">${name ? esc(name.length > 7 ? name.slice(0, 7) + '\u2026' : name) : 'Sign in'}</span></button>
        <div class="mk-menu">
          <div class="mk-hd">${name ? 'Hello, ' + esc(name) : 'Welcome to Mercado'}</div>
          <div data-a="settings">Settings</div>
          <div data-a="orders">My orders</div>
          <div data-a="addr">Saved address</div>
          <div data-a="out">${name ? 'Logout' : 'Sign in'}</div>
        </div>
      </div>`;
    bar.querySelectorAll('.mk-c').forEach(el => {
      const P = (k, v) => el.style.setProperty(k, v, 'important');
      P('padding', '0'); P('margin', '0'); P('background', 'transparent'); P('border', '0'); P('box-shadow', 'none');
      P('text-shadow', 'none'); P('filter', 'none'); P('flex', '0 0 auto'); P('overflow', 'visible');
    });
    setupLens();
    bar.querySelectorAll('[data-a]').forEach(el => el.onclick = e => {
      e.stopPropagation();
      const a = el.dataset.a, acc = bar.querySelector('.mk-acc');
      if (a === 'cart') e.preventDefault();
      if (a === 'acc') { acc.classList.toggle('open'); return; }
      acc.classList.remove('open');
      act(a);
    });
  }
  document.addEventListener('click', () => { const a = bar.querySelector('.mk-acc'); if (a) a.classList.remove('open'); });

  function modal(html) {
    const m = document.createElement('div');
    m.className = 'mk-modal';
    m.innerHTML = '<div class="mk-card">' + html + '</div>';
    m.onclick = e => { if (e.target === m) m.remove(); };
    document.body.appendChild(m);
    return m;
  }

  function settings(addrOnly) {
    const u = get();
    const m = modal(`<h3>${addrOnly ? 'Saved address' : 'Settings'}</h3>
      ${addrOnly ? '' : `<label>Name</label><input id="mkn" value="${esc(u.name || '')}">
      <label>Email</label><input id="mke" value="${esc(u.email || '')}">
      <label>Phone</label><input id="mkp" value="${esc(u.phone || '')}">`}
      <label>Delivery address</label><textarea id="mka" rows="3">${esc(u.address || '')}</textarea>
      <div class="mk-row"><button class="g" id="mkc">Cancel</button><button id="mks">Save</button></div>`);
    m.querySelector('#mkc').onclick = () => m.remove();
    m.querySelector('#mks').onclick = () => {
      const n = Object.assign({}, get());
      if (!addrOnly) { n.name = m.querySelector('#mkn').value.trim(); n.email = m.querySelector('#mke').value.trim(); n.phone = m.querySelector('#mkp').value.trim(); }
      n.address = m.querySelector('#mka').value.trim();
      put(n);
      if (n.email) { const ac = jget('mk_accounts', {}); if (ac[n.email]) { ac[n.email].name = n.name || ac[n.email].name; ac[n.email].phone = n.phone || ''; ac[n.email].address = n.address || ''; jput('mk_accounts', ac); } }
      m.remove(); render(); reviewsInit();
    };
  }

  function wish() {
    const ids = wl().map(String);
    const m = modal('<h3>Wishlist</h3><div id="mkw">Loading...</div><div class="mk-row"><button class="g" id="mkc">Close</button></div>');
    m.querySelector('#mkc').onclick = () => m.remove();
    fetch('products.json').then(r => r.json()).then(list => {
      const items = (Array.isArray(list) ? list : []).filter(p => ids.includes(String(p.id)));
      m.querySelector('#mkw').innerHTML = items.length
        ? items.map(p => `<div class="mk-item"><a href="product.html?id=${esc(p.id)}">${esc(p.name || p.title || 'Product')}</a></div>`).join('')
        : 'Your wishlist is empty.';
    }).catch(() => { m.querySelector('#mkw').textContent = 'Your wishlist is empty.'; });
  }


  function rawCart() { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch (e) { return []; } }
  function saveCart(r) { try { localStorage.setItem('cart', JSON.stringify(r)); } catch (e) {} }
  const inr = n => '\u20B9' + Number(n || 0).toLocaleString('en-IN');

  let ctx = null;
  function cartModal() {
    const m = modal('<h3>Your Cart</h3><div id="mkcart">Loading...</div>');
    m.onclick = e => { if (e.target === m) m.remove(); };
    fetch('products.json').then(r => r.json()).catch(() => []).then(list => {
      const lookup = {};
      (Array.isArray(list) ? list : []).forEach(p => { lookup[String(p.id)] = p; });
      const box = m.querySelector('#mkcart');
      function draw() {
        const raw = rawCart();
        let total = 0;
        const lines = [];
        const rows = raw.map((e, i) => {
          const id = Array.isArray(e) ? e[0] : e.id;
          const it = Array.isArray(e) ? (e[1] || {}) : e;
          const p = (it.p && typeof it.p === 'object') ? it.p : (lookup[String(id)] || it);
          const qty = it.qty || it.quantity || 1;
          const price = Number(p.price || it.price || 0);
          total += price * qty;
          lines.push({ id, name: p.name || p.title || 'Product', price, qty, img: p.image || p.img || p.photo || '' });
          const img = p.image || p.img || p.photo || '';
          return `<div class="mk-item" style="display:flex;gap:10px;align-items:center">
            ${img ? '<img src="' + esc(img) + '" alt="" style="width:54px;height:54px;object-fit:cover;border-radius:10px">' : ''}
            <div style="flex:1;min-width:0"><div style="font-weight:600;font-size:14px">${esc(p.name || p.title || 'Product')}</div>
            <div style="font-size:13px;color:#555">${inr(price)}</div></div>
            <div style="display:flex;align-items:center;gap:6px">
              <button data-c="-" data-i="${i}">&minus;</button>
              <b>${qty}</b>
              <button data-c="+" data-i="${i}">+</button>
              <button data-c="x" data-i="${i}" title="Remove">&times;</button>
            </div></div>`;
        }).join('');
        const dc = discount(total), grand = total - dc.amt;
        ctx = { lines, total, dc, grand };
        box.innerHTML = raw.length
          ? rows + `<div class="mk-row" style="margin-top:12px"><input class="mk-fld" id="mkcp" placeholder="Coupon code (try MERCADO10)" value="${esc(dc.code || '')}" style="flex:2;margin:0"><button id="mkca" class="g">Apply</button></div>
            <div id="mkcm" class="mk-msg" style="min-height:16px;margin-top:4px${dc.code ? ';color:#2a9d4a' : ''}">${dc.code ? 'Coupon ' + esc(dc.code) + ' applied' : ''}</div>
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#555"><span>Subtotal</span><span>${inr(total)}</span></div>
            ${dc.amt ? '<div style="display:flex;justify-content:space-between;font-size:14px;color:#2a9d4a"><span>Discount</span><span>&minus;' + inr(dc.amt) + '</span></div>' : ''}
            <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:17px"><b>Total</b><b>${inr(grand)}</b></div>
            <p style="font-size:12px;color:#777;margin:10px 0 0">Demo store: no real payment or delivery.</p>
            <div class="mk-row"><button class="g" id="mkcc">Close</button><button class="g" id="mkcl">Clear cart</button></div>
            <div class="mk-row" style="margin-top:10px"><button id="mkpo">Place demo order</button></div>`
          : 'Your cart is empty.<div class="mk-row"><button class="g" id="mkcc">Close</button></div>';
        box.querySelector('#mkcc').onclick = () => m.remove();
        const cl = box.querySelector('#mkcl');
        if (cl) cl.onclick = () => { saveCart([]); draw(); render(); };
        const ca = box.querySelector('#mkca');
        if (ca) ca.onclick = () => {
          const code = box.querySelector('#mkcp').value.trim().toUpperCase(), c = COUPONS[code];
          if (!code) { try { localStorage.removeItem('mk_coupon'); } catch (e) {} return draw(); }
          if (!c) { box.querySelector('#mkcm').textContent = 'Invalid coupon code.'; return; }
          if (total < c.min) { box.querySelector('#mkcm').textContent = 'Add items worth ' + inr(c.min) + ' or more to use ' + code + '.'; return; }
          try { localStorage.setItem('mk_coupon', code); } catch (e) {} draw();
        };
        const po = box.querySelector('#mkpo');
        if (po) po.onclick = () => checkout(m);
        box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
          const r = rawCart(), i = +b.dataset.i, e = r[i];
          if (!e) return;
          const it = Array.isArray(e) ? e[1] : e;
          if (b.dataset.c === 'x') r.splice(i, 1);
          else {
            const q = (it.qty || it.quantity || 1) + (b.dataset.c === '+' ? 1 : -1);
            if (q < 1) r.splice(i, 1); else { it.qty = q; if ('quantity' in it) it.quantity = q; }
          }
          saveCart(r); draw(); render();
        });
      }
      draw();
    });
  }


  // ---------- Accounts (saved in this browser) and Reviews ----------
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const jput = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  async function hashPw(t) {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mercado:' + t));
      return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { let h = 5381; for (const c of 'mercado:' + t) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'f' + h; }
  }

  function loginModal(mode) {
    mode = mode || 'login';
    const m = modal(`<h3>${mode === 'login' ? 'Welcome back' : 'Create your account'}</h3>
      <div class="mk-tabs"><button class="mk-tab ${mode === 'login' ? 'on' : ''}" data-t="login">Login</button><button class="mk-tab ${mode === 'reg' ? 'on' : ''}" data-t="reg">Create account</button></div>
      ${mode === 'reg' ? '<input class="mk-fld" id="mkrn" placeholder="Your name" autocomplete="name">' : ''}
      <input class="mk-fld" id="mkre" type="email" placeholder="Email" autocomplete="email">
      <input class="mk-fld" id="mkrp" type="password" placeholder="Password (min 6 characters)" autocomplete="${mode === 'reg' ? 'new-password' : 'current-password'}">
      <div class="mk-msg" id="mkmsg"></div>
      <div class="mk-row"><button class="g" id="mkc">Cancel</button><button id="mkgo">${mode === 'login' ? 'Login' : 'Create account'}</button></div>
      <p class="mk-note">Demo store: accounts are saved only in this browser.</p>`);
    m.querySelectorAll('.mk-tab').forEach(t => t.onclick = () => { m.remove(); loginModal(t.dataset.t); });
    m.querySelector('#mkc').onclick = () => m.remove();
    const msg = t => { m.querySelector('#mkmsg').textContent = t; };
    const go = async () => {
      const email = m.querySelector('#mkre').value.trim().toLowerCase(), pw = m.querySelector('#mkrp').value;
      if (!/^\S+@\S+\.\S+$/.test(email)) return msg('Please enter a valid email.');
      if (pw.length < 6) return msg('Password must be at least 6 characters.');
      const acc = jget('mk_accounts', {}), h = await hashPw(pw);
      if (mode === 'reg') {
        const name = m.querySelector('#mkrn').value.trim();
        if (!name) return msg('Please enter your name.');
        if (acc[email]) return msg('This email already has an account. Please login.');
        acc[email] = { name, hash: h, phone: '', address: '' }; jput('mk_accounts', acc);
      } else {
        if (!acc[email] || acc[email].hash !== h) return msg('Wrong email or password.');
      }
      const a = acc[email];
      put({ name: a.name, email, phone: a.phone || '', address: a.address || '' });
      m.remove(); render(); reviewsInit();
    };
    m.querySelector('#mkgo').onclick = go;
    m.querySelectorAll('.mk-fld').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    setTimeout(() => { const f = m.querySelector('input'); if (f) f.focus(); }, 50);
  }

  function reviewsInit() {
    const id = new URLSearchParams(location.search).get('id');
    const box = document.getElementById('box');
    if (!id || !box) return;
    let sec = document.getElementById('mk-reviews');
    if (!sec) { sec = document.createElement('section'); sec.id = 'mk-reviews'; sec.className = 'mk-rev'; box.insertAdjacentElement('afterend', sec); }
    drawReviews(sec, id);
  }

  function drawReviews(sec, id, keep) {
    const all = jget('mk_reviews', {}), list = all[id] || [], u = get();
    const mine = u.email ? list.find(r => r.email === u.email) : null;
    const avg = list.length ? list.reduce((n, r) => n + r.stars, 0) / list.length : 0;
    const star = n => '★'.repeat(n) + '☆'.repeat(5 - n);
    let val = keep ? keep.stars : (mine ? mine.stars : 0);
    sec.innerHTML = `<h2>Ratings &amp; Reviews</h2>
      <div class="mk-avg">${list.length ? '<b>' + star(Math.round(avg)) + '</b> ' + avg.toFixed(1) + ' <span>(' + list.length + ' review' + (list.length > 1 ? 's' : '') + ')</span>' : '<span>No reviews yet. Be the first!</span>'}</div>
      ${u.email ? `<div><div class="mk-stars" id="mkst">${[1, 2, 3, 4, 5].map(n => '<span data-v="' + n + '">' + (n <= val ? '★' : '☆') + '</span>').join('')}</div>
        <textarea id="mkrt" rows="3" maxlength="600" placeholder="Share your experience with this product...">${esc(keep ? keep.text : (mine ? mine.text : ''))}</textarea>
        <div class="mk-msg" id="mkrm"></div>
        <div class="mk-btns"><button id="mkrs">${mine ? 'Update review' : 'Submit review'}</button>${mine ? '<button class="g" id="mkrd">Delete my review</button>' : ''}</div></div>`
      : '<div class="mk-btns"><button id="mkrl">Login to write a review</button></div>'}
      <div id="mkrl2">${list.slice().reverse().map(r => `<div class="mkrvw"><div class="mk-who"><span class="mk-ava">${esc((r.name || '?')[0].toUpperCase())}</span>
        <div>${esc(r.name)} <span class="mk-stx">${star(r.stars)}</span><div class="mk-dt">${new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div></div></div>
        ${r.text ? '<p>' + esc(r.text) + '</p>' : ''}</div>`).join('')}</div>
      <p class="mk-note">Demo store: reviews are saved only in this browser.</p>`;
    const login = sec.querySelector('#mkrl'); if (login) login.onclick = () => loginModal('login');
    if (!u.email) return;
    sec.querySelectorAll('#mkst span').forEach(sp => sp.onclick = () => { val = +sp.dataset.v; drawReviews(sec, id, { stars: val, text: sec.querySelector('#mkrt').value }); });
    sec.querySelector('#mkrs').onclick = () => {
      const text = sec.querySelector('#mkrt').value.trim();
      if (!val) { sec.querySelector('#mkrm').textContent = 'Please tap a star rating first.'; return; }
      const a = jget('mk_reviews', {}); a[id] = (a[id] || []).filter(r => r.email !== u.email);
      a[id].push({ email: u.email, name: u.name, stars: val, text, date: Date.now() });
      jput('mk_reviews', a); drawReviews(sec, id);
    };
    const del = sec.querySelector('#mkrd');
    if (del) del.onclick = () => { const a = jget('mk_reviews', {}); a[id] = (a[id] || []).filter(r => r.email !== u.email); jput('mk_reviews', a); drawReviews(sec, id); };
  }


  // ---------- Coupons, demo checkout, orders with tracking, recently viewed ----------
  const COUPONS = { MERCADO10: { t: 'pct', v: 10, min: 0 }, WELCOME200: { t: 'flat', v: 200, min: 1000 } };
  function discount(total) {
    let code = null; try { code = localStorage.getItem('mk_coupon'); } catch (e) {}
    const c = code && COUPONS[code];
    if (!c || total < c.min) return { code: null, amt: 0 };
    return { code, amt: c.t === 'pct' ? Math.round(total * c.v / 100) : Math.min(c.v, total) };
  }
  const STEPS = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  const STEP_MS = [0, 60e3, 180e3, 300e3, 480e3];   // sped-up demo timings
  const stepOf = o => { const t = Date.now() - o.date; let k = 0; STEP_MS.forEach((ms, i) => { if (t >= ms) k = i; }); return k; };

  function checkout(cartEl) {
    const u = get();
    if (!u.email) { cartEl.remove(); loginModal('login'); return; }
    if (!u.address) {
      cartEl.remove();
      const m = modal(`<h3>Delivery address</h3><label>Where should we deliver?</label><textarea id="mkad" rows="3" placeholder="House no, street, city, PIN code"></textarea>
        <div class="mk-msg" id="mkam"></div><div class="mk-row"><button class="g" id="mkc">Cancel</button><button id="mkok">Save &amp; place order</button></div>`);
      m.querySelector('#mkc').onclick = () => m.remove();
      m.querySelector('#mkok').onclick = () => {
        const a = m.querySelector('#mkad').value.trim();
        if (a.length < 8) { m.querySelector('#mkam').textContent = 'Please enter your full address.'; return; }
        const n = Object.assign({}, get(), { address: a }); put(n);
        const ac = jget('mk_accounts', {}); if (ac[n.email]) { ac[n.email].address = a; jput('mk_accounts', ac); }
        m.remove(); placeOrder(a);
      };
      return;
    }
    cartEl.remove(); placeOrder(u.address);
  }

  function placeOrder(address) {
    if (!ctx || !ctx.lines.length) return;
    const u = get();
    const o = { id: 'MK' + String(Date.now()).slice(-8), email: u.email, name: u.name, items: ctx.lines, subtotal: ctx.total, discount: ctx.dc.amt,
      code: ctx.dc.code, total: ctx.grand, address, date: Date.now(), cancel: false, ret: null };
    const all = jget('mk_orders', []); all.push(o); jput('mk_orders', all);
    saveCart([]); try { localStorage.removeItem('mk_coupon'); } catch (e) {}
    render();
    const m = modal(`<h3>Order placed &#10003;</h3><p style="margin:0 0 6px">Your demo order <b>${o.id}</b> for <b>${inr(o.total)}</b> is confirmed.</p>
      <p class="mk-note" style="margin:0">Demo store: no real payment or delivery. You can track it in My orders.</p>
      <div class="mk-row"><button class="g" id="mkc">Close</button><button id="mkgo">My orders</button></div>`);
    m.querySelector('#mkc').onclick = () => m.remove();
    m.querySelector('#mkgo').onclick = () => { m.remove(); ordersModal(); };
  }

  function ordersModal() {
    const u = get();
    if (!u.email) { loginModal('login'); return; }
    const m = modal('<h3>My orders</h3><div id="mkol"></div><div class="mk-row"><button class="g" id="mkc">Close</button></div>');
    m.querySelector('#mkc').onclick = () => m.remove();
    const draw = () => {
      const list = jget('mk_orders', []).filter(o => o.email === u.email).reverse();
      m.querySelector('#mkol').innerHTML = list.length ? list.map(o => {
        const k = stepOf(o);
        const tl = o.cancel ? '<div class="mk-msg" style="min-height:0">Order cancelled</div>' :
          '<div class="mk-tl">' + STEPS.map((s, i) => '<div class="mk-s' + (i <= k ? ' on' : '') + '"><i></i>' + s + '</div>').join('') + '</div>';
        const canCancel = !o.cancel && k < 2, canReturn = !o.cancel && k === 4 && !o.ret;
        return `<div class="mk-ord"><div style="display:flex;justify-content:space-between"><b>${o.id}</b><span style="font-size:12px;color:#777">${new Date(o.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
          <div style="font-size:13px;margin:4px 0">${o.items.map(i => esc(i.name) + ' &times; ' + i.qty).join(', ')}</div>
          <div style="font-size:14px"><b>${inr(o.total)}</b>${o.code ? ' <span style="color:#2a9d4a;font-size:12px">(' + esc(o.code) + ' applied)</span>' : ''}</div>
          ${tl}${o.ret ? '<div class="mk-note" style="margin:4px 0 0">Return requested</div>' : ''}
          <div style="display:flex;gap:8px;margin-top:8px">${canCancel ? '<button class="mk-ob red" data-o="c' + o.id + '">Cancel order</button>' : ''}${canReturn ? '<button class="mk-ob" data-o="r' + o.id + '">Return item</button>' : ''}</div></div>`;
      }).join('') : 'You have no orders yet.';
      m.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const all = jget('mk_orders', []), id = b.dataset.o.slice(1), o = all.find(x => x.id === id);
        if (!o) return;
        if (b.dataset.o[0] === 'c') o.cancel = true; else o.ret = 'requested';
        jput('mk_orders', all); draw();
      });
    };
    draw();
    const t = setInterval(() => { if (!document.body.contains(m)) clearInterval(t); else draw(); }, 5000);
  }

  function trackRecent() {
    const id = new URLSearchParams(location.search).get('id');
    if (!id || !document.getElementById('box')) return;
    const r = jget('mk_recent', []).filter(x => String(x) !== String(id)); r.unshift(id); jput('mk_recent', r.slice(0, 8));
  }
  function drawRecent() {
    if (document.getElementById('box')) return;
    const ids = jget('mk_recent', []); if (!ids.length) return;
    fetch('products.json').then(r => r.json()).then(list => {
      const items = ids.map(id => (Array.isArray(list) ? list : []).find(p => String(p.id) === String(id))).filter(Boolean);
      if (!items.length) return;
      let sec = document.getElementById('mk-recent');
      if (!sec) {
        sec = document.createElement('section'); sec.id = 'mk-recent'; sec.className = 'mk-recsec';
        const ft = document.querySelector('footer');
        if (ft) ft.insertAdjacentElement('beforebegin', sec); else document.body.appendChild(sec);
      }
      sec.innerHTML = '<h2>Recently viewed</h2><div class="mk-strip">' + items.map(p => { const im = p.image || p.img || p.photo || '';
        return '<a class="mk-rc" href="product.html?id=' + esc(p.id) + '">' + (im ? '<img src="' + esc(im) + '" alt="">' : '') + '<span>' + esc(p.name || p.title || 'Product') + '</span><b>' + inr(p.price) + '</b></a>'; }).join('') + '</div>';
    }).catch(() => {});
  }

  function act(a) {
    if (a === 'cart') return cartModal();
    if (a === 'settings') settings(false);
    else if (a === 'addr') settings(true);
    else if (a === 'wish') wish();
    else if (a === 'orders') ordersModal();
    else if (a === 'mode') {
      const d = !document.documentElement.classList.contains('mk-dark');
      document.documentElement.classList.toggle('mk-dark', d);
      try { localStorage.setItem('mk_dark', d ? '1' : '0'); } catch (e) {}
    } else if (a === 'out') {
      if (get().name) { try { localStorage.removeItem(K); } catch (e) {} render(); reviewsInit(); } else loginModal('login');
    }
  }

  // Hide the old left side bar (Home/Cart/Wishlist/Mode/Settings) and the old "Cart" link,
  // because the same buttons are now round glass buttons at the top right.
  function hideOld() {
    document.querySelectorAll('body *').forEach(el => {
      if (bar.contains(el) || el === bar || el.dataset.mkSeen) return;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed') return;
      const t = el.textContent || '';
      if (/Wishlist/.test(t) && /Settings/.test(t) && /Home/.test(t) && el.getBoundingClientRect().left < 200) {
        el.classList.add('mk-hide'); el.dataset.mkSeen = '1';
      }
    });
    // The page's own cart list is replaced by the Cart button's window, so hide the old one
    (function () {
      const byId = document.getElementById('cart');
      if (byId && !byId.closest('.mk-modal,.mk-bar')) { byId.classList.add('mk-hide'); byId.dataset.mkSeen = '1'; }
      document.querySelectorAll('button,a').forEach(b => {
        if (b.closest('.mk-modal,.mk-bar,.mk-hide') || !/^clear cart$/i.test((b.textContent || '').trim())) return;
        // climb up while the parent still holds only the cart (no search, header, footer or product list)
        const BAD = 'input[type="search"],input[placeholder*="earch"],header,footer,nav,[class*="product"],[class*="hero"],[class*="categor"],.mk-bar';
        let panel = b;
        while (panel.parentElement && panel.parentElement !== document.body && panel.parentElement.tagName !== 'MAIN' &&
               !panel.parentElement.querySelector(BAD) && panel.parentElement.offsetHeight < innerHeight * 1.3) panel = panel.parentElement;
        if (panel === b) panel = b.parentElement || b;
        panel.classList.add('mk-hide'); panel.dataset.mkSeen = '1';
      });
    })();
    document.querySelectorAll('header a[href$="#cart"]').forEach(a => a.classList.add('mk-hide'));
    document.querySelectorAll('a,button').forEach(el => {
      if (bar.contains(el) || el.dataset.mkSeen) return;
      const tx = (el.textContent || '').trim();
      if (!/^(\W*\s*)?Cart\b/i.test(tx) || tx.length > 20) return;
      const r = el.getBoundingClientRect();
      if (r.height < 90 && ((r.top < 130 && r.left > innerWidth * 0.4) || (innerWidth < 900 && r.top < 700))) { el.classList.add('mk-hide'); el.dataset.mkSeen = '1'; }
    });
  }

  function centreSearch() {
    try {
      if (innerWidth < 900) return;
      const inp = document.querySelector('input[type="search"], input[placeholder*="earch"]');
      if (!inp || inp.closest('.mk-modal')) return;
      let w = inp, hdr = inp.closest('header,nav') || (inp.parentElement && inp.parentElement.parentElement);
      while (w.parentElement && w.parentElement !== hdr && w.parentElement !== document.body) w = w.parentElement;
      if (!hdr || w === inp && w.parentElement === document.body) return;
            w.style.setProperty('position', 'fixed', 'important');
      w.style.setProperty('top', '22px', 'important');
      w.style.setProperty('z-index', '9997', 'important');
      w.style.setProperty('left', '50%', 'important');
      w.style.setProperty('transform', 'translateX(-50%)', 'important');
      w.style.setProperty('width', 'min(520px, 34vw)', 'important');
      w.style.setProperty('margin', '0', 'important');
    } catch (e) {}
  }


  // Replace the plain browser dropdown lists with liquid-glass ones
  function glassSelects() {
    document.querySelectorAll('select').forEach(sel => {
      if (sel.dataset.mkg || sel.closest('.mk-modal')) return;
      sel.dataset.mkg = '1';
      const w = document.createElement('div'); w.className = 'mk-sel';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mk-selb';
      const list = document.createElement('div'); list.className = 'mk-sell';
      w.appendChild(b); w.appendChild(list);
      sel.insertAdjacentElement('afterend', w);
      ['position:absolute','opacity:0','pointer-events:none','width:1px','height:1px','margin:0','padding:0','border:0'].forEach(r => { const [k, v] = r.split(':'); sel.style.setProperty(k, v, 'important'); });
      sel.setAttribute('tabindex', '-1'); sel.setAttribute('aria-hidden', 'true');
      const label = () => { const o = sel.options[sel.selectedIndex]; b.textContent = o ? o.text : ''; };
      const build = () => {
        list.innerHTML = '';
        Array.from(sel.options).forEach((o, i) => {
          const d = document.createElement('div'); d.textContent = o.text;
          if (i === sel.selectedIndex) d.className = 'on';
          d.onclick = e => {
            e.stopPropagation(); sel.selectedIndex = i;
            sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
            label(); w.classList.remove('open');
          };
          list.appendChild(d);
        });
      };
      b.onclick = e => {
        e.stopPropagation();
        document.querySelectorAll('.mk-sel.open').forEach(x => { if (x !== w) x.classList.remove('open'); });
        build(); w.classList.toggle('open');
      };
      sel.addEventListener('change', label);
      label();
    });
  }
  document.addEventListener('click', () => document.querySelectorAll('.mk-sel.open').forEach(x => x.classList.remove('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.mk-sel.open').forEach(x => x.classList.remove('open')); });

  function glassCTA() {
    document.querySelectorAll('button,a').forEach(el => {
      if (bar.contains(el) || el.closest('.mk-modal')) return;
      const tx = (el.textContent || '').trim();
      if (/^(add to cart|shop now|buy now|place order)/i.test(tx) && tx.length < 24) el.classList.add('mk-cta');
    });
  }

  /* ---- Smooth scrolling + reveal animation + scroll progress bar ---- */
  (function () {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = document.createElement('style');
    st.textContent = `
      html{scroll-behavior:smooth}
      .mk-prog{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);z-index:10000;
        background:linear-gradient(90deg,#febd69,#e63946,#6a4adf);pointer-events:none}
      html body .mk-rv{opacity:0 !important;transform:translateY(28px) scale(.98) !important}
      html body .mk-rv.mk-in{opacity:1 !important;transform:none !important;
        transition:opacity .6s ease,transform .7s cubic-bezier(.2,.8,.2,1) !important}
    `;
    document.head.appendChild(st);

    const prog = document.createElement('div');
    prog.className = 'mk-prog';
    document.body.appendChild(prog);
    let tick = false;
    addEventListener('scroll', () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
        tick = false;
      });
    }, { passive: true });

    if (reduce || !('IntersectionObserver' in window)) return;
    const SEL = '[class*="card"],[class*="product"],[class*="cat"],[class*="hero"],section,h2,h3';
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        io.unobserve(el);
        const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms';
        el.classList.add('mk-in');
        setTimeout(() => { el.classList.remove('mk-rv', 'mk-in'); el.style.transitionDelay = ''; }, 1000 + Math.min(sib, 6) * 70);
      });
    }, { threshold: 0.12 });

    function scan(root) {
      (root || document).querySelectorAll(SEL).forEach(el => {
        if (el.dataset.mkRv || el.closest('.mk-bar,.mk-modal,header,nav,.mk-prog') || el.querySelector(SEL)) return;
        if (el.offsetHeight > innerHeight * 1.5 || getComputedStyle(el).position === 'fixed') return;
        el.dataset.mkRv = '1';
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.9 && r.bottom > 0) return;   // already on screen: leave it alone
        el.classList.add('mk-rv');
        io.observe(el);
      });
    }
    setTimeout(scan, 700);
    let t;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 250); }).observe(document.body, { childList: true, subtree: true });
    // safety: never leave anything hidden
    setTimeout(() => document.querySelectorAll('.mk-rv:not(.mk-in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) io.takeRecords(), el.classList.add('mk-in'); }), 4000);
  })();

  // Smooth page change: fade out, then open the next page (it fades in)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    if (!/(\.html?|\/)$/.test(u.pathname)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    document.body.classList.add('mk-leave');
    setTimeout(() => { location.href = a.href; }, 200);
  });
  addEventListener('pageshow', () => document.body.classList.remove('mk-leave'));

  render();
  reviewsInit();
  trackRecent();
  setTimeout(drawRecent, 600);
  hideOld();
  glassCTA();
  glassSelects();
  centreSearch();
  setTimeout(centreSearch, 600);
  let tries = 0;
  const t = setInterval(() => { hideOld(); glassCTA(); glassSelects(); centreSearch(); if (++tries > 15) clearInterval(t); }, 400);
  setInterval(() => { glassCTA(); glassSelects(); }, 1500);
  setInterval(() => {
    const n = cartCount();
    const b = bar.querySelector('a[aria-label="Cart"] .mk-badge');
    if ((b ? +b.textContent : 0) !== n) render();
  }, 1000);
})();
