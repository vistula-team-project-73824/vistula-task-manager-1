// Task Manager – uses the Supabase REST API (PostgREST) with fetch()

let config = null;      // loaded from config.json
let editingId = null;   // id of the task being edited, or null when adding

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const descriptionInput = document.getElementById("task-description");
const submitButton = document.getElementById("task-submit");
const cancelButton = document.getElementById("task-cancel");
const taskList = document.getElementById("task-list");
const statusMessage = document.getElementById("status-message");

// ---------- helpers ----------

function showStatus(text, type = "") {
  statusMessage.textContent = text;
  statusMessage.className = type;
}

function apiUrl(query = "") {
  return `${config.supabaseUrl}/rest/v1/${config.tableName}${query}`;
}

async function api(method, query = "", body) {
  const options = {
    method,
    headers: {
      apikey: config.supabasePublishableKey,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
  };
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(apiUrl(query), options);
  if (!response.ok) {
    let details = response.statusText;
    try {
      const err = await response.json();
      details = err.message || JSON.stringify(err);
    } catch (_) { /* ignore */ }
    throw new Error(`${method} failed (${response.status}): ${details}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ---------- REST operations ----------

const getAllTasks = () => api("GET", "?select=*&order=id.asc");

async function getTaskById(id) {
  const rows = await api("GET", `?id=eq.${id}&select=*`);
  if (!rows || rows.length === 0) throw new Error(`Task ${id} not found`);
  return rows[0];
}

const createTask = (task) => api("POST", "", task);

// PUT sends the complete record, including the primary key
const saveTask = (task) => api("PUT", `?id=eq.${task.id}`, task);

const deleteTask = (id) => api("DELETE", `?id=eq.${id}`);

// ---------- rendering ----------

function updateProgress(tasks) {
  const done = tasks.filter((t) => t.completed).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  document.getElementById("progress-text").textContent =
    `${done} / ${tasks.length} done` + (tasks.length && done === tasks.length ? " 🎉" : "");
  document.getElementById("progress-bar").style.width = percent + "%";
}

function renderTasks(tasks) {
  taskList.innerHTML = "";
  updateProgress(tasks);

  if (tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "🌱 No tasks yet. Add your first one above!";
    taskList.appendChild(empty);
    return;
  }

  for (const task of tasks) {
    const item = document.createElement("div");
    item.className = "task-item" + (task.completed ? " done" : "");
    item.dataset.id = task.id;

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;

    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description || "";

    const status = document.createElement("p");
    status.className = "task-status";
    status.textContent = task.completed ? "✅ Completed" : "⏳ Not completed";

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "toggle-task";
    toggleBtn.textContent = task.completed ? "↩️ Undo" : "✔️ Done";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-task";
    editBtn.textContent = "✏️ Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-task";
    deleteBtn.textContent = "🗑️ Delete";

    actions.append(toggleBtn, editBtn, deleteBtn);
    item.append(title, description, status, actions);
    taskList.appendChild(item);
  }
}

async function loadTasks() {
  try {
    const tasks = await getAllTasks();
    renderTasks(tasks);
  } catch (error) {
    showStatus(`Could not load tasks. ${error.message}`, "error");
  }
}

// ---------- form: add / edit ----------

function resetForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = "➕ Add task";
  cancelButton.hidden = true;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  if (!title) {
    showStatus("Task title is required.", "error");
    return;
  }

  submitButton.disabled = true;
  try {
    if (editingId === null) {
      await createTask({ title, description, completed: false });
      showStatus("Task added.", "success");
    } else {
      const current = await getTaskById(editingId);
      await saveTask({ ...current, title, description });
      showStatus("Task updated.", "success");
    }
    resetForm();
    await loadTasks();
  } catch (error) {
    showStatus(`Could not save the task. ${error.message}`, "error");
  } finally {
    submitButton.disabled = false;
  }
});

cancelButton.addEventListener("click", () => {
  resetForm();
  showStatus("");
});

// ---------- task buttons (event delegation) ----------

taskList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const item = button.closest(".task-item");
  const id = Number(item.dataset.id);

  try {
    if (button.classList.contains("edit-task")) {
      const task = await getTaskById(id);
      editingId = task.id;
      titleInput.value = task.title;
      descriptionInput.value = task.description || "";
      submitButton.textContent = "💾 Save changes";
      cancelButton.hidden = false;
      titleInput.focus();
      showStatus(`Editing task #${task.id}.`);
    } else if (button.classList.contains("toggle-task")) {
      const task = await getTaskById(id);
      await saveTask({ ...task, completed: !task.completed });
      showStatus("Task status changed.", "success");
      await loadTasks();
    } else if (button.classList.contains("delete-task")) {
      if (!confirm("Delete this task?")) return;
      await deleteTask(id);
      if (editingId === id) resetForm();
      showStatus("Task deleted.", "success");
      await loadTasks();
    }
  } catch (error) {
    showStatus(`Operation failed. ${error.message}`, "error");
  }
});

// ---------- start ----------

async function init() {
  try {
    const response = await fetch("config.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`config.json not found (${response.status})`);
    config = await response.json();
  } catch (error) {
    showStatus(`Could not load configuration. ${error.message}`, "error");
    return;
  }
  await loadTasks();
}

init();
