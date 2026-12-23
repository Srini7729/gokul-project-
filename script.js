const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");
const cancelEdit = document.getElementById("cancelEdit");
const formHeading = document.getElementById("formHeading");
const submitBtn = document.getElementById("submitBtn");

let students = JSON.parse(localStorage.getItem("studentRecords") || "[]");

function saveStudents() {
  localStorage.setItem("studentRecords", JSON.stringify(students));
}

function showMessage(text, type = "success") {
  message.className = "small mt-3 text-" + type;
  message.textContent = text;
}

function renderStudents(query = "") {
  const search = query.trim().toLowerCase();
  const filtered = students.filter(student =>
    [student.name, student.roll, student.course, student.email]
      .some(value => value.toLowerCase().includes(search))
  );
  table.innerHTML = "";
  if (filtered.length === 0) {
    table.innerHTML = '<tr><td colspan="5" class="text-center text-secondary">No matching student records found.</td></tr>';
    return;
  }
  filtered.forEach(student => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHTML(student.name)}</td>
      <td>${escapeHTML(student.roll)}</td>
      <td>${escapeHTML(student.course)}</td>
      <td>${escapeHTML(student.email)}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary action-btn" data-action="edit" data-id="${student.id}">Edit</button>
        <button class="btn btn-sm btn-outline-danger action-btn" data-action="delete" data-id="${student.id}">Delete</button>
      </td>`;
    table.appendChild(row);
  });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function resetForm() {
  form.reset();
  document.getElementById("studentId").value = "";
  formHeading.textContent = "Add Student";
  submitBtn.textContent = "Add Student";
  cancelEdit.classList.add("d-none");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("studentId").value;
  const student = {
    id: id || (Date.now().toString()),
    name: document.getElementById("studentName").value.trim(),
    roll: document.getElementById("studentRoll").value.trim(),
    course: document.getElementById("studentCourse").value.trim(),
    email: document.getElementById("studentEmail").value.trim()
  };
  const duplicateRoll = students.some(item => item.roll.toLowerCase() === student.roll.toLowerCase() && item.id !== student.id);
  if (duplicateRoll) {
    showMessage("Roll number already exists. Please enter a unique roll number.", "danger");
    return;
  }
  if (id) {
    students = students.map(item => item.id === id ? student : item);
    showMessage("Student record updated successfully.");
  } else {
    students.push(student);
    showMessage("Student added successfully.");
  }
  saveStudents();
  renderStudents(searchInput.value);
  resetForm();
});

table.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find(item => item.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === "edit") {
    document.getElementById("studentId").value = student.id;
    document.getElementById("studentName").value = student.name;
    document.getElementById("studentRoll").value = student.roll;
    document.getElementById("studentCourse").value = student.course;
    document.getElementById("studentEmail").value = student.email;
    formHeading.textContent = "Edit Student";
    submitBtn.textContent = "Save Changes";
    cancelEdit.classList.remove("d-none");
    document.getElementById("studentName").focus();
  } else if (button.dataset.action === "delete") {
    if (confirm("Are you sure you want to delete this student record?")) {
      students = students.filter(item => item.id !== student.id);
      saveStudents();
      renderStudents(searchInput.value);
      showMessage("Student record deleted.");
    }
  }
});

searchInput.addEventListener("input", () => renderStudents(searchInput.value));
cancelEdit.addEventListener("click", resetForm);
renderStudents();