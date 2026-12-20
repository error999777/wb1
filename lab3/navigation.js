const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('site-nav');
const mobileMenu = window.matchMedia('(max-width: 900px)');
let scrollReference = Math.max(0, window.scrollY);

function setMenu(open) {
  siteHeader.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  if (open) siteHeader.classList.remove('is-away');
}

menuToggle.addEventListener('click', function () {
  setMenu(!siteHeader.classList.contains('menu-open'));
});

siteNav.addEventListener('click', function (event) {
  if (mobileMenu.matches && event.target.closest('a')) {
    setMenu(false);
  }
});

document.addEventListener('click', function (event) {
  if (siteHeader.classList.contains('menu-open') && !siteHeader.contains(event.target)) {
    setMenu(false);
  }
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && siteHeader.classList.contains('menu-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

siteHeader.addEventListener('focusout', function (event) {
  if (event.relatedTarget && !siteHeader.contains(event.relatedTarget)) {
    setMenu(false);
  }
});

mobileMenu.addEventListener('change', function () {
  setMenu(false);
});

siteHeader.classList.add('menu-ready');
menuToggle.hidden = false;

window.addEventListener('scroll', () => {
  const scrollPosition = Math.max(0, window.scrollY);
  if (siteHeader.classList.contains('menu-open') || scrollPosition <= siteHeader.offsetHeight) {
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
