// ===== Data Model & Persistence =====
const STORAGE_KEY = "agenticboard_data";

let state = {
  projects: [],
  currentProjectId: null,
  activity: []
};

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      state = JSON.parse(raw);
    } catch (e) {
      console.warn("Could not parse saved state");
    }
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ===== Core Operations (used by UI and later by agents) =====
const App = {
  getWorkspaceState() {
    return {
      projects: state.projects,
      currentProjectId: state.currentProjectId,
      activity: state.activity.slice(-20)
    };
  },

  createProject(name) {
    const project = {
      id: generateId(),
      name: name || "Untitled Project",
      createdAt: new Date().toISOString(),
      tasks: []
    };
    state.projects.push(project);
    state.currentProjectId = project.id;
    saveState();
    render();
    return project;
  },

  createTask({ title, status = "backlog", description = "" }) {
    const project = state.projects.find(p => p.id === state.currentProjectId);
    if (!project) return null;

    const task = {
      id: generateId(),
      title,
      description,
      status,
      createdAt: new Date().toISOString()
    };
    project.tasks.push(task);
    saveState();
    render();
    return task;
  },

  updateTask(taskId, updates) {
    const project = state.projects.find(p => p.id === state.currentProjectId);
    if (!project) return null;

    const task = project.tasks.find(t => t.id === taskId);
    if (!task) return null;

    Object.assign(task, updates);
    saveState();
    render();
    return task;
  },

  moveTask(taskId, newStatus) {
    return this.updateTask(taskId, { status: newStatus });
  },

  setCurrentProject(projectId) {
    state.currentProjectId = projectId;
    saveState();
    render();
  }
};

// ===== Rendering =====
function render() {
  renderProjects();
  renderBoard();
}

function renderProjects() {
  const list = document.getElementById("project-list");
  list.innerHTML = "";

  state.projects.forEach(p => {
    const li = document.createElement("li");
    li.className = "project-item" + (p.id === state.currentProjectId ? " active" : "");
    li.textContent = p.name;
    li.onclick = () => App.setCurrentProject(p.id);
    list.appendChild(li);
  });
}

function renderBoard() {
  const project = state.projects.find(p => p.id === state.currentProjectId);
  const nameEl = document.getElementById("current-project-name");
  const addBtn = document.getElementById("add-task-btn");

  // Clear all columns
  ["backlog", "in-progress", "review", "done"].forEach(status => {
    document.getElementById(`list-${status}`).innerHTML = "";
  });

  if (!project) {
    nameEl.textContent = "Select a project";
    addBtn.disabled = true;
    return;
  }

  nameEl.textContent = project.name;
  addBtn.disabled = false;

  project.tasks.forEach(task => {
    const card = document.createElement("div");
    card.className = "task-card";
    card.innerHTML = `
      <h4>${escapeHtml(task.title)}</h4>
      <div class="task-meta">${task.status}</div>
    `;
    document.getElementById(`list-${task.status}`).appendChild(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ===== UI Event Listeners =====
document.getElementById("new-project-btn").onclick = () => {
  const name = prompt("Project name:");
  if (name) App.createProject(name.trim());
};

document.getElementById("add-task-btn").onclick = () => {
  const title = prompt("Task title:");
  if (title) App.createTask({ title: title.trim() });
};

document.getElementById("ai-settings-btn").onclick = () => {
  document.getElementById("settings-modal").classList.remove("hidden");
};

document.getElementById("close-settings").onclick = () => {
  document.getElementById("settings-modal").classList.add("hidden");
};

// Chat is placeholder for now (Phase 2 will connect the real agent)
document.getElementById("send-btn").onclick = () => {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  const messages = document.getElementById("chat-messages");
  const userMsg = document.createElement("div");
  userMsg.className = "message user";
  userMsg.textContent = text;
  messages.appendChild(userMsg);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;

  // Temporary fake reply
  setTimeout(() => {
    const agentMsg = document.createElement("div");
    agentMsg.className = "message agent";
    agentMsg.textContent = "Agent will be connected in Phase 2. For now the board works via the buttons.";
    messages.appendChild(agentMsg);
    messages.scrollTop = messages.scrollHeight;
  }, 600);
};

// ===== Init =====
loadState();
render();

// Expose App globally so site-actions.js can use it
window.App = App;