const form = document.getElementById("student-form");
const nameInput = document.getElementById("name");
const marksInput = document.getElementById("marks");
const moduleInput = document.getElementById("module");
const message = document.getElementById("message");
const rows = document.getElementById("rows");
const moduleRows = document.getElementById("module-rows");
const saveButton = document.getElementById("save-button");
const cancelEdit = document.getElementById("cancel-edit");
let editingId = null;
let allStudents = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? "error" : "ok";
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.errors ? data.errors.join(" ") : data.error;
    throw new Error(detail || "Request failed.");
  }
  return data;
}

async function loadModules() {
  const modules = await readJson(await fetch("/api/modules"));
  moduleInput.textContent = "";
  for (const module of modules) {
    const option = document.createElement("option");
    option.value = module.code;
    option.textContent = `${module.code} - ${module.title}`;
    moduleInput.append(option);
  }
}

function makeCell(row, value) {
  const td = document.createElement("td");
  td.textContent = value ?? "";
  row.append(td);
  return td;
}

function showStudents(students) {
  allStudents = students;
  rows.textContent = "";
  for (const student of students) {
    const tr = document.createElement("tr");
    if (student.marks < 40) tr.className = "fail";
    makeCell(tr, student.id);
    makeCell(tr, student.name);
    makeCell(tr, student.marks);
    const gradeCell = document.createElement("td");
    const grade = document.createElement("span");
    grade.className = "grade";
    grade.textContent = student.grade;
    gradeCell.append(grade);
    tr.append(gradeCell);
    makeCell(tr, student.module_title);

    const actions = document.createElement("td");
    const edit = document.createElement("button");
    edit.className = "edit";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => startEdit(student));
    const remove = document.createElement("button");
    remove.className = "danger";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeStudent(student.id));
    actions.append(edit, remove);
    tr.append(actions);
    rows.append(tr);
  }
}

async function loadAll() {
  try {
    const params = new URLSearchParams({
      sort: document.getElementById("sort").value,
      order: document.getElementById("order").value
    });
    const [studentRes, summaryRes, modulesRes] = await Promise.all([
      fetch(`/api/students?${params}`),
      fetch("/api/students/summary"),
      fetch("/api/modules-summary")
    ]);
    const [students, summary, modules] = await Promise.all([
      readJson(studentRes), readJson(summaryRes), readJson(modulesRes)
    ]);
    showStudents(students);
    document.getElementById("count").textContent = summary.count;
    document.getElementById("average").textContent = summary.average;
    document.getElementById("highest").textContent = summary.highest;
    document.getElementById("passed").textContent = summary.passed;
    moduleRows.textContent = "";
    for (const module of modules) {
      const tr = document.createElement("tr");
      makeCell(tr, `${module.code} - ${module.title}`);
      makeCell(tr, module.student_count);
      makeCell(tr, module.average_marks ?? "No marks yet");
      moduleRows.append(tr);
    }
  } catch (error) {
    showMessage("Could not load students. Is XAMPP MySQL and the Node server running?", true);
  }
}

function startEdit(student) {
  editingId = student.id;
  nameInput.value = student.name;
  marksInput.value = student.marks;
  moduleInput.value = student.module_code;
  document.getElementById("form-title").textContent = `Edit student #${student.id}`;
  saveButton.textContent = "Save changes";
  cancelEdit.classList.remove("hidden");
  nameInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("form-title").textContent = "Add a student";
  saveButton.textContent = "Add student";
  cancelEdit.classList.add("hidden");
}

cancelEdit.addEventListener("click", resetForm);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = {
    name: nameInput.value,
    marks: marksInput.value === "" ? undefined : Number(marksInput.value),
    module_code: moduleInput.value
  };
  try {
    const response = await fetch(
      editingId === null ? "/api/students" : `/api/students/${editingId}`,
      {
        method: editingId === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );
    const data = await readJson(response);
    showMessage(editingId === null ? `${data.name} added.` : `${data.name} updated.`);
    resetForm();
    await loadAll();
  } catch (error) {
    showMessage(error.message, true);
  }
});

async function removeStudent(id) {
  if (!confirm("Are you sure you want to remove this student?")) return;
  try {
    await readJson(await fetch(`/api/students/${id}`, { method: "DELETE" }));
    showMessage("Student removed.");
    await loadAll();
  } catch (error) {
    showMessage(error.message, true);
  }
}

document.getElementById("sort").addEventListener("change", loadAll);
document.getElementById("order").addEventListener("change", loadAll);
document.getElementById("search").addEventListener("input", (event) => {
  const term = event.target.value.trim().toLowerCase();
  showStudents(allStudents.filter(s => s.name.toLowerCase().includes(term)));
});

async function startApp() {
  try {
    await loadModules();
    await loadAll();
  } catch {
    showMessage("Could not connect. Check XAMPP, database setup and .env file.", true);
  }
}
startApp();
