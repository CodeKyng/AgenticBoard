// These will be registered with the official runtime in Phase 2.
// For now they just call the App methods so we can test the data layer.

const SiteActions = {
  get_workspace_state() {
    return window.App.getWorkspaceState();
  },

  create_project({ name }) {
    return window.App.createProject(name);
  },

  create_task({ title, status = "backlog", description = "" }) {
    return window.App.createTask({ title, status, description });
  },

  update_task({ taskId, updates }) {
    return window.App.updateTask(taskId, updates);
  },

  move_task({ taskId, newStatus }) {
    return window.App.moveTask(taskId, newStatus);
  },

  add_comment({ taskId, text }) {
    // Simple activity log for now
    const state = window.App.getWorkspaceState();
    console.log("Comment on", taskId, ":", text);
    return { success: true };
  }
};

// Expose for later registration
window.SiteActions = SiteActions;