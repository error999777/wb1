const siteHeader = document.querySelector('.site-header');
let scrollReference = Math.max(0, window.scrollY);

window.addEventListener('scroll', () => {
  const scrollPosition = Math.max(0, window.scrollY);
  if (scrollPosition <= siteHeader.offsetHeight) {
    siteHeader.classList.remove('is-away');
    scrollReference = scrollPosition;
    return;
  }

  const hidden = siteHeader.classList.contains('is-away');
  if (hidden) {
    scrollReference = Math.max(scrollReference, scrollPosition);
    if (scrollReference - scrollPosition < 14) return;
  } else {
    scrollReference = Math.min(scrollReference, scrollPosition);
    if (scrollPosition - scrollReference < 18) return;
  }

  siteHeader.classList.toggle('is-away', !hidden);
  scrollReference = scrollPosition;
}, { passive: true });
