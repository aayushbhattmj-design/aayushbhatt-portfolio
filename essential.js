/* V40 — critical UI: independent of visual enhancements. */
(() => {
  'use strict';

  const init = () => {
    const form = document.getElementById('contact-form');

    if (form && !form.dataset.ajaxBound) {
      form.dataset.ajaxBound = 'true';

      form.addEventListener('submit', async event => {
        event.preventDefault();

        const submit = form.querySelector('.btn-submit-modern');
        const label = submit?.querySelector('span');
        const status = document.getElementById('form-status');

        if (submit) submit.disabled = true;
        if (submit) submit.setAttribute('aria-busy', 'true');
        if (label) label.textContent = 'Sending…';
        if (status) {
          status.textContent = 'Sending your message…';
          status.className = 'form-status is-sending';
        }

        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 15000);

        try {
          const response = await fetch('https://formsubmit.co/ajax/aayushbhatt.mj@gmail.com', {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new FormData(form),
            signal: controller.signal
          });

          let result = null;
          try { result = await response.json(); } catch (_) {}

          if (!response.ok || (result && (result.success === false || result.success === 'false'))) {
            throw new Error(result?.message || 'Unable to send your message.');
          }

          form.reset();
          if (status) {
            status.textContent = '✓ Message sent successfully. I’ll get back to you soon.';
            status.className = 'form-status is-success';
          }
          if (label) label.textContent = 'Message Sent';

          window.setTimeout(() => {
            if (label) label.textContent = 'Send Message';
            if (submit) {
              submit.disabled = false;
              submit.removeAttribute('aria-busy');
            }
          }, 2600);
        } catch (error) {
          console.error('Contact form error:', error);
          if (status) {
            status.textContent = error?.name === 'AbortError'
              ? '✕ The request took too long. Please try again or use WhatsApp/email.'
              : '✕ Couldn’t send the message. Please try again or use WhatsApp/email.';
            status.className = 'form-status is-error';
          }
          if (label) label.textContent = 'Try Again';
          if (submit) {
            submit.disabled = false;
            submit.removeAttribute('aria-busy');
          }
        } finally {
          window.clearTimeout(timeoutId);
        }
      });
    }

    const menuButton = document.getElementById('menu-btn');
    const menu = document.getElementById('nav-menu');

    if (!menuButton || !menu || menuButton.dataset.bound) return;
    menuButton.dataset.bound = 'true';

    const links = [...menu.querySelectorAll('a[href^="#"]')];
    const firstLink = links[0];

    const closeMenu = ({ returnFocus = false } = {}) => {
      menu.classList.remove('active');
      menuButton.classList.remove('active');
      document.body.classList.remove('nav-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      if (returnFocus) menuButton.focus({ preventScroll: true });
    };

    const openMenu = () => {
      menu.classList.add('active');
      menuButton.classList.add('active');
      document.body.classList.add('nav-open');
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.setAttribute('aria-label', 'Close navigation');
      window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 0);
    };

    menuButton.addEventListener('click', () => {
      if (menu.classList.contains('active')) closeMenu();
      else openMenu();
    });

    links.forEach(link => link.addEventListener('click', () => closeMenu()));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu({ returnFocus: true });
      }
    });

    document.addEventListener('click', event => {
      if (window.innerWidth <= 1024 &&
          menu.classList.contains('active') &&
          !menu.contains(event.target) &&
          !menuButton.contains(event.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && menu.classList.contains('active')) closeMenu();
    }, { passive: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
