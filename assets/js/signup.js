/* ── Chess NYC — Membership Signup ── */

function togglePassword() {
  const field = document.getElementById("pw");
  const btn = field.parentElement.querySelector(".eye-btn i");
  const isHidden = field.type === "password";
  field.type = isHidden ? "text" : "password";
  btn.className = isHidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
}

/* ── Helpers ── */
function selectField(name, label, options, required = false) {
  return `
    <div class="col-sm-6">
      <label class="field-label">${label}${required ? ' <span class="req">*</span>' : ""}</label>
      <select class="form-select" name="${name}"${required ? " required" : ""}>
        <option value="">Choose an option</option>
        ${options.map((o) => `<option value="${o.value ?? o}">${o.label ?? o}</option>`).join("")}
      </select>
    </div>`;
}

function inputField(
  name,
  label,
  type = "text",
  placeholder = "",
  required = false,
  colClass = "col-sm-6",
) {
  return `
    <div class="${colClass}">
      <label class="field-label">${label}${required ? ' <span class="req">*</span>' : ""}</label>
      <input type="${type}" class="form-control" name="${name}" placeholder="${placeholder}"${required ? " required" : ""} />
    </div>`;
}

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

function addStudent() {
  const container = document.getElementById("students-container");
  const count = container.children.length + 1;

  const block = document.createElement("div");
  block.className = "student-block";
  block.innerHTML = `
    <div class="student-header mb-3">
      <div class="student-title">
        <span class="student-num">${count}</span>
        Student ${count}
      </div>
      <button
        type="button"
        class="sr-remove"
        aria-label="Remove student ${count}"
        onclick="this.closest('.student-block').remove(); updateStudents();"
      >
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>

    <div class="row g-3">

      ${inputField(`student_name_${count}`, "Student Name", "text", "Full name", true, "col-12")}

      ${selectField(`competitive_${count}`, "How Competitive?", competitiveOpts, true)}
      ${selectField(`focus_${count}`, "How's Their Focus?", focusOpts, true)}
      ${selectField(`academics_${count}`, "Enjoy Academics?", academicsOpts, true)}
      ${selectField(`personality_${count}`, "Outgoing or Introverted?", personalityOpts, true)}
      ${selectField(`sports_${count}`, "Enjoy Sports?", sportsOpts, true)}
      ${selectField(`skill_${count}`, "Chess Skill Level", skillOpts, true)}
      ${selectField(`confidence_${count}`, "Confidence Level?", confidenceOpts, true)}
      ${selectField(`math_${count}`, "Like Math?", mathOpts, true)}

      ${inputField(`school_${count}`, "School (if applicable)", "text", "School name")}
      ${selectField(`grade_${count}`, "Grade (optional)", gradeOpts)}

      ${inputField(`classroom_${count}`, "Class Room", "text", "e.g. 2-210 — enter N/A for non-school programs", true, "col-12")}
      ${inputField(`dob_${count}`, "Date of Birth", "date", "", true)}
      ${inputField(`uscf_id_${count}`, "USCF Identification Number", "text", "Leave blank if none")}
      ${inputField(`non_uscf_${count}`, "For International Chess Competitors: Non-USCF rating? Please provide details here", "text", "Provide details if applicable", false, "col-12")}
      ${inputField(`uscf_rating_${count}`, "USCF Current Rating", "text", "e.g. 1200")}
      ${inputField(`extra_details_${count}`, "Please Provide Details Here", "text", "Any additional info", false, "col-12")}

    </div>
  `;

  container.appendChild(block);
  block.querySelector("input[type=text]").focus();
}

function updateStudents() {
  document.querySelectorAll(".student-block").forEach((block, i) => {
    const n = i + 1;
    block.querySelector(".student-num").textContent = n;
    const title = block.querySelector(".student-title");
    title.childNodes[title.childNodes.length - 1].textContent = ` Student ${n}`;
    block
      .querySelector(".sr-remove")
      .setAttribute("aria-label", `Remove student ${n}`);
  });
}

// Start with one student
addStudent();
