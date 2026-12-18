const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible'));
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));

document.querySelector('.menu').addEventListener('click', () => {
  const menu = document.querySelector('.menu');
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});

document.querySelector('#inquiry-form').addEventListener('submit', (event) => {
  event.preventDefault();
  event.currentTarget.querySelector('.form-note').textContent = 'Thanks — the production enquiry workflow will connect here.';
});
