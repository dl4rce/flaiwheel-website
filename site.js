// Consent Banner Logic
function acceptConsent() {
    localStorage.setItem('flaiwheel_ga_consent', 'accepted');
    document.getElementById('consent-banner').classList.add('hidden');
    // Load Google Analytics after consent
    loadGoogleAnalytics();
}

function rejectConsent() {
    localStorage.setItem('flaiwheel_ga_consent', 'rejected');
    document.getElementById('consent-banner').classList.add('hidden');
}

// Show consent banner only if no prior decision
document.addEventListener('DOMContentLoaded', function() {
    var gaConsent = localStorage.getItem('flaiwheel_ga_consent');
    if (gaConsent) {
        document.getElementById('consent-banner').classList.add('hidden');
    }

    // Beta form: reCAPTCHA v3 token + AJAX submit (required by Formspree when Custom reCAPTCHA V3 is enabled)
    var RECAPTCHA_SITE_KEY = '6Lejg5YsAAAAAC5ywD_F8WlpFle7x_2yL-iI_bJv';

    function showBetaSuccess(form) {
        form.classList.add('submitted');
        var msg = form.querySelector('.beta-form-success');
        if (msg) msg.removeAttribute('hidden');
    }
    var betaForm = document.getElementById('beta-form');
    if (betaForm) {
        if (window.location.hash === '#beta-success') {
            showBetaSuccess(betaForm);
        } else {
            betaForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var form = e.target;
                var btn = form.querySelector('button[type="submit"]');
                var fd = new FormData(form);
                btn.disabled = true;
                btn.textContent = '...';
                function resetBtn() {
                    btn.disabled = false;
                    btn.textContent = 'JOIN THE BETA';
                }
                function postToFormspree() {
                    fetch(form.action, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
                        .then(function(r) {
                            if (r.ok) {
                                showBetaSuccess(form);
                                window.history.replaceState(null, '', '#beta-success');
                            } else {
                                resetBtn();
                                alert('Something went wrong. Please try again or email info@4rce.com');
                            }
                        })
                        .catch(function() {
                            resetBtn();
                            alert('Something went wrong. Please try again or email info@4rce.com');
                        });
                }
                if (typeof grecaptcha === 'undefined') {
                    resetBtn();
                    alert('Could not load verification. Please refresh the page or email info@4rce.com');
                    return;
                }
                grecaptcha.ready(function() {
                    grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'beta_signup' }).then(function(token) {
                        fd.append('g-recaptcha-response', token);
                        postToFormspree();
                    }).catch(function() {
                        resetBtn();
                        alert('Verification failed. Please try again or email info@4rce.com');
                    });
                });
            });
        }
    }
});


var menuButton = document.querySelector('.menu-toggle');
var navigation = document.getElementById('primary-links');
menuButton.addEventListener('click', function() {
    var expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    navigation.classList.toggle('is-open', !expanded);
});
navigation.addEventListener('click', function(event) {
    if (event.target.closest('a')) {
        menuButton.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
    }
});
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        menuButton.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
        menuButton.focus();
    }
});
document.querySelector('.copy-button').addEventListener('click', function() {
    var status = document.getElementById('copy-status');
    var command = document.getElementById('install-command').textContent.trim();
    if (!navigator.clipboard) {
        status.textContent = 'Select the command and copy it manually.';
        return;
    }
    navigator.clipboard.writeText(command).then(function() {
        status.textContent = 'Installation command copied.';
    }).catch(function() {
        status.textContent = 'Copy unavailable. Select the command and copy it manually.';
    });
});

function trackEvent(name, parameters) {
    if (localStorage.getItem('flaiwheel_ga_consent') === 'accepted') {
        gtag('event', name, parameters);
    }
}
document.querySelectorAll('a, button').forEach(function(element) {
    element.addEventListener('click', function() {
        var href = element.getAttribute('href') || '';
        var name = href === '#install' ? 'install'
            : href.includes('github.com/dl4rce/flaiwheel') ? 'github'
            : href.includes('mailto:info') ? 'contact'
            : href === '#pricing' ? 'pricing'
            : href === '#beta' || element.closest('#beta-form') ? 'beta' : '';
        if (name) trackEvent('cta_click', { cta_name: name });
    });
});
var scrollTracked = {};
window.addEventListener('scroll', function() {
    var available = document.documentElement.scrollHeight - window.innerHeight;
    var percentage = available > 0 ? Math.round(window.scrollY / available * 100) : 0;
    [25, 50, 75, 90].forEach(function(depth) {
        if (percentage >= depth && !scrollTracked[depth] && localStorage.getItem('flaiwheel_ga_consent') === 'accepted') {
            scrollTracked[depth] = true;
            trackEvent('scroll_depth', { scroll_percent: depth });
        }
    });
}, { passive: true });
if (window.IntersectionObserver) {
    var sectionObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) trackEvent('section_view', { section_id: entry.target.id });
        });
    }, { threshold: 0.3 });
    document.querySelectorAll('section[id]').forEach(function(section) {
        sectionObserver.observe(section);
    });
}
