/**
 * ================================================================
 *  KIKANU GROUP — FRONT-END API CLIENT
 *  js/api.js
 *
 *  Add this to every page AFTER main.js:
 *    <script src="./js/api.js" defer></script>
 *
 *  This replaces all the mailto: form handlers with real API
 *  calls to the Cloudflare Workers backend.
 *  Change API_BASE to your deployed Worker URL after deployment.
 * ================================================================
 */

(function () {
  'use strict';

  // ── Change this after you deploy the Worker ─────────────────────
  // It will look like: https://kikanu-api.YOUR_NAME.workers.dev
  var API_BASE = 'https://kikanu-api.kikanu.workers.dev';

  // Get the current page slug from the data-page attribute on <html>
  var PAGE = document.documentElement.getAttribute('data-page') || 'index';


  // ================================================================
  //  UTILITY: submit a form to the API and show feedback to the user
  // ================================================================
  function apiSubmit(endpoint, payload, btn, successMsg) {
    var originalText = btn ? btn.textContent : '';

    if (btn) {
      btn.textContent = 'Sending…';
      btn.disabled    = true;
    }

    return fetch(API_BASE + endpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data.ok) {
        showBanner(successMsg || data.message || 'Sent. Thank you!', 'success');
        if (btn) {
          btn.textContent = '✓ Sent';
          btn.disabled    = false;
        }
        return data;
      } else {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }
    })
    .catch(function (err) {
      showBanner(err.message, 'error');
      if (btn) {
        btn.textContent = originalText;
        btn.disabled    = false;
      }
    });
  }


  // ================================================================
  //  CONTACT FORM — index.html (routes to correct subsidiary inbox)
  // ================================================================
  window.handleContact = function (e) {
    e.preventDefault();
    var form   = e.target;
    var btn    = form.querySelector('button[type="submit"]');
    var fields = collectFields(form);
    apiSubmit('/api/enquiry', Object.assign({ page: PAGE }, fields), btn,
      'Message received. We will be in touch within one business day.');
  };


  // ================================================================
  //  CONNECT FORM — capital.html (investor enquiry)
  // ================================================================
  window.handleConnect = function (e) {
    e.preventDefault();
    var form   = e.target;
    var btn    = form.querySelector('button[type="submit"]');
    var fields = collectFields(form);
    apiSubmit('/api/enquiry', Object.assign({ page: 'capital' }, fields), btn,
      'Enquiry received. Our team will respond within one business day.');
  };


  // ================================================================
  //  INQUIRY FORM — advocates.html (legal matter enquiry)
  // ================================================================
  window.handleInquiry = function (e) {
    e.preventDefault();
    var form   = e.target;
    var btn    = form.querySelector('button[type="submit"]');
    var fields = collectFields(form);
    apiSubmit('/api/enquiry', Object.assign({ page: 'advocates' }, fields), btn,
      'Enquiry received. A member of counsel will be in touch shortly.');
  };


  // ================================================================
  //  INVEST FORM — agro-farms.html (investment enquiry)
  // ================================================================
  window.handleInvest = function (e) {
    e.preventDefault();
    var form   = e.target;
    var btn    = form.querySelector('button[type="submit"]');
    var fields = collectFields(form);
    apiSubmit('/api/enquiry', Object.assign({ page: 'agro-farms' }, fields), btn,
      'Investment enquiry received. Our agro team will be in touch shortly.');
  };


  // ================================================================
  //  CONTACT FORM — real-estate.html (property enquiry)
  // ================================================================
  // handleContact is already defined above and uses PAGE = 'real-estate'
  // on that page automatically.


  // ================================================================
  //  DONATE FORM — foundation.html
  // ================================================================
  window.handleDonate = function (e) {
    e.preventDefault();
    var form      = e.target;
    var btn       = form.querySelector('button[type="submit"]');
    var amountEl  = form.querySelector('#donate-amount');
    var nameEl    = form.querySelector('[placeholder="Full Name"]');
    var emailEl   = form.querySelector('[type="email"]');
    var causeEl   = form.querySelector('select');
    var recurEl   = form.querySelector('.recurring-check');

    var payload = {
      name:       nameEl  ? nameEl.value.trim()  : '',
      email:      emailEl ? emailEl.value.trim() : '',
      amount_ugx: amountEl ? parseInt(amountEl.value, 10) : 0,
      cause:      causeEl  ? causeEl.value       : 'General Fund',
      recurring:  recurEl  ? recurEl.checked     : false,
    };

    if (!payload.email) { showBanner('Please enter your email address.', 'error'); return; }
    if (!payload.amount_ugx || payload.amount_ugx < 1000) {
      showBanner('Minimum donation is UGX 1,000.', 'error'); return;
    }

    if (btn) { btn.textContent = 'Preparing payment…'; btn.disabled = true; }

    fetch(API_BASE + '/api/donate/initiate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.ok && data.payment_link) {
        // Redirect to Flutterwave payment page
        window.location.href = data.payment_link;
      } else {
        throw new Error(data.error || 'Payment gateway error. Please try again.');
      }
    })
    .catch(function (err) {
      showBanner(err.message, 'error');
      if (btn) { btn.textContent = 'Donate ♥'; btn.disabled = false; }
    });
  };


  // ================================================================
  //  NEWSLETTER FORMS — foundation, advocates, real-estate
  // ================================================================
  window.handleNewsletter = function (e) {
    e.preventDefault();
    var form    = e.target;
    var btn     = form.querySelector('button[type="submit"]');
    var emailEl = form.querySelector('input[type="email"]') ||
                  form.querySelector('.nl-input');
    var email   = emailEl ? emailEl.value.trim() : '';

    if (!email) { showBanner('Please enter your email address.', 'error'); return; }

    apiSubmit('/api/subscribe', { email: email, source_page: PAGE }, btn,
      'Almost there! Check your email to confirm your subscription.');

    if (emailEl) emailEl.value = '';
  };

  // Alias used by advocates.html
  window.handleSubscribe = window.handleNewsletter;


  // ================================================================
  //  QUOTE FORM — meridian-logistics.html
  // ================================================================
  window.handleQuote = function (e) {
    e.preventDefault();
    var form   = e.target;
    var btn    = form.querySelector('button[type="submit"]');
    var fields = collectFields(form);
    apiSubmit('/api/quote', fields, btn,
      'Quote request received. Our team will respond within 2 business hours.');
  };


  // ================================================================
  //  DONATION AMOUNT SELECTOR — foundation.html
  //  (kept simple — just UI, no API call)
  // ================================================================
  window.setAmount = function (val, btn) {
    document.querySelectorAll('.amount-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    var inp = document.getElementById('donate-amount');
    if (!inp) return;
    if (val > 0) inp.value = val;
    else inp.focus();
  };


  // ================================================================
  //  HELPERS
  // ================================================================

  // Collect all named/placeholdered inputs from a form into a plain object
  function collectFields(form) {
    var data = {};
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'submit' || el.type === 'button') return;
      var key = el.name || el.id ||
                (el.placeholder || '').toLowerCase().replace(/\s+/g, '_') ||
                'field';
      // Map common placeholder names to clean keys
      var label = (el.placeholder || el.getAttribute('aria-label') || '').toLowerCase();
      if (label.includes('name'))         key = 'name';
      else if (label.includes('email'))   key = 'email';
      else if (label.includes('phone'))   key = 'phone';
      else if (label.includes('org'))     key = 'organisation';
      else if (label.includes('company')) key = 'company';
      else if (label.includes('origin'))  key = 'origin';
      else if (label.includes('dest'))    key = 'destination';
      else if (label.includes('weight'))  key = 'cargo_weight';
      else if (label.includes('message') || label.includes('matter') ||
               label.includes('tell'))    key = 'message';

      if (el.tagName === 'SELECT') key = 'subject';
      if (el.value.trim()) data[key] = el.value.trim();
    });
    return data;
  }

  // Show a dismissible banner at the top of the page
  function showBanner(message, type) {
    var existing = document.getElementById('kikanu-api-banner');
    if (existing) existing.remove();

    var banner = document.createElement('div');
    banner.id  = 'kikanu-api-banner';
    banner.style.cssText = [
      'position:fixed', 'top:0', 'left:0', 'right:0', 'z-index:99999',
      'padding:14px 24px', 'text-align:center',
      'font-family:sans-serif', 'font-size:14px', 'font-weight:600',
      'cursor:pointer',
      type === 'success'
        ? 'background:#2d5a2d;color:#f0ebe0;'
        : 'background:#8b1a1a;color:#f0ebe0;'
    ].join(';');
    banner.textContent = message + '  ✕';
    banner.addEventListener('click', function () { banner.remove(); });
    document.body.prepend(banner);

    // Auto-dismiss after 6 seconds
    setTimeout(function () { if (banner.parentNode) banner.remove(); }, 6000);
  }

}());
