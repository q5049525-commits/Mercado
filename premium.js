// SabKuchKart - scroll animations
// Add to <head>:  <script src="premium.js" defer></script>
(function () {
  const SELECTOR = 'h1, h2, .price, .spec, .pic, a:has(img), button, .text';

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('skk-show');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.1 })
    : null;

  function scan() {
    let i = 0;
    document.querySelectorAll(SELECTOR).forEach(el => {
      if (el.dataset.skk) return;
      el.dataset.skk = '1';
      if (!io) return;
      el.classList.add('skk-reveal');
      el.style.transitionDelay = Math.min(i++ * 60, 400) + 'ms';
      io.observe(el);
    });
  }

  // Products are added by your page's script after loading, so watch for new items
  let timer;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 50);
  }).observe(document.body, { childList: true, subtree: true });

  scan();
})();
