/* =====================================================
   Chess NYC - Membership Signup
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
function selectField(
  name,
  label,
  options,
  required = false,
  icon = "",
  id = name,
) {
  return `
    <div class="col-sm-6">
      <label class="field-label" for="${id}">
        ${label}
        ${required ? '<span class="req">*</span>' : ""}
      </label>

      <div class="ol-select-wrap">
        ${icon ? `<i class="ol-select-icon fa-solid fa-${icon}"></i>` : ""}

        <select
          class="form-select"
          id="${id}"
          name="${name}"
          ${required ? "required" : ""}
        >
          <option value="">Choose an option</option>

          ${options
            .map(
              (o) => `
                <option value="${o.value ?? o}">
                  ${o.label ?? o}
                </option>
              `,
            )
            .join("")}
        </select>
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

/* ---------- Options ---------- */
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

/* ---------- Student Counter ---------- */
let studentUID = 0;

/* ---------- Add Student ---------- */
function addStudent() {
  const container = document.getElementById("students-container");
  if (!container) return;

  studentUID++;
  const uid = studentUID;
  const displayNum = container.children.length + 1;

  const block = document.createElement("div");
  block.className = "student-block";
  block.dataset.uid = uid;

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

      ${selectField(
        `competitive_${uid}`,
        "How Competitive?",
        competitiveOpts,
        true,
        "trophy",
        `competitive_${uid}`,
      )}

      ${selectField(
        `focus_${uid}`,
        "How's Their Focus?",
        focusOpts,
        true,
        "eye",
        `focus_${uid}`,
      )}

      ${selectField(
        `academics_${uid}`,
        "Enjoy Academics?",
        academicsOpts,
        true,
        "book",
        `academics_${uid}`,
      )}

      ${selectField(
        `personality_${uid}`,
        "Outgoing or Introverted?",
        personalityOpts,
        true,
        "comments",
        `personality_${uid}`,
      )}

      ${selectField(
        `sports_${uid}`,
        "Enjoy Sports?",
        sportsOpts,
        true,
        "futbol",
        `sports_${uid}`,
      )}

      ${selectField(
        `skill_${uid}`,
        "Chess Skill Level",
        skillOpts,
        true,
        "chess-knight",
        `skill_${uid}`,
      )}

      ${selectField(
        `confidence_${uid}`,
        "Confidence Level?",
        confidenceOpts,
        true,
        "bolt",
        `confidence_${uid}`,
      )}

      ${selectField(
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

      ${selectField(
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
        "text",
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
        "col-12",
        "comment-dots",
        `extra_details_${uid}`,
      )}

    </div>
  `;

  container.appendChild(block);

  block.querySelector(".sr-remove").addEventListener("click", () => {
    block.remove();
    updateStudents();
  });

  updateStudents();

  const firstInput = block.querySelector("input[type='text']");
  if (firstInput) firstInput.focus();
}

/* ---------- Update Student Numbers ---------- */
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

/* ---------- Initialize ---------- */
document.addEventListener("DOMContentLoaded", () => {
  addStudent();

  const pwConfirm = document.getElementById("pw-confirm");

  if (pwConfirm) {
    pwConfirm.addEventListener("input", checkPasswordsMatch);
  }

  const form = document.getElementById("signup-form");

  if (form) {
    form.addEventListener("submit", (e) => {
      if (!checkPasswordsMatch()) {
        e.preventDefault();
        pwConfirm.focus();
      }
    });
  }
});
