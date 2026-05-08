const topbar = document.getElementById('topbar');
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const portfolioFilter = document.getElementById('portfolioFilter');
const chatToggle = document.getElementById('chatToggle');
const chatPanel = document.getElementById('chatPanel');
const closeChat = document.getElementById('closeChat');
const testimonialSlider = document.getElementById('testimonialSlider');
const prevTestimonial = document.getElementById('prevTestimonial');
const nextTestimonial = document.getElementById('nextTestimonial');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const pageLoader = document.getElementById('pageLoader');
const portfolioCards = document.querySelectorAll('.project-card');
let activeTestimonial = 0;
const testimonials = Array.from(testimonialSlider.querySelectorAll('.testimonial-card'));

window.addEventListener('scroll', () => {
  topbar.classList.toggle('scrolled', window.scrollY > 20);
});

menuToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

portfolioFilter.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter-btn');
  if (!btn) return;
  portfolioFilter.querySelectorAll('.filter-btn').forEach((button) => button.classList.remove('active'));
  btn.classList.add('active');
  const filter = btn.dataset.filter;
  portfolioCards.forEach((card) => {
    card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
  });
});

chatToggle.addEventListener('click', () => {
  chatPanel.style.display = chatPanel.style.display === 'grid' ? 'none' : 'grid';
});

closeChat.addEventListener('click', () => {
  chatPanel.style.display = 'none';
});

const updateTestimonials = () => {
  testimonials.forEach((card, index) => {
    card.classList.toggle('active', index === activeTestimonial);
  });
};

prevTestimonial.addEventListener('click', () => {
  activeTestimonial = (activeTestimonial - 1 + testimonials.length) % testimonials.length;
  updateTestimonials();
});

nextTestimonial.addEventListener('click', () => {
  activeTestimonial = (activeTestimonial + 1) % testimonials.length;
  updateTestimonials();
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formFeedback.textContent = 'Message sent successfully — we’ll be in touch shortly.';
  contactForm.reset();
  setTimeout(() => {
    formFeedback.textContent = '';
  }, 4000);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    pageLoader.style.opacity = 0;
    pageLoader.style.pointerEvents = 'none';
    setTimeout(() => {
      pageLoader.remove();
    }, 400);
  }, 700);
  updateTestimonials();
});
