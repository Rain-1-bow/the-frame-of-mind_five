(function() {
  // Navbar background on scroll
  var nav = document.getElementById('mainNav');
  function onScroll() {
    if (!nav) return;
    var scrolled = (window.scrollY || document.documentElement.scrollTop) > 10;
    nav.classList.toggle('scrolled', scrolled);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Year in footer
  var yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // AOS init
  if (window.AOS) { AOS.init({ duration: 700, once: true, offset: 80, easing: 'ease-out' }); }

  // Auth-aware nav button text
  try {
    var user = JSON.parse(localStorage.getItem('fom_user') || 'null');
    var btn = document.getElementById('loginNavBtn');
    if (user && btn) {
      btn.textContent = '进入中心';
      btn.href = 'dashboard.html';
    }
  } catch (e) {}
})();


