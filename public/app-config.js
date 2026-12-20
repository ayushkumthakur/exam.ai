(function (root) {
  'use strict';
  const contactEmail = 'ayush1503008@gmail.com';
  root.CEA_CONFIG = Object.freeze({ contactEmail });
  const applyContactEmail = () => {
    document.querySelectorAll('[data-contact-email]').forEach(link => {
      link.href = 'mailto:' + contactEmail;
      link.textContent = contactEmail;
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyContactEmail, { once: true });
  } else {
    applyContactEmail();
  }
})(window);
