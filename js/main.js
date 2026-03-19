/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  KIKANU GROUP — SHARED JAVASCRIPT  js/main.js                    ║
 * ║                                                                  ║
 * ║  Load on every page (before </body>):                            ║
 * ║    <script src="js/main.js" defer></script>                      ║
 * ║                                                                  ║
 * ║  Also add this inline script in every page <head>                ║
 * ║  BEFORE the Google Fonts link, to prevent flash of wrong theme:  ║
 * ║    <script>                                                      ║
 * ║      (function(){                                                ║
 * ║        var t = localStorage.getItem('kikanu-theme');             ║
 * ║        var isRE = document.documentElement                       ║
 * ║                     .getAttribute('data-page')==='real-estate';  ║
 * ║        if (t) document.documentElement.setAttribute(             ║
 * ║                 'data-theme', t);                                ║
 * ║        else if (isRE) document.documentElement.setAttribute(     ║
 * ║                        'data-theme','light');                    ║
 * ║      })();                                                       ║
 * ║    </script>                                                     ║
 * ║                                                                  ║
 * ║  Contains:                                                       ║
 * ║   1.  Dark/light mode toggle + localStorage persistence          ║
 * ║   2.  Progress bar (targets both #progress-bar and #pb)          ║
 * ║   3.  Nav scroll class (.scrolled on #navbar after 60px)         ║
 * ║   4.  Mobile hamburger open/close                                ║
 * ║   5.  window.closeNav()    — used by most subsidiary pages       ║
 * ║   6.  window.closeMobileNav() — used by capital.html only        ║
 * ║   7.  Scroll reveal (.reveal / .reveal-left → .visible)          ║
 * ║   8.  Custom cursor (.cursor-dot/.cursor-ring or #cd/#cr)        ║
 * ║   9.  Button ripple on .btn-primary / .btn-outline               ║
 * ║  10.  Section title wipe-in (clip-path reveal)                   ║
 * ║  11.  Divider draw (scaleX animation on .divider)                ║
 * ║  12.  Active nav link highlight while scrolling                  ║
 * ║  13.  window.KikanuUtils — shared helper functions               ║
 * ║          .animateCounter(el, target, duration)                   ║
 * ║          .staggerIn(container, selector, opts)                   ║
 * ║          .makeFormMailto(form, toEmail, subjectPrefix)           ║
 * ║          .applyTheme(theme)                                      ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

(function () {
  'use strict';

  /* ====================================================================
     1.  DARK / LIGHT MODE TOGGLE
     Key: 'kikanu-theme'  Values: 'dark' | 'light'
     Special case: real-estate.html has data-page="real-estate" on <html>
     and defaults to light. Every other page defaults to dark.
  ==================================================================== */
  var THEME_KEY    = 'kikanu-theme';
  var htmlEl       = document.documentElement;
  var dataPage     = htmlEl.getAttribute('data-page') || '';
  var isLightFirst = (dataPage === 'real-estate');

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    var thumb = document.getElementById('theme-thumb')          // most pages
             || document.querySelector('.theme-toggle-thumb');   // capital.html
    if (thumb) thumb.textContent = (theme === 'dark') ? '\u263E' : '\u2600';
    localStorage.setItem(THEME_KEY, theme);
  }

  var saved    = localStorage.getItem(THEME_KEY);
  var defTheme = isLightFirst ? 'light' : 'dark';
  applyTheme(saved || defTheme);

  var toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }


  /* ====================================================================
     2.  PROGRESS BAR
     index.html and real-estate.html use id="pb";
     all others use id="progress-bar".
  ==================================================================== */
  var pb = document.getElementById('progress-bar') || document.getElementById('pb');
  if (pb) {
    window.addEventListener('scroll', function () {
      var total = document.documentElement.scrollHeight - window.innerHeight;
      pb.style.width = (total > 0 ? Math.min(window.scrollY / total * 100, 100) : 0) + '%';
    }, { passive: true });
  }


  /* ====================================================================
     3.  NAV SCROLL CLASS
  ==================================================================== */
  var navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }


  /* ====================================================================
     4 & 5 & 6.  MOBILE HAMBURGER
     Most pages:    hamburger id="hamburger",  close fn = closeNav()
     capital.html:  hamburger id="nav-hamburger", close fn = closeMobileNav()
  ==================================================================== */
  var ham    = document.getElementById('hamburger') || document.getElementById('nav-hamburger');
  var mobNav = document.getElementById('nav-mobile');
  var navOpen = false;

  if (ham && mobNav) {
    ham.addEventListener('click', function () {
      navOpen = !navOpen;
      mobNav.classList.toggle('open', navOpen);
      ham.setAttribute('aria-expanded', String(navOpen));
      document.body.style.overflow = navOpen ? 'hidden' : '';
    });
  }

  // Exposed globally — called from onclick="closeNav()" in mobile nav links
  window.closeNav = function () {
    navOpen = false;
    if (mobNav) mobNav.classList.remove('open');
    if (ham)    ham.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  // Alias for capital.html which uses onclick="closeMobileNav()"
  window.closeMobileNav = window.closeNav;


  /* ====================================================================
     7.  SCROLL REVEAL
     Elements with .reveal or .reveal-left gain .visible on entry.
  ==================================================================== */
  var revObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-left').forEach(function (el) {
    revObs.observe(el);
  });


  /* ====================================================================
     8.  CUSTOM CURSOR
     index.html uses id="cd"/"cr";  all others use .cursor-dot/.cursor-ring
  ==================================================================== */
  var dot  = document.querySelector('.cursor-dot')  || document.getElementById('cd');
  var ring = document.querySelector('.cursor-ring') || document.getElementById('cr');

  if (dot && ring) {
    var mx = 0, my = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });

    (function animCursor() {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(animCursor);
    })();

    var cursorTargets = [
      'a', 'button', '[role="button"]',
      '.sub-card', '.service-card', '.practice-card',
      '.trust-card', '.pillar-card', '.pillar',
      '.testi-card', '.partner-card',
      '.geo-entry', '.hd-sub', '.vision-pillar',
      '.structure-card', '.founder-card',
      '.article-card', '.series-header', '.series-article',
      '.gallery-item', '.nairobi-card',
      '.inv-card', '.beneficiary-card', '.insight-card',
      '.product-card', '.estate-card'
    ].join(', ');

    document.querySelectorAll(cursorTargets).forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        ring.style.transform   = 'translate(-50%,-50%) scale(1.8)';
        ring.style.borderColor = 'rgba(201,168,76,.7)';
        ring.style.opacity     = '.8';
      });
      el.addEventListener('mouseleave', function () {
        ring.style.transform   = 'translate(-50%,-50%) scale(1)';
        ring.style.borderColor = 'rgba(201,168,76,.38)';
        ring.style.opacity     = '';
      });
    });
  }


  /* ====================================================================
     9.  BUTTON RIPPLE
  ==================================================================== */
  document.querySelectorAll('.btn-primary, .btn-outline').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var r    = document.createElement('span');
      r.className = 'btn-ripple';
      var rect    = btn.getBoundingClientRect();
      r.style.left = (e.clientX - rect.left  - 5) + 'px';
      r.style.top  = (e.clientY - rect.top   - 5) + 'px';
      btn.appendChild(r);
      setTimeout(function () { r.remove(); }, 600);
    });
  });


  /* ====================================================================
     10. SECTION TITLE WIPE-IN
     .section-title elements clip-path-reveal left-to-right on scroll.
  ==================================================================== */
  var titleObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.style.animation = 'titleWipe 0.9s cubic-bezier(0.16,1,0.3,1) forwards';
        titleObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.section-title').forEach(function (el) {
    el.style.opacity  = '0';
    el.style.clipPath = 'inset(0 100% 0 0)';
    titleObs.observe(el);
  });


  /* ====================================================================
     11. DIVIDER DRAW
  ==================================================================== */
  var divObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target;
        el.style.transformOrigin = 'left';
        el.style.transform       = 'scaleX(0)';
        el.style.transition      = 'transform 1.1s cubic-bezier(.16,1,.3,1)';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            el.style.transform = 'scaleX(1)';
          });
        });
        divObs.unobserve(el);
      }
    });
  }, { threshold: 1.0 });

  document.querySelectorAll('.divider').forEach(function (d) { divObs.observe(d); });


  /* ====================================================================
     12. ACTIVE NAV LINK HIGHLIGHT
  ==================================================================== */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a');

  if (sections.length && navLinks.length) {
    var activeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var id = '#' + e.target.id;
          navLinks.forEach(function (a) {
            a.style.color = (a.getAttribute('href') === id) ? 'var(--ivory)' : '';
          });
        }
      });
    }, { threshold: 0.35 });

    sections.forEach(function (s) { activeObs.observe(s); });
  }


  /* ====================================================================
     13. SHARED UTILITY HELPERS  window.KikanuUtils
  ==================================================================== */

  /**
   * animateCounter(el, target, duration)
   * Ease-out counter from 0 to target (string with optional suffix).
   * Values >= 1000 display as Xk.
   */
  function animateCounter(el, target, duration) {
    var num    = parseFloat(target);
    if (isNaN(num)) return;
    var suffix = String(target).replace(/[0-9.]/g, '');
    var start  = performance.now();
    function step(now) {
      var p    = Math.min((now - start) / duration, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      var val  = ease * num;
      var disp = Number.isInteger(num) ? Math.round(val) : parseFloat(val.toFixed(1));
      var show = disp >= 1000
        ? (disp / 1000).toFixed(disp % 1000 === 0 ? 0 : 1) + 'k'
        : disp;
      el.textContent = show + suffix;
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = (num >= 1000
          ? (num / 1000).toFixed(num % 1000 === 0 ? 0 : 1) + 'k'
          : num) + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  /**
   * staggerIn(container, selector, opts)
   * Fade-up stagger on child elements.
   * opts: { delay:80, initialDelay:0, x:0, y:18, scale:1 }
   */
  function staggerIn(container, selector, opts) {
    var o = Object.assign({ delay: 80, initialDelay: 0, x: 0, y: 18, scale: 1 }, opts);
    container.querySelectorAll(selector).forEach(function (item, i) {
      item.style.opacity   = '0';
      item.style.transform = 'translateY(' + o.y + 'px) translateX(' + o.x + 'px) scale(' + o.scale + ')';
      setTimeout(function () {
        item.style.transition = 'opacity .7s ease, transform .7s cubic-bezier(.16,1,.3,1)';
        item.style.opacity    = '1';
        item.style.transform  = 'translateY(0) translateX(0) scale(1)';
      }, o.initialDelay + i * o.delay);
    });
  }

  /**
   * makeFormMailto(form, toEmail, subjectPrefix)
   * Collects all form field values and opens mailto: link.
   */
  function makeFormMailto(form, toEmail, subjectPrefix) {
    var nameEl = form.querySelector('[autocomplete="name"]')
              || form.querySelector('[placeholder*="Name"]');
    var name   = nameEl ? nameEl.value.trim() : 'Visitor';
    var body   = subjectPrefix + '\n\nFrom: ' + name + '\n';
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'submit' || el.type === 'checkbox' || !el.value.trim()) return;
      var label = el.placeholder || el.getAttribute('aria-label') || el.name || 'Field';
      body += label + ': ' + el.value.trim() + '\n';
    });
    form.querySelectorAll('input[type="checkbox"]:checked').forEach(function (el) {
      body += (el.id || 'Option') + ': Yes\n';
    });
    window.location.href = 'mailto:' + toEmail
      + '?subject=' + encodeURIComponent(subjectPrefix + ' \u2014 from ' + name)
      + '&body='    + encodeURIComponent(body);
    return true;
  }

  // Expose publicly
  window.KikanuUtils = {
    animateCounter : animateCounter,
    staggerIn      : staggerIn,
    makeFormMailto : makeFormMailto,
    applyTheme     : applyTheme,
  };

}()); // end IIFE
