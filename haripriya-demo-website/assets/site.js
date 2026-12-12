document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
  }
  const current = document.body.dataset.page || location.pathname.split('/').pop();
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === current) link.classList.add('active');
  });
  const form = document.getElementById('enquiryForm');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const success = form.querySelector('.form-success');
      success.textContent = 'Thank you. This is a demo form and no enquiry has been sent. Connect a form service before launch.';
      form.reset();
    });
  }
});
