(function () {
  let count = 0;
  const list = document.getElementById("students-list");
  const addBtn = document.getElementById("add-student-btn");
  const countBadge = document.getElementById("student-count");
  const form = document.querySelector("form");
  const submitBtn = document.getElementById("submitBtn");
  const submitMessage = document.getElementById("submitMessage");
 
  function updateCount() {
    const rows = list.querySelectorAll(".student-row").length;
    countBadge.textContent = rows;
  }
 
  function createStudentRow() {
    count++;
    const row = document.createElement("div");
    row.className = "student-row";
    row.innerHTML = `
      <div>
        <label>Student Name</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-user-graduate cc-input-icon"></i>
          <input type="text" class="cc-input student-name" placeholder="Full name" required/>
        </div>
      </div>
      <div>
        <label>Student USCF ID</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-id-card cc-input-icon"></i>
          <input type="text" class="cc-input student-uscf-id" placeholder="USCF ID" />
        </div>
      </div>
      <div>
        <label>Student's School Name</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-school cc-input-icon"></i>
          <input type="text" class="cc-input student-school" placeholder="School name" required/>
        </div>
      </div>
      <div class="sr-remove-wrap">
        <button type="button" class="sr-remove" title="Remove student">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `;
 
    row.querySelector(".sr-remove").addEventListener("click", function () {
      if (list.querySelectorAll(".student-row").length <= 1) {
        alert("You must register at least one student.");
        return;
      }
      row.style.opacity = "0";
      row.style.transform = "scale(0.97)";
      row.style.transition = "opacity 0.2s, transform 0.2s";
      setTimeout(() => {
        row.remove();
        updateCount();
      }, 200);
    });
 
    // Animate in
    row.style.opacity = "0";
    row.style.transform = "translateY(6px)";
    list.appendChild(row);
    requestAnimationFrame(() => {
      row.style.transition = "opacity 0.25s, transform 0.25s";
      row.style.opacity = "1";
      row.style.transform = "translateY(0)";
    });
 
    updateCount();
  }
 
  // Start with one row
  createStudentRow();
 
  addBtn.addEventListener("click", createStudentRow);
 
  // Handle Form Submission
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
     
      const coachName = document.getElementById("coachName").value.trim();
      const coachEmail = document.getElementById("coachEmail").value.trim();
      const coachPhone = document.getElementById("coachPhone").value.trim();
      const dateOfPlay = document.getElementById("dateOfPlay").value;
 
      const studentRows = list.querySelectorAll(".student-row");
      const students = [];
 
      studentRows.forEach(row => {
        const studentName = row.querySelector(".student-name").value.trim();
        const uscfId = row.querySelector(".student-uscf-id").value.trim();
        const schoolName = row.querySelector(".student-school").value.trim();
 
        if (studentName || uscfId || schoolName) {
          students.push({
            studentName: studentName,
            uscfId: uscfId,
            schoolName: schoolName
          });
        }
      });
 
      if (students.length === 0) {
        alert("Please provide at least one student's information.");
        return;
      }
 
      const payload = {
        coachName: coachName,
        coachEmail: coachEmail,
        coachPhone: coachPhone,
        dateOfPlay: dateOfPlay,
        students: students
      };
 
      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
        submitMessage.innerHTML = '';
 
        const response = await api.post(ENDPOINTS.COACHES_CORNER, payload);
 
        submitMessage.innerHTML = '<div class="alert alert-success">Registration submitted successfully! You will receive an invoice shortly.</div>';
        form.reset();
       
        // Reset students to 1 empty row
        list.innerHTML = "";
        count = 0;
        createStudentRow();
 
      } catch (err) {
        console.error(err);
        submitMessage.innerHTML = '<div class="alert alert-danger">Failed to submit registration: ' + (err.message || 'Unknown error') + '</div>';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit';
      }
    });
  }
})();