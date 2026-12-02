document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-navigation');

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const nextOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(nextOpen));
      primaryNav.classList.toggle('is-open', nextOpen);
    });

    document.querySelectorAll('.primary-nav .nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  const form = document.getElementById('contact-form');
  if (!form) return;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^[+\d\s\-()]{7,25}$/;

  const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    message: document.getElementById('message')
  };
  const websiteInput = document.getElementById('website');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = submitBtn.querySelector('.btn-text');
  const statusBox = document.getElementById('form-status');
  const messageHint = document.getElementById('message-hint');

  const rules = {
    name: (val) => {
      if (!val) return 'Please enter your full name.';
      if (val.length < 2) return 'Name must be at least 2 characters.';
      if (val.length > 100) return 'Name cannot exceed 100 characters.';
      return '';
    },
    email: (val) => {
      if (!val) return 'Please enter your email address.';
      return EMAIL_REGEX.test(val) ? '' : 'Please enter a valid email address.';
    },
    phone: (val) =>
      val && !PHONE_REGEX.test(val) ? 'Enter a valid phone number or leave blank.' : '',
    message: (val) => {
      if (!val) return 'Please tell us about your project.';
      if (val.length < 10) return 'Message must be at least 10 characters.';
      if (val.length > 2000) return 'Message cannot exceed 2000 characters.';
      return '';
    }
  };

  const validateField = (key) => {
    const input = fields[key];
    const errorEl = document.getElementById(`${key}-error`);
    const errorMsg = rules[key](input.value.trim());

    if (errorMsg) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = errorMsg;
      return false;
    }
    input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
    return true;
  };

  const updateCharHint = () => {
    if (messageHint) {
      messageHint.textContent = `${fields.message.value.length} / 2000`;
    }
  };

  const setStatus = (type, text) => {
    statusBox.hidden = !text;
    statusBox.className = text ? `form-status is-${type}` : 'form-status';
    statusBox.textContent = text;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener('blur', () => validateField(key));
  });

  fields.message.addEventListener('input', () => {
    updateCharHint();
    if (fields.message.getAttribute('aria-invalid') === 'true') {
      validateField('message');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('', '');

    const allValid = Object.keys(fields).map(validateField).every(Boolean);
    if (!allValid) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const baseUrl = window.APP_CONFIG?.API_BASE_URL ?? '';
    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      message: fields.message.value.trim(),
      website: websiteInput ? websiteInput.value : ''
    };

    submitBtn.disabled = true;
    btnText.textContent = 'Sending Request...';

    try {
      const response = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to send your message right now.');
      }

      setStatus('success', result.message || 'Thank you! Your inquiry has been received.');
      form.reset();
      updateCharHint();
    } catch (error) {
      setStatus('error', error.message || 'Network error. Please try again shortly.');
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = 'Send Free Quote Request';
    }
  });
});
