/**
 * Registration flow for Chess NYC.
 * Requires config.js and api.js loaded first.
 *
 * Matches backend schema exactly:
 *   RegisterRequest { email, password (min 8), students: StudentRequestDto[] (min 1) }
 *   StudentRequestDto requires: name, dob, classRoom (all non-empty)
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates a single student object against backend-required fields.
 * Returns an array of error strings (empty array = valid).
 */
function validateStudent(student, index) {
  const errors = [];
  const label = `Student ${index + 1}`;

  if (!student.name || !student.name.trim()) {
    errors.push(`${label}: name is required.`);
  }
  if (!student.dob) {
    errors.push(`${label}: date of birth is required.`);
  } else if (Number.isNaN(Date.parse(student.dob))) {
    errors.push(`${label}: date of birth is invalid.`);
  }
  if (!student.classRoom || !student.classRoom.trim()) {
    errors.push(`${label}: classroom is required.`);
  }

  // Optional numeric fields (1-10) — only validate range if provided
  const scaledFields = [
    "competitiveLevel", "focusLevel", "academicsLevel",
    "sportsInterestLevel", "chessSkillLevel", "confidenceLevel", "mathInterestLevel"
  ];
  scaledFields.forEach((field) => {
    const val = student[field];
    if (val !== undefined && val !== null && val !== "") {
      const num = Number(val);
      if (Number.isNaN(num) || num < 1 || num > 10) {
        errors.push(`${label}: ${field} must be between 1 and 10.`);
      }
    }
  });

  return errors;
}

/**
 * Validates the full registration payload before it ever hits the network.
 * Returns { valid: boolean, errors: string[] }
 */
function validateRegisterPayload(payload) {
  const errors = [];

  if (!payload.email || !payload.email.trim()) {
    errors.push("Email is required.");
  } else if (!EMAIL_REGEX.test(payload.email.trim())) {
    errors.push("Email format is invalid.");
  }

  if (!payload.password) {
    errors.push("Password is required.");
  } else if (payload.password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  }

  if (!Array.isArray(payload.students) || payload.students.length < 1) {
    errors.push("At least one student is required to register.");
  } else {
    payload.students.forEach((student, i) => {
      errors.push(...validateStudent(student, i));
    });
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Registers a new user with one or more students.
 * @param {object} payload - { email, password, students: [...] }
 * @returns {Promise<object>} AuthResponse { token, tokenType, email, role, refreshToken }
 * @throws {Error} with .errors array attached if client-side validation fails,
 *                 or a normal Error (with .status/.body) if the API call fails.
 */
async function registerUser(payload) {
  const { valid, errors } = validateRegisterPayload(payload);
  if (!valid) {
    const err = new Error("Registration validation failed.");
    err.errors = errors;
    throw err;
  }

  // Backend response is AuthResponse — contains token/refreshToken in the body.
  // We capture it into memory regardless of whether the cookie also gets set,
  // so the client works either way (see api.js header comment).
  const authResponse = await api.post(ENDPOINTS.AUTH.REGISTER, {
    email: payload.email.trim(),
    password: payload.password,
    students: payload.students
  });

  if (authResponse && authResponse.token) {
    // Save token to cookie for api.js to read and send in Authorization header
    document.cookie = `accessToken=${authResponse.token}; path=/; max-age=86400; SameSite=Lax`;
  }

  return authResponse;
}

/**
 * Example wiring for a registration form. Adjust selectors to your actual markup.
 *
 * <form id="register-form">...</form>
 * <div id="register-errors"></div>
 */
function initRegisterForm() {
  const form = document.getElementById("register-form");
  if (!form) return;

  const errorsBox = document.getElementById("register-errors");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errorsBox) errorsBox.innerHTML = "";

    const formData = new FormData(form);

    const payload = {
      email: formData.get("email"),
      password: formData.get("password"),
      students: [
        {
          name: formData.get("studentName"),
          dob: formData.get("studentDob"),
          school: formData.get("studentSchool") || undefined,
          grade: formData.get("studentGrade") || undefined,
          classRoom: formData.get("studentClassRoom")
        }
      ]
    };

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const authResponse = await registerUser(payload);
      console.log("Registered:", authResponse.email, authResponse.role);
      window.location.href = "/dashboard.html";
    } catch (err) {
      const messages = err.errors || [err.message];
      if (errorsBox) {
        errorsBox.innerHTML = messages
          .map((m) => `<p class="form-error">${m}</p>`)
          .join("");
      } else {
        alert(messages.join("\n"));
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", initRegisterForm);

window.registerUser = registerUser;
window.validateRegisterPayload = validateRegisterPayload;