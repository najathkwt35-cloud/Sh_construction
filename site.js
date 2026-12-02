const pages = [...document.querySelectorAll('main > section')];
function navigate() {
  const page = pages.find(item => '#' + item.id === location.hash) || pages[0];
  for (const item of pages) {
    item.hidden = item !== page;
    item.classList.toggle('active', item === page);
  }
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = page.id[0].toUpperCase() + page.id.slice(1) + ' · SH Constructions';
  window.scrollTo(0, 0);
}
addEventListener('hashchange', navigate);
navigate();

const enquiry = document.querySelector('#enquiry');
const sendButton = document.querySelector('#send-enquiry');
const formToken = enquiry.dataset.formToken.trim();
if (/^[a-z0-9_-]+$/i.test(formToken)) {
  enquiry.action = 'https://formsubmit.co/' + formToken;
  sendButton.textContent = 'Send enquiry ↗';
} else {
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(enquiry);
    const message = ['Website enquiry', fields.get('name'), fields.get('email'), fields.get('message')].join('\n');
    window.location.assign('https://wa.me/94759891010?text=' + encodeURIComponent(message));
  });
}
sendButton.disabled = false;
