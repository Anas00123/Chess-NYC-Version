/* =====================================================
   Chess NYC - Login (OTP + Password)
   Fully wired to api.js / config.js — no simulated timeouts.
   Matches backend schema exactly:
     OtpRequest      { email }
     OtpLoginRequest { email, otpCode }
     LoginRequest    { email, password }
     AuthResponse    { token, tokenType, email, role, refreshToken }
   ===================================================== */

(function () {
  const emailForm     = document.getElementById('emailForm');
  const passwordForm  = document.getElementById('passwordForm');
  const codeForm      = document.getElementById('codeForm');
  const successState  = document.getElementById('successState');
  const sessionState  = document.getElementById('sessionState');
  const otpStepsWrap  = document.getElementById('otpSteps');

  const otpTitle     = document.getElementById('otpTitle');
  const otpSubtitle  = document.getElementById('otpSubtitle');
  const steps        = document.querySelectorAll('#otpSteps .seg');

  const otpEmail      = document.getElementById('otpEmail');
  const emailError    = document.getElementById('emailError');
  const sendCodeBtn   = document.getElementById('sendCodeBtn');
  const sendCodeLabel = document.getElementById('sendCodeLabel');

  const maskedEmail  = document.getElementById('maskedEmail');
  const changeEmail  = document.getElementById('changeEmail');
  const codeBoxes    = [...document.querySelectorAll('#codeBoxes input')];
  const codeError    = document.getElementById('codeError');
  const verifyBtn    = document.getElementById('verifyBtn');
  const verifyLabel  = document.getElementById('verifyLabel');
  const resendLink   = document.getElementById('resendLink');
  const resendTimer  = document.getElementById('resendTimer');
  const resendCount  = document.getElementById('resendCount');

  // Password-mode elements
  const togglePasswordLogin = document.getElementById('togglePasswordLogin');
  const toggleOtpLogin      = document.getElementById('toggleOtpLogin');
  const pwEmail             = document.getElementById('pwEmail');
  const pwPassword          = document.getElementById('pwPassword');
  const pwToggleVisibility  = document.getElementById('pwToggleVisibility');
  const passwordError       = document.getElementById('passwordError');
  const pwSubmitBtn         = document.getElementById('pwSubmitBtn');
  const pwSubmitLabel       = document.getElementById('pwSubmitLabel');

  const DEFAULT_TITLE    = 'Sign in to continue';
  const DEFAULT_SUBTITLE = "No password needed — we'll email you a one-time code.";

  // Email carried between step 1 -> step 2 (OtpLoginRequest needs it again)
  let pendingEmail = '';

  function setLoading(btn, label, text, loading) {
    btn.disabled = loading;
    label.innerHTML = loading
      ? `<span class="spinner-border spinner-border-sm" role="status"></span> ${text}`
      : text;
  }

  function showError(box, message) {
    box.classList.remove('d-none');
    const span = box.querySelector('span');
    if (span && message) span.textContent = message;
  }

  function hideError(box) {
    box.classList.add('d-none');
  }

  function maskEmail(email) {
    const [user, domain] = email.split('@');
    if (!user || !domain) return email;
    const visible = user.slice(0, 1);
    return `${visible}${'*'.repeat(Math.max(user.length - 1, 2))}@${domain}`;
  }

  function showSuccessPopup(message, redirectUrl) {
    if (!document.getElementById('success-popup-styles')) {
      const style = document.createElement('style');
      style.id = 'success-popup-styles';
      style.innerHTML = `
        .success-pill-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(15, 10, 25, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        .success-pill-overlay.show {
          opacity: 1;
        }
        .success-pill-card {
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 20px;
          padding: 2rem 2.5rem;
          box-shadow: 0 25px 50px -12px rgba(76, 29, 149, 0.25);
          text-align: center;
          max-width: 400px;
          width: 90%;
          transform: translateY(30px) scale(0.95);
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .success-pill-overlay.show .success-pill-card {
          transform: translateY(0) scale(1);
        }
        .success-pill-icon {
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          font-size: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4);
          position: relative;
        }
        .success-pill-icon::after {
          content: '';
          position: absolute;
          inset: -6px;
          border: 2px solid #10b981;
          border-radius: 50%;
          opacity: 0;
          animation: success-pulse 1.8s infinite;
        }
        @keyframes success-pulse {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.3); opacity: 0; }
        }
        .success-pill-title {
          color: var(--purple-deep, #1e1b4b);
          font-weight: 800;
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }
        .success-pill-sub {
          color: #6b7280;
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
        }
        .success-pill-loader {
          height: 4px;
          width: 120px;
          background: #e5e7eb;
          border-radius: 2px;
          margin: 0 auto;
          overflow: hidden;
        }
        .success-pill-bar {
          height: 100%;
          background: linear-gradient(to right, var(--purple, #7c3aed), #db2777);
          width: 0%;
          border-radius: 2px;
          transition: width 1.8s linear;
        }
      `;
      document.head.appendChild(style);
    }

    const overlay = document.createElement('div');
    overlay.className = 'success-pill-overlay';
    overlay.innerHTML = `
      <div class="success-pill-card">
        <div class="success-pill-icon">
          <i class="fa-solid fa-check"></i>
        </div>
        <div class="success-pill-title">${message}</div>
        <div class="success-pill-sub">Welcome back! Redirecting you to your dashboard now.</div>
        <div class="success-pill-loader">
          <div class="success-pill-bar"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    setTimeout(() => {
      overlay.classList.add('show');
      const bar = overlay.querySelector('.success-pill-bar');
      if (bar) bar.style.width = '100%';
    }, 50);

    setTimeout(() => {
      window.location.href = redirectUrl;
    }, 2000);
  }

  function goToSuccess(role) {
    emailForm.classList.add('d-none');
    passwordForm.classList.add('d-none');
    codeForm.classList.add('d-none');
    otpStepsWrap.classList.add('d-none');
    successState.classList.remove('d-none');

    const userRole = role || 'USER';
    const redirectUrl = userRole === 'ADMIN' ? '/admin/index.html' : '/dashboard/dashboard.html';
    showSuccessPopup("Login Successful!", redirectUrl);
  }

  /**
   * Best-effort "already signed in" check. Since auth is cookie-based,
   * the only reliable way to know is to ask the server. /api/auth/refresh
   * requires a refreshToken body param we don't have client-side under a
   * pure-cookie model, so we probe a lightweight authenticated endpoint
   * instead and treat a non-401 response as "has a session."
   * Swap this for a dedicated /api/auth/me endpoint if the backend adds one.
   */
  async function checkExistingSession() {
    try {
      // silent401: true — this is a background probe, not a real navigation;
      // a 401 here just means "not logged in," it must never redirect.
      const students = await api.get(ENDPOINTS.STUDENTS, null, { silent401: true });
      return Array.isArray(students);
    } catch (err) {
      return false; // 401 or network error -> no session
    }
  }

  (async function initSessionCheck() {
    const hasSession = await checkExistingSession();
    if (hasSession) {
      emailForm.classList.add('d-none');
      passwordForm.classList.add('d-none');
      otpStepsWrap.classList.add('d-none');
      sessionState.classList.remove('d-none');
    }
  })();

  // ============================================================
  // MODE TOGGLE: OTP <-> Password
  // ============================================================
  togglePasswordLogin.addEventListener('click', function (e) {
    e.preventDefault();
    emailForm.classList.add('d-none');
    otpStepsWrap.classList.add('d-none');
    hideError(emailError);
    otpEmail.classList.remove('is-invalid');

    passwordForm.classList.remove('d-none');
    passwordForm.classList.add('fade-swap');
    otpTitle.textContent = 'Sign in with password';
    otpSubtitle.textContent = 'Enter your email and password to continue.';
  });

  toggleOtpLogin.addEventListener('click', function (e) {
    e.preventDefault();
    passwordForm.classList.add('d-none');
    hideError(passwordError);

    otpStepsWrap.classList.remove('d-none');
    emailForm.classList.remove('d-none');
    emailForm.classList.add('fade-swap');
    otpTitle.textContent = DEFAULT_TITLE;
    otpSubtitle.textContent = DEFAULT_SUBTITLE;
  });

  // ---- Show/hide password ----
  pwToggleVisibility.addEventListener('click', function () {
    const isHidden = pwPassword.type === 'password';
    pwPassword.type = isHidden ? 'text' : 'password';
    this.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    this.innerHTML = isHidden
      ? '<i class="fa-solid fa-eye-slash"></i>'
      : '<i class="fa-solid fa-eye"></i>';
  });

  // ---- Password login submit -> POST /api/auth/login ----
  passwordForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = pwEmail.value.trim();
    const password = pwPassword.value;

    hideError(passwordError);

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!validEmail || !password) {
      showError(passwordError, 'Enter a valid email and your password.');
      return;
    }

    setLoading(pwSubmitBtn, pwSubmitLabel, 'Signing in…', true);

    try {
      // Matches LoginRequest exactly: { email, password }
      const authResponse = await api.post(ENDPOINTS.AUTH.LOGIN, { email, password });

      if (authResponse?.token) {
        // Save token to cookie for api.js to read and send in Authorization header
        document.cookie = `accessToken=${authResponse.token}; path=/; max-age=86400; SameSite=Lax`;
      }
      if (authResponse?.role) {
        document.cookie = `userRole=${authResponse.role}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem('userRole', authResponse.role);
      }

      goToSuccess(authResponse?.role);
    } catch (err) {
      showError(passwordError, err.message || 'Invalid email or password.');
    } finally {
      setLoading(pwSubmitBtn, pwSubmitLabel, 'Sign In', false);
    }
  });

  // ============================================================
  // OTP FLOW
  // ============================================================

  // ---- Step 1: submit email -> POST /api/auth/otp/send ----
  emailForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = otpEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      showError(emailError, 'Enter a valid email address to continue.');
      otpEmail.classList.add('is-invalid');
      return;
    }
    hideError(emailError);
    otpEmail.classList.remove('is-invalid');

    setLoading(sendCodeBtn, sendCodeLabel, 'Sending code…', true);

    try {
      await api.post(ENDPOINTS.AUTH.OTP_SEND, { email });

      pendingEmail = email;
      maskedEmail.textContent = maskEmail(email);
      otpTitle.textContent = 'Enter your code';
      otpSubtitle.textContent = 'We sent a 6-digit code to your email.';
      steps[1].classList.add('active');

      emailForm.classList.add('d-none');
      codeForm.classList.remove('d-none');
      codeForm.classList.add('fade-swap');
      codeBoxes.forEach(b => (b.value = ''));
      codeBoxes[0].focus();
      startResendCooldown();
    } catch (err) {
      showError(emailError, err.message || 'Could not send code. Please try again.');
    } finally {
      setLoading(sendCodeBtn, sendCodeLabel, 'Send Code', false);
    }
  });

  // ---- Code box behavior: auto-advance, backspace, paste ----
  codeBoxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      box.value = box.value.replace(/[^0-9]/g, '').slice(0, 1);
      if (box.value && i < codeBoxes.length - 1) codeBoxes[i + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && i > 0) codeBoxes[i - 1].focus();
    });
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const digits = (e.clipboardData.getData('text') || '').replace(/[^0-9]/g, '').split('');
      digits.forEach((d, idx) => { if (codeBoxes[idx]) codeBoxes[idx].value = d; });
      const next = Math.min(digits.length, codeBoxes.length - 1);
      codeBoxes[next].focus();
    });
  });

  // ---- Change email: go back to step 1 ----
  changeEmail.addEventListener('click', function (e) {
    e.preventDefault();
    codeForm.classList.add('d-none');
    emailForm.classList.remove('d-none');
    emailForm.classList.add('fade-swap');
    otpTitle.textContent = DEFAULT_TITLE;
    otpSubtitle.textContent = DEFAULT_SUBTITLE;
    steps[1].classList.remove('active');
    codeBoxes.forEach(b => (b.value = ''));
  });

  // ---- Resend cooldown + real resend call ----
  let cooldownInterval;
  function startResendCooldown() {
    let n = 30;
    resendLink.classList.add('disabled');
    resendLink.classList.add('d-none');
    resendTimer.classList.remove('d-none');
    resendCount.textContent = n;
    clearInterval(cooldownInterval);
    cooldownInterval = setInterval(() => {
      n -= 1;
      resendCount.textContent = n;
      if (n <= 0) {
        clearInterval(cooldownInterval);
        resendTimer.classList.add('d-none');
        resendLink.classList.remove('d-none', 'disabled');
      }
    }, 1000);
  }

  resendLink.addEventListener('click', async function (e) {
    e.preventDefault();
    if (resendLink.classList.contains('disabled') || !pendingEmail) return;

    try {
      await api.post(ENDPOINTS.AUTH.OTP_SEND, { email: pendingEmail });
      startResendCooldown();
      codeBoxes.forEach(b => (b.value = ''));
      codeBoxes[0].focus();
    } catch (err) {
      showError(codeError, err.message || 'Could not resend the code. Please try again.');
    }
  });

  // ---- Step 2: submit code -> POST /api/auth/otp/login ----
  codeForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const otpCode = codeBoxes.map(b => b.value).join('');

    if (otpCode.length < 6) {
      showError(codeError, 'Enter all 6 digits to continue.');
      return;
    }

    setLoading(verifyBtn, verifyLabel, 'Verifying…', true);
    hideError(codeError);

    try {
      // Matches OtpLoginRequest exactly: { email, otpCode }
      const authResponse = await api.post(ENDPOINTS.AUTH.OTP_LOGIN, {
        email: pendingEmail,
        otpCode
      });

      if (authResponse?.token) {
        // Save token to cookie for api.js to read and send in Authorization header
        document.cookie = `accessToken=${authResponse.token}; path=/; max-age=86400; SameSite=Lax`;
      }
      if (authResponse?.role) {
        document.cookie = `userRole=${authResponse.role}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem('userRole', authResponse.role);
      }

      goToSuccess(authResponse?.role);
    } catch (err) {
      showError(codeError, err.message || "That code didn't match. Check your inbox and try again.");
      codeBoxes.forEach(b => (b.value = ''));
      codeBoxes[0].focus();
    } finally {
      setLoading(verifyBtn, verifyLabel, 'Verify & Sign In', false);
    }
  });

  document.getElementById('proceedBtn').addEventListener('click', function () {
    window.location.href = '/product/shop.html';
  });

  document.getElementById('continueToProducts').addEventListener('click', function () {
    window.location.href = '/product/shop.html';
  });
})();