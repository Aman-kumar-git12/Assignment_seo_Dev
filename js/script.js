document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation toggle
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-navigation');
  const navLinks = document.querySelectorAll('.primary-nav .nav-link');

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      primaryNav.classList.toggle('is-open', !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  // Contact form handling
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const messageInput = document.getElementById('message');
  const websiteInput = document.getElementById('website');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = submitBtn.querySelector('.btn-text');
  const statusBox = document.getElementById('form-status');
  const messageHint = document.getElementById('message-hint');

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^[+\d\s\-()]{7,25}$/;

  const setFieldError = (input, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
      return false;
    }
    input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
    return true;
  };

  const validateName = () => {
    const val = nameInput.value.trim();
    if (!val) return setFieldError(nameInput, 'name-error', 'Please enter your full name.');
    if (val.length < 2) return setFieldError(nameInput, 'name-error', 'Name must be at least 2 characters.');
    if (val.length > 100) return setFieldError(nameInput, 'name-error', 'Name cannot exceed 100 characters.');
    return setFieldError(nameInput, 'name-error', '');
  };

  const validateEmail = () => {
    const val = emailInput.value.trim();
    if (!val) return setFieldError(emailInput, 'email-error', 'Please enter your email address.');
    if (!EMAIL_REGEX.test(val)) return setFieldError(emailInput, 'email-error', 'Please enter a valid email address.');
    return setFieldError(emailInput, 'email-error', '');
  };

  const validatePhone = () => {
    const val = phoneInput.value.trim();
    if (val && !PHONE_REGEX.test(val)) {
      return setFieldError(phoneInput, 'phone-error', 'Enter a valid phone number or leave blank.');
    }
    return setFieldError(phoneInput, 'phone-error', '');
  };

  const validateMessage = () => {
    const val = messageInput.value.trim();
    if (!val) return setFieldError(messageInput, 'message-error', 'Please tell us about your project.');
    if (val.length < 10) return setFieldError(messageInput, 'message-error', 'Message must be at least 10 characters.');
    if (val.length > 2000) return setFieldError(messageInput, 'message-error', 'Message cannot exceed 2000 characters.');
    return setFieldError(messageInput, 'message-error', '');
  };

  const updateCharHint = () => {
    if (messageHint) {
      messageHint.textContent = `${messageInput.value.length} / 2000`;
    }
  };

  const showStatus = (type, text) => {
    statusBox.hidden = false;
    statusBox.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
    statusBox.textContent = text;
  };

  const clearStatus = () => {
    statusBox.hidden = true;
    statusBox.textContent = '';
    statusBox.className = 'form-status';
  };

  nameInput.addEventListener('blur', validateName);
  emailInput.addEventListener('blur', validateEmail);
  phoneInput.addEventListener('blur', validatePhone);
  messageInput.addEventListener('blur', validateMessage);
  messageInput.addEventListener('input', () => {
    updateCharHint();
    if (messageInput.getAttribute('aria-invalid') === 'true') validateMessage();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearStatus();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isMessageValid = validateMessage();

    if (!isNameValid || !isEmailValid || !isPhoneValid || !isMessageValid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const baseUrl = window.APP_CONFIG?.API_BASE_URL ?? '';
    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      message: messageInput.value.trim(),
      website: websiteInput ? websiteInput.value : ''
    };

    submitBtn.disabled = true;
    btnText.textContent = 'Sending Request...';

    try {
      const response = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to send your message right now.');
      }

      showStatus('success', result.message || 'Thank you! Your inquiry has been received.');
      form.reset();
      updateCharHint();
    } catch (error) {
      showStatus('error', error.message || 'Network error. Please try again shortly.');
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = 'Send Free Quote Request';
    }
  });
});
