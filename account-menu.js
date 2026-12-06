/* Mercado - account button with menu (works on the online GitHub version)
   Add to index.html and product.html just above </head> or </body>:
   <script src="account-menu.js" defer></script> */
(function () {
  const K = 'mercado_user';
  const get = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
  const put = u => { try { localStorage.setItem(K, JSON.stringify(u)); } catch (e) {} };
  const wl = () => { try { return JSON.parse(localStorage.getItem('wishlist')) || []; } catch (e) { return []; } };

  const css = document.createElement('style');
  css.textContent = `
    .mk-acc{position:fixed;top:12px;right:16px;z-index:9998;font-family:system-ui,Arial,sans-serif}
    .mk-btn{display:flex;align-items:center;gap:8px;background:#131921;color:#fff;border:1px solid #3a4553;border-radius:999px;
      padding:8px 14px;font-size:14px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}
    .mk-btn:hover{border-color:#febd69}
    .mk-av{width:24px;height:24px;border-radius:50%;background:#febd69;color:#131921;font-weight:700;display:grid;place-items:center;font-size:13px}
    .mk-menu{display:none;position:absolute;right:0;top:46px;width:230px;background:#fff;color:#111;border-radius:12px;
      box-shadow:0 12px 40px rgba(0,0,0,.3);overflow:hidden}
    .mk-acc.open .mk-menu{display:block}
    .mk-menu div{padding:12px 16px;font-size:14px;cursor:pointer}
    .mk-menu div:hover{background:#f3f3f3}
    .mk-menu .mk-hd{background:#f7f7f7;cursor:default;font-weight:600;border-bottom:1px solid #eee}
    .mk-modal{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:grid;place-items:center;font-family:system-ui,Arial,sans-serif}
    .mk-card{background:#fff;color:#111;width:min(92vw,420px);max-height:86vh;overflow:auto;border-radius:14px;padding:22px}
    .mk-card h3{margin:0 0 14px}
    .mk-card label{display:block;font-size:13px;margin:10px 0 4px;color:#555}
    .mk-card input,.mk-card textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #ccc;border-radius:8px;font:inherit}
    .mk-row{display:flex;gap:10px;margin-top:16px}
    .mk-row button{flex:1;padding:10px;border-radius:8px;border:0;cursor:pointer;font-size:14px;background:#febd69}
    .mk-row button.g{background:#eee}
    .mk-item{padding:8px 0;border-bottom:1px solid #eee}
    html.mk-dark{filter:invert(1) hue-rotate(180deg)} html.mk-dark img,html.mk-dark video{filter:invert(1) hue-rotate(180deg)}
  `;
  document.head.appendChild(css);
  if (localStorage.getItem('mk_dark') === '1') document.documentElement.classList.add('mk-dark');

  const wrap = document.createElement('div');
  wrap.className = 'mk-acc';
  document.body.appendChild(wrap);

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function render() {
    const u = get(), name = u.name || '';
    wrap.innerHTML = `<button class="mk-btn" type="button"><span class="mk-av">${esc((name || '?')[0].toUpperCase())}</span>
      <span>${name ? 'Hello, ' + esc(name) : 'Sign in'}</span><span>&#9662;</span></button>
      <div class="mk-menu">
        <div class="mk-hd">${name ? esc(name) : 'Welcome to Mercado'}</div>
        <div data-a="settings">&#9881; Settings</div>
        <div data-a="wish">&#9825; Wishlist</div>
        <div data-a="addr">&#128205; Saved address</div>
        <div data-a="out">&#10140; ${name ? 'Logout' : 'Sign in'}</div>
      </div>`;
    wrap.querySelector('.mk-btn').onclick = e => { e.stopPropagation(); wrap.classList.toggle('open'); };
    wrap.querySelectorAll('.mk-menu [data-a]').forEach(d => d.onclick = () => { wrap.classList.remove('open'); act(d.dataset.a); });
  }
  document.addEventListener('click', () => wrap.classList.remove('open'));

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
      ${addrOnly ? '' : `<label><input type="checkbox" id="mkd" style="width:auto" ${localStorage.getItem('mk_dark') === '1' ? 'checked' : ''}> Dark mode</label>`}
      <div class="mk-row"><button class="g" id="mkc">Cancel</button><button id="mks">Save</button></div>`);
    m.querySelector('#mkc').onclick = () => m.remove();
    m.querySelector('#mks').onclick = () => {
      const n = Object.assign({}, get());
      if (!addrOnly) {
        n.name = m.querySelector('#mkn').value.trim(); n.email = m.querySelector('#mke').value.trim(); n.phone = m.querySelector('#mkp').value.trim();
        const d = m.querySelector('#mkd').checked;
        localStorage.setItem('mk_dark', d ? '1' : '0');
        document.documentElement.classList.toggle('mk-dark', d);
      }
      n.address = m.querySelector('#mka').value.trim();
      put(n); m.remove(); render();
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

  function act(a) {
    if (a === 'settings') settings(false);
    else if (a === 'addr') settings(true);
    else if (a === 'wish') wish();
    else if (a === 'out') {
      if (get().name) { try { localStorage.removeItem(K); } catch (e) {} render(); }
      else settings(false);
    }
  }
  render();
})();
