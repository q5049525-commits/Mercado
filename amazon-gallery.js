/* SabKuchKart - Amazon-style photo viewer
   Thumbnails in a column on the left, hover a thumbnail to change the photo,
   move the mouse over the big photo to zoom in.
   Add to product.html just above </body> (after the features.js line):
   <script src="amazon-gallery.js" defer></script> */
(function () {
  if (!document.getElementById('box')) return;

  const css = document.createElement('style');
  css.textContent = `
    html body #box > .pic { display:flex !important; flex-direction:row !important; align-items:flex-start; gap:14px; overflow:hidden; }
    html body #box > .pic > img { order:2; flex:1 1 auto; min-width:0; width:100%; object-fit:contain; cursor:zoom-in;
      transition: transform .12s ease-out !important; will-change: transform; }
    html body #box > .pic .thumbs { order:1; flex-direction:column !important; flex-wrap:nowrap !important;
      justify-content:flex-start !important; margin-top:0 !important; gap:10px; }
    html body #box > .pic .thumbs button { flex:0 0 auto; width:62px !important; height:62px !important;
      transition: border-color .15s ease, box-shadow .15s ease; }
    html body #box > .pic .thumbs button.on { border-color:#e77600 !important; box-shadow:0 0 0 3px rgba(231,118,0,.25) !important; }
    html body #box > .pic .thumbs img { transform:none !important; transition:none !important; }
    @media (max-width: 700px) {
      html body #box > .pic { flex-direction:column !important; }
      html body #box > .pic > img { order:1; }
      html body #box > .pic .thumbs { order:2; flex-direction:row !important; flex-wrap:wrap !important; justify-content:center !important; margin-top:12px !important; }
    }
  `;
  document.head.appendChild(css);

  const canHover = matchMedia('(hover: hover)').matches;

  function setup(pic) {
    const main = pic.querySelector(':scope > img');
    const thumbs = pic.querySelector('.thumbs');
    if (!main || !thumbs || pic.dataset.amz) return false;
    pic.dataset.amz = '1';

    if (canHover) {
      // Hover a thumbnail to show that photo (like Amazon)
      thumbs.querySelectorAll('button').forEach(b => {
        b.addEventListener('mouseenter', () => b.click());
      });

      // Move over the big photo to zoom in
      const ZOOM = 2;
      main.addEventListener('mousemove', e => {
        const r = main.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        main.style.transformOrigin = x + '% ' + y + '%';
        main.style.transform = 'scale(' + ZOOM + ')';
      });
      main.addEventListener('mouseleave', () => {
        main.style.transform = '';
        main.style.transformOrigin = '';
      });
    }
    return true;
  }

  // The photo strip is added by the gallery code after the page loads, so wait for it
  const t = setInterval(() => {
    const pic = document.querySelector('#box > .pic');
    if (pic && setup(pic)) clearInterval(t);
  }, 300);
  setTimeout(() => clearInterval(t), 8000);
})();
