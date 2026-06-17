(function () {
  let count = 0;
  const list = document.getElementById("students-list");
  const addBtn = document.getElementById("add-student-btn");
  const countBadge = document.getElementById("student-count");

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
          <input type="text" class="cc-input" placeholder="Full name" required/>
        </div>
      </div>
      <div>
        <label>Student USCF ID</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-id-card cc-input-icon"></i>
          <input type="text" class="cc-input" placeholder="USCF ID" required/>
        </div>
      </div>
      <div>
        <label>Student's School Name</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-school cc-input-icon"></i>
          <input type="text" class="cc-input" placeholder="School name" required/>
        </div>
      </div>
      <div>
        <label>Date Of Play</label>
        <div class="cc-input-wrap">
          <i class="fa-solid fa-calendar cc-input-icon"></i>
          <input type="date" class="cc-input" required/>
        </div>
      </div>
      <div class="sr-remove-wrap">
        <button type="button" class="sr-remove" title="Remove student">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `;

    row.querySelector(".sr-remove").addEventListener("click", function () {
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
})();