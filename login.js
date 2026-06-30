// Syrma SGS Equipment Management System - Lamp Login Page Logic
import { signIn, redirectIfAuthenticated } from './auth.js';

const scene = document.getElementById('lampScene');
const pullHandle = document.getElementById('pullHandle');
const pullHint = document.getElementById('pullHint');
const loginCard = document.getElementById('loginCard');
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('loginSubmitBtn');
const submitBtnLabel = document.getElementById('loginSubmitBtnLabel');
const errorBox = document.getElementById('loginError');

let lampOn = false;

function turnLampOn() {
  if (lampOn) return;
  lampOn = true;
  scene.classList.add('lamp-on');
  if (pullHint) pullHint.classList.add('hidden');

  // Let the bulb glow animation play briefly before the form appears
  window.setTimeout(() => {
    if (loginCard) loginCard.classList.add('visible');
    if (emailInput) emailInput.focus({ preventScroll: true });
  }, 420);
}

if (pullHandle) {
  pullHandle.addEventListener('click', () => {
    pullHandle.classList.add('pulling');
    window.setTimeout(() => pullHandle.classList.remove('pulling'), 200);
    turnLampOn();
  });

  pullHandle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      turnLampOn();
    }
  });
}

function showError(message) {
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function hideError() {
  if (!errorBox) return;
  errorBox.classList.add('hidden');
}

function setSubmitting(isSubmitting, label) {
  if (!submitBtn) return;
  submitBtn.disabled = isSubmitting;
  if (submitBtnLabel) submitBtnLabel.textContent = label;
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    if (!email || !password) {
      showError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true, 'Signing in...');

    try {
      const { data, error } = await signIn(email, password);

      if (error) {
        const friendly = /invalid login credentials/i.test(error.message)
          ? 'Incorrect email or password. Please try again.'
          : error.message;
        showError(friendly);
        setSubmitting(false, 'Sign In');
        return;
      }

      if (!data || !data.session) {
        showError('Sign-in did not return a valid session. Please try again.');
        setSubmitting(false, 'Sign In');
        return;
      }

      setSubmitting(true, 'Welcome — redirecting...');
      window.location.replace('./index.html');
    } catch (err) {
      console.error('Unexpected sign-in error:', err);
      showError('Something went wrong while signing in. Please try again.');
      setSubmitting(false, 'Sign In');
    }
  });
}

// If the visitor already has a valid Supabase session, skip the lamp
// screen entirely and send them straight into the Equipment Tracker.
redirectIfAuthenticated();
