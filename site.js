const sections = [...document.querySelectorAll('main > section[id]')];
const navigation = document.querySelectorAll('nav a');
const header = document.querySelector('header');

function highlightSection() {
  const threshold = header.offsetHeight + window.innerHeight * 0.25;
  const current = sections.filter(section => section.getBoundingClientRect().top <= threshold).pop() || sections[0];
  for (const link of navigation) {
    if (link.hash && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', highlightSection, { passive: true });
addEventListener('resize', highlightSection);
highlightSection();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('arrived');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  for (const section of document.querySelectorAll('main > section')) observer.observe(section);
}

const enquiry = document.querySelector('#enquiry');
const sendButton = document.querySelector('#send-enquiry');
const sendLabel = sendButton.querySelector('span') || sendButton;
const formToken = enquiry.dataset.formToken.trim();
if (/^[a-z0-9_-]+$/i.test(formToken)) {
  enquiry.action = 'https://formsubmit.co/' + formToken;
  sendLabel.textContent = 'Send enquiry';
} else {
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(enquiry);
    const message = ['Website enquiry', fields.get('name'), fields.get('email'), fields.get('message')].join('\n');
    window.location.assign(document.querySelector('a[href^="https://wa.me/"]').href + '?text=' + encodeURIComponent(message));
  });
}
sendButton.disabled = false;
