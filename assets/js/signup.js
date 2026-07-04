/* =====================================================
   Chess NYC - Membership Signup (Mobile First)
   ===================================================== */

function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  const btn = field.parentElement.querySelector(".eye-btn i");

  const hidden = field.type === "password";
  field.type = hidden ? "text" : "password";
  btn.className = hidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
}

/* ---------- PILL FIELD ---------- */

function pillField(
  name,
  label,
  options,
  required = false,
  icon = "",
  id = name,
) {
  return `
    <div class="col-12">
      <label class="field-label mb-2">
        ${icon ? `<i class="fa-solid fa-${icon} me-2"></i>` : ""}
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      <input
        type="hidden"
        id="${id}"
        name="${name}"
        ${required ? 'data-required="true"' : ""}
      />

      <div class="pill-scroll">
        <div class="mobile-pills" data-target="${id}">
          ${options
            .map(
              (opt) => `
            <button
              type="button"
              class="filter-tab"
              onclick="selectPill(this,'${id}','${opt}')"
            >
              ${opt}
            </button>
          `,
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
}

/* ---------- INPUT FIELD ---------- */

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
  return `
    <div class="${colClass}">
      <label class="field-label">
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      <div class="input-icon-wrap">
        ${icon ? `<i class="field-icon fa-solid fa-${icon}"></i>` : ""}

        <input
          type="${type}"
          class="form-control"
          id="${id}"
          name="${name}"
          placeholder="${placeholder}"
          ${required ? "required" : ""}
          ${extraAttrs}
        >
      </div>
    </div>
  `;
}

/* ---------- OPTIONS ---------- */

const competitiveOpts = [
  "Very Competitive",
  "Competitive",
  "Somewhat Competitive",
  "Not Competitive",
];

const focusOpts = ["Excellent", "Good", "Average", "Needs Improvement"];

const academicsOpts = ["Loves it", "Likes it", "Neutral", "Dislikes it"];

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
  "K",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];

/* ---------- PILL SELECT ---------- */

function selectPill(btn, inputId, value) {
  const group = btn.parentElement;

  group
    .querySelectorAll(".filter-tab")
    .forEach((b) => b.classList.remove("active"));

  btn.classList.add("active");

  document.getElementById(inputId).value = value;

  group.classList.remove("pill-invalid");
}

/* ---------- VALIDATION ---------- */

function validatePills() {
  let valid = true;
  let firstInvalid = null;

  document.querySelectorAll("input[data-required]").forEach((input) => {
    if (!input.value) {
      valid = false;

      const pillGroup = input.nextElementSibling
        ?.querySelector(".mobile-pills");

      pillGroup?.classList.add("pill-invalid");

      if (!firstInvalid) firstInvalid = pillGroup;
    }
  });

  // scroll the first invalid pill group into view so mobile users
  // actually see what needs fixing, instead of a silent blocked submit
  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return valid;
}

/* ---------- PASSWORD CHECK ---------- */

function checkPasswordsMatch() {
  const pw = document.getElementById("pw");
  const confirm = document.getElementById("pw-confirm");
  const feedback = document.getElementById("pw-match-feedback");

  if (!pw || !confirm) return true;

  if (confirm.value && pw.value !== confirm.value) {
    confirm.classList.add("is-invalid");
    feedback.classList.remove("d-none");
    return false;
  }

  confirm.classList.remove("is-invalid");
  feedback.classList.add("d-none");

  return true;
}

/* ---------- STUDENTS ---------- */

let studentUID = 0;

function addStudent() {
  const container = document.getElementById("students-container");

  studentUID++;

  const uid = studentUID;
  const num = container.querySelectorAll(".student-block").length + 1;

  const block = document.createElement("div");

  block.className = "student-block mb-4";

  block.innerHTML = `
    <div class="student-header mb-3">
      <div class="student-title">
        Student ${num}
      </div>

      <button
        type="button"
        class="sr-remove"
        onclick="
          this.closest('.student-block').remove();
          updateStudents();
        ">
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
        "Focus Level",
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
        "Personality",
        personalityOpts,
        true,
        "comments",
        `personality_${uid}`,
      )}

      ${pillField(
        `sports_${uid}`,
        "Sports",
        sportsOpts,
        true,
        "futbol",
        `sports_${uid}`,
      )}

      ${pillField(
        `skill_${uid}`,
        "Chess Skill",
        skillOpts,
        true,
        "chess-knight",
        `skill_${uid}`,
      )}

      ${pillField(
        `confidence_${uid}`,
        "Confidence",
        confidenceOpts,
        true,
        "bolt",
        `confidence_${uid}`,
      )}

      ${pillField(
        `math_${uid}`,
        "Math",
        mathOpts,
        true,
        "calculator",
        `math_${uid}`,
      )}

      ${pillField(
        `grade_${uid}`,
        "Grade",
        gradeOpts,
        false,
        "graduation-cap",
        `grade_${uid}`,
      )}

      ${inputField(
        `school_${uid}`,
        "School",
        "text",
        "School Name",
        false,
        "col-sm-6",
        "school",
      )}

      ${inputField(
        `dob_${uid}`,
        "Date of Birth",
        "date",
        "",
        true,
        "col-sm-6",
        "cake-candles",
      )}

    </div>
  `;

  container.appendChild(block);

  updateStudents();
}

function updateStudents() {
  const blocks = document.querySelectorAll(".student-block");

  blocks.forEach((b, i) => {
    b.querySelector(".student-title").textContent = `Student ${i + 1}`;
  });

  const count = document.getElementById("student-count");

  if (count)
    count.textContent = `${blocks.length} Student${
      blocks.length > 1 ? "s" : ""
    }`;
}

/* ---------- START ---------- */

document.addEventListener("DOMContentLoaded", () => {
  addStudent();

  document
    .getElementById("pw-confirm")
    ?.addEventListener("input", checkPasswordsMatch);

  // re-check match if the primary password field changes after
  // confirm was already filled in
  document
    .getElementById("pw")
    ?.addEventListener("input", checkPasswordsMatch);

  document.getElementById("signup-form")?.addEventListener("submit", (e) => {
    if (!checkPasswordsMatch() || !validatePills()) {
      e.preventDefault();
    }
  });
});