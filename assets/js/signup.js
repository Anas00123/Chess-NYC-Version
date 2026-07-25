/* =====================================================
   Chess NYC - Membership Signup (Wizard)
   Fully wired to api.js / config.js — no static submission.
   ===================================================== */

/* ---------- Password Visibility Toggle ---------- */
function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  const icon = field.parentElement?.querySelector(".eye-btn i");
  const isHidden = field.type === "password";

  field.type = isHidden ? "text" : "password";

  if (icon) {
    icon.className = isHidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
  }
}

/* ---------- Field Helpers ---------- */

function rangeField(name, label, options, required = false, icon = "", id = name) {
  const max = options.length - 1;
  const optId = id;

  return `
    <div class="col-sm-6">
      <label class="field-label" for="${optId}">
        ${icon ? `<i class="fa-solid fa-${icon} pill-field-icon"></i>` : ""}
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      <div class="range-field-wrap">
        <input
          type="range"
          class="form-range range-input"
          id="${optId}"
          name="${name}"
          min="0"
          max="${max}"
          step="1"
          value="0"
          data-labels='${JSON.stringify(options)}'
          ${required ? "required" : ""}
        />
        <div class="range-value-bubble" id="${optId}_bubble">${options[0]}</div>
      </div>
    </div>
  `;
}

function pillField(name, label, options, required = false, icon = "", id = name) {
  const pills = options
    .map((o, i) => {
      const value = o.value ?? o;
      const text = o.label ?? o;
      const optId = `${id}_${i}`;
      return `
        <input
          type="radio"
          class="btn-check"
          name="${name}"
          id="${optId}"
          value="${value}"
          ${required ? "required" : ""}
        />
        <label class="pill-btn" for="${optId}">${text}</label>
      `;
    })
    .join("");

  return `
    <div class="col-sm-6">
      <label class="field-label">
        ${icon ? `<i class="fa-solid fa-${icon} pill-field-icon"></i>` : ""}
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      <div class="pill-group-scroll">
        <div class="pill-group" role="radiogroup" aria-label="${label}">
          ${pills}
        </div>
      </div>
    </div>
  `;
}

function inputField(
  name,
  label,
  type = "text",
  placeholder = "",
  required = false,
  colClass = "col-sm-6",
  icon = "",
  id = name,
  extraAttrs = "",
) {
  const input = `
    <input
      type="${type}"
      class="form-control"
      id="${id}"
      name="${name}"
      placeholder="${placeholder}"
      ${required ? "required" : ""}
      ${extraAttrs}
    />
  `;

  return `
    <div class="${colClass}">
      <label class="field-label" for="${id}">
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      ${
        icon
          ? `
          <div class="input-icon-wrap">
            <i class="field-icon fa-solid fa-${icon}"></i>
            ${input}
          </div>
        `
          : input
      }
    </div>
  `;
}

/* ---------- Options ----------
   Each pill list is ordered "best/highest" -> "lowest" to match how the
   UI reads naturally. When mapped to the backend's 1-10 integer scale,
   index 0 = 10, last index = 1, evenly spread. See levelFromPillIndex(). */
const competitiveOpts = [
  "Very Competitive",
  "Competitive",
  "Somewhat Competitive",
  "Not Competitive",
];

const focusOpts = ["Excellent", "Good", "Average", "Needs Improvement"];

const academicsOpts = ["Loves it", "Likes it", "Neutral", "Dislikes it"];

// Backend PersonalityType enum only has OUTGOING / INTROVERTED.
// First half of this list maps to OUTGOING, second half to INTROVERTED.
const personalityOpts = [
  "Very Outgoing",
  "Outgoing",
  "Introverted",
  "Very Introverted",
];

const sportsOpts = [
  "Loves Sports",
  "Likes Sports",
  "Neutral",
  "Dislikes Sports",
];

const skillOpts = ["Beginner", "Novice", "Intermediate", "Advanced", "Expert"];

const confidenceOpts = [
  "Very Confident",
  "Confident",
  "Somewhat Confident",
  "Not Confident",
];

const mathOpts = ["Loves Math", "Likes Math", "Neutral", "Dislikes Math"];

const gradeOpts = [
  "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
];

/* ---------- Student Counter ---------- */
let studentUID = 0;

/* ---------- Add Student ---------- */
function addStudent(focusNewCard = true) {
  const container = document.getElementById("students-container");
  if (!container) return;

  studentUID++;
  const uid = studentUID;
  const displayNum = container.children.length + 1;

  const block = document.createElement("div");
  block.className = "student-block";
  block.dataset.uid = uid;
  block.id = `student-block-${uid}`;

  block.innerHTML = `
    <div class="student-header mb-3">
      <div class="student-title">
        <span class="student-num">${displayNum}</span>
        Student ${displayNum}
      </div>

      <button
        type="button"
        class="sr-remove"
        aria-label="Remove student"
      >
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>

    <div class="row g-3">

      ${inputField(
        `student_name_${uid}`,
        "Student Name",
        "text",
        "Full name",
        true,
        "col-12",
        "user",
        `student_name_${uid}`,
      )}

      ${pillField(
        `competitive_${uid}`,
        "How Competitive?",
        competitiveOpts,
        true,
        "trophy",
        `competitive_${uid}`,
      )}

      ${pillField(
        `focus_${uid}`,
        "How's Their Focus?",
        focusOpts,
        true,
        "eye",
        `focus_${uid}`,
      )}

      ${pillField(
        `academics_${uid}`,
        "Enjoy Academics?",
        academicsOpts,
        true,
        "book",
        `academics_${uid}`,
      )}

      ${pillField(
        `personality_${uid}`,
        "Outgoing or Introverted?",
        personalityOpts,
        true,
        "comments",
        `personality_${uid}`,
      )}

      ${pillField(
        `sports_${uid}`,
        "Enjoy Sports?",
        sportsOpts,
        true,
        "futbol",
        `sports_${uid}`,
      )}

      ${pillField(
        `skill_${uid}`,
        "Chess Skill Level",
        skillOpts,
        true,
        "chess-knight",
        `skill_${uid}`,
      )}

      ${pillField(
        `confidence_${uid}`,
        "Confidence Level?",
        confidenceOpts,
        true,
        "bolt",
        `confidence_${uid}`,
      )}

      ${pillField(
        `math_${uid}`,
        "Like Math?",
        mathOpts,
        true,
        "calculator",
        `math_${uid}`,
      )}

      ${inputField(
        `school_${uid}`,
        "School (if applicable)",
        "text",
        "School name",
        false,
        "col-sm-6",
        "school",
        `school_${uid}`,
      )}

      ${rangeField(
        `grade_${uid}`,
        "Grade (optional)",
        gradeOpts,
        false,
        "graduation-cap",
        `grade_${uid}`,
      )}

      ${inputField(
        `classroom_${uid}`,
        "Class Room",
        "text",
        "e.g. 2-210 — enter N/A for non-school programs",
        true,
        "col-12",
        "door-open",
        `classroom_${uid}`,
      )}

      ${inputField(
        `dob_${uid}`,
        "Date of Birth",
        "date",
        "",
        true,
        "col-sm-6",
        "cake-candles",
        `dob_${uid}`,
      )}

      ${inputField(
        `uscf_id_${uid}`,
        "USCF Identification Number",
        "text",
        "Leave blank if none",
        false,
        "col-sm-6",
        "id-card",
        `uscf_id_${uid}`,
      )}

      ${inputField(
        `non_uscf_${uid}`,
        "For International Chess Competitors: Non-USCF rating? Please provide details here",
        "text",
        "Provide details if applicable",
        false,
        "col-12",
        "earth-americas",
        `non_uscf_${uid}`,
      )}

      ${inputField(
        `uscf_rating_${uid}`,
        "USCF Current Rating",
        "number",
        "e.g. 1200",
        false,
        "col-sm-6",
        "chess-king",
        `uscf_rating_${uid}`,
      )}

      ${inputField(
        `extra_details_${uid}`,
        "Please Provide Details Here",
        "text",
        "Any additional info",
        false,
        "col-6",
        "comment-dots",
        `extra_details_${uid}`,
      )}

    </div>
  `;

  container.appendChild(block);

  /* Sync range slider's live label bubble */
  block.querySelectorAll(".range-input").forEach((rangeEl) => {
    const labels = JSON.parse(rangeEl.dataset.labels);
    const bubble = document.getElementById(`${rangeEl.id}_bubble`);
    const updateBubble = () => {
      if (bubble) bubble.textContent = labels[rangeEl.value];
    };
    rangeEl.addEventListener("input", updateBubble);
    updateBubble();
  });

  block.querySelector(".sr-remove").addEventListener("click", () => {
    if (document.querySelectorAll(".student-block").length <= 1) {
      alert("At least one student is required to register.");
      return;
    }
    block.remove();
    updateStudents();
  });

  updateStudents();

  if (focusNewCard) {
    const tab = document.querySelector(`.sw-student-tab[data-target="student-block-${uid}"]`);
    if (tab) {
      document.querySelectorAll(".sw-student-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    }
    const firstInput = block.querySelector("input[type='text']");
    if (firstInput) firstInput.focus({ preventScroll: true });
    block.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* ---------- Update Student Numbers + Tabs ---------- */
function updateStudents() {
  const blocks = document.querySelectorAll(".student-block");

  blocks.forEach((block, index) => {
    const num = index + 1;

    block.querySelector(".student-num").textContent = num;
    block.querySelector(".student-title").innerHTML = `
      <span class="student-num">${num}</span>
      Student ${num}
    `;
  });

  const counter = document.getElementById("student-count");

  if (counter) {
    counter.textContent = `${blocks.length} Student${
      blocks.length === 1 ? "" : "s"
    }`;
  }

  renderStudentTabs();
}

/* ---------- Mobile student tab strip ---------- */
function renderStudentTabs() {
  const tabWrap = document.getElementById("sw-student-tabs");
  if (!tabWrap) return;

  const blocks = document.querySelectorAll(".student-block");
  tabWrap.innerHTML = "";

  blocks.forEach((block, index) => {
    const num = index + 1;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sw-student-tab";
    btn.dataset.target = block.id;
    btn.innerHTML = `<span class="sw-tab-num">${num}</span> Student ${num}`;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".sw-student-tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      block.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    tabWrap.appendChild(btn);
  });

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "sw-student-tab";
  addBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Add`;
  addBtn.addEventListener("click", () => addStudent());
  tabWrap.appendChild(addBtn);

  if (blocks.length) {
    tabWrap.firstElementChild.classList.add("active");
  }
}

/* ---------- Password Validation ---------- */
function checkPasswordsMatch() {
  const pw = document.getElementById("pw");
  const confirm = document.getElementById("pw-confirm");
  const feedback = document.getElementById("pw-match-feedback");

  if (!pw || !confirm || !feedback) return true;

  if (confirm.value && pw.value !== confirm.value) {
    confirm.classList.add("is-invalid");
    feedback.classList.remove("d-none");
    return false;
  }

  confirm.classList.remove("is-invalid");
  feedback.classList.add("d-none");
  return true;
}

/* ---------- Wizard Step Navigation ---------- */
function shakeInvalid(el) {
  el.classList.remove("sw-shake");
  void el.offsetWidth;
  el.classList.add("sw-shake");
}

function goToStep(stepNum) {
  const panels = document.querySelectorAll(".sw-panel");
  const progress = document.querySelector(".sw-progress");

  panels.forEach((panel) => {
    panel.classList.toggle("sw-active", Number(panel.dataset.step) === stepNum);
  });

  if (progress) {
    progress.classList.toggle("sw-on-step-2", stepNum === 2);
  }

  const activePanel = document.querySelector(`.sw-panel[data-step="${stepNum}"]`);
  if (activePanel) {
    activePanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Backend requires password.length >= 8 (RegisterRequest.password minLength: 8).
// HTML currently has minlength="6" — update that attribute + the hint text
// in signup.html to say "at least 8 characters" so users aren't misled.
const MIN_PASSWORD_LENGTH = 8;

function validateStep1() {
  const email = document.getElementById("signup-email");
  const pw = document.getElementById("pw");
  let valid = true;

  if (!email.checkValidity()) {
    shakeInvalid(email.closest(".input-icon-wrap") || email);
    email.classList.add("is-invalid");
    valid = false;
  } else {
    email.classList.remove("is-invalid");
  }

  if (!pw.checkValidity() || pw.value.length < MIN_PASSWORD_LENGTH) {
    shakeInvalid(pw.closest(".input-icon-wrap") || pw);
    pw.classList.add("is-invalid");
    valid = false;
  } else {
    pw.classList.remove("is-invalid");
  }

  return valid;
}

/* =====================================================
   Payload Building — maps wizard UI state to the exact
   backend schema (RegisterRequest / StudentRequestDto)
   ===================================================== */

function stringValue(groupName) {
  const checked = document.querySelector(`input[name="${groupName}"]:checked`);
  return checked ? checked.value : undefined;
}

function textValue(id) {
  const el = document.getElementById(id);
  const val = el?.value?.trim();
  return val ? val : undefined;
}

function numberValue(id) {
  const el = document.getElementById(id);
  if (!el || el.value === "") return undefined;
  const num = Number(el.value);
  return Number.isNaN(num) ? undefined : num;
}

/**
 * Builds one StudentRequestDto-shaped object from a student block's uid.
 * Required fields (name, dob, classRoom) are validated separately before
 * this is called — see collectAndValidateStudents().
 */
function buildStudentPayload(uid) {
  return {
    name: textValue(`student_name_${uid}`),
    dob: textValue(`dob_${uid}`), // <input type="date"> already yields YYYY-MM-DD
    school: textValue(`school_${uid}`),
    grade: (() => {
      const rangeEl = document.getElementById(`grade_${uid}`);
      if (!rangeEl) return undefined;
      const labels = JSON.parse(rangeEl.dataset.labels || "[]");
      return labels[rangeEl.value];
    })(),
    classRoom: textValue(`classroom_${uid}`),
    uscfId: textValue(`uscf_id_${uid}`),
    uscfCurrentRating: numberValue(`uscf_rating_${uid}`),
    internationalRatingDetails: textValue(`non_uscf_${uid}`),
    competitiveLevel: stringValue(`competitive_${uid}`),
    focusLevel: stringValue(`focus_${uid}`),
    academicsLevel: stringValue(`academics_${uid}`),
    personalityType: stringValue(`personality_${uid}`),
    sportsInterestLevel: stringValue(`sports_${uid}`),
    chessSkillLevel: stringValue(`skill_${uid}`),
    confidenceLevel: stringValue(`confidence_${uid}`),
    mathInterestLevel: stringValue(`math_${uid}`),
    additionalNotes: textValue(`extra_details_${uid}`)
  };
}

/**
 * Validates every rendered student block against the backend's required
 * fields (name, dob, classRoom) before we ever call the API.
 * Returns { valid, errors, students }.
 */
function collectAndValidateStudents() {
  const blocks = document.querySelectorAll(".student-block");
  const errors = [];
  const students = [];

  blocks.forEach((block, idx) => {
    const uid = block.dataset.uid;
    const payload = buildStudentPayload(uid);
    const num = idx + 1;

    if (!payload.name) errors.push(`Student ${num}: name is required.`);
    if (!payload.dob) errors.push(`Student ${num}: date of birth is required.`);
    if (!payload.classRoom) errors.push(`Student ${num}: classroom is required.`);

    // Strip undefined keys so we send a clean payload
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
    students.push(payload);
  });

  if (students.length === 0) {
    errors.push("At least one student is required to register.");
  }

  return { valid: errors.length === 0, errors, students };
}

function showFormErrors(messages) {
  let box = document.getElementById("register-errors");
  if (!box) {
    box = document.createElement("div");
    box.id = "register-errors";
    box.className = "mb-3";
    const activePanel = document.querySelector(".sw-panel.sw-active");
    activePanel?.prepend(box);
  }
  box.innerHTML = messages
    .map((m) => `<p class="text-danger" style="font-size:0.8rem;margin:2px 0;">${m}</p>`)
    .join("");
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function clearFormErrors() {
  const box = document.getElementById("register-errors");
  if (box) box.innerHTML = "";
}

/* ---------- Real Submission ---------- */
async function handleSignupSubmit(e) {
  e.preventDefault();
  clearFormErrors();

  if (!checkPasswordsMatch()) {
    document.getElementById("pw-confirm")?.focus();
    return;
  }

  if (!validateStep1()) {
    goToStep(1);
    return;
  }

  const { valid, errors, students } = collectAndValidateStudents();
  if (!valid) {
    goToStep(2);
    showFormErrors(errors);
    return;
  }

  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("pw").value;

  const submitBtn = document.querySelector('.sw-panel[data-step="2"] button[type="submit"]');
  const originalLabel = submitBtn?.innerHTML;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Registering...`;
  }

  try {
    // Matches RegisterRequest exactly: { email, password, students: StudentRequestDto[] }
    const authResponse = await api.post(ENDPOINTS.AUTH.REGISTER, {
      email,
      password,
      students
    });

    if (authResponse?.token) {
      // Save token to cookie for api.js to read
      document.cookie = `accessToken=${authResponse.token}; path=/; max-age=86400; SameSite=Lax`;
    }
    if (authResponse?.role) {
      document.cookie = `userRole=${authResponse.role}; path=/; max-age=86400; SameSite=Lax`;
      localStorage.setItem('userRole', authResponse.role);
    }

    const role = authResponse?.role || 'USER';
    const redirectUrl = role === 'ADMIN' ? '/admin/index.html' : '/dashboard/dashboard.html';
    showSuccessPopup("Registration Successful!", redirectUrl);
  } catch (err) {
    const messages = err.body?.errors || [err.message || "Registration failed. Please try again."];
    showFormErrors(messages);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  }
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
      <div class="success-pill-sub">Registration successful! Redirecting you to your dashboard now.</div>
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

/* ---------- Initialize ---------- */
document.addEventListener("DOMContentLoaded", () => {
  addStudent(false);

  const pwConfirm = document.getElementById("pw-confirm");
  if (pwConfirm) {
    pwConfirm.addEventListener("input", checkPasswordsMatch);
  }

  const continueBtn = document.getElementById("sw-continue-btn");
  if (continueBtn) {
    continueBtn.addEventListener("click", () => {
      if (validateStep1()) {
        goToStep(2);
      }
    });
  }

  const backBtn = document.getElementById("sw-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      goToStep(1);
    });
  }

  const addStudentBtn = document.getElementById("add-student-btn");
  if (addStudentBtn) {
    addStudentBtn.addEventListener("click", () => addStudent());
  }

  const form = document.getElementById("signup-form");
  if (form) {
    form.addEventListener("submit", handleSignupSubmit);
  }
});