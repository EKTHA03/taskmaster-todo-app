// State object
let state = {
  tasks: [],
  filter: "all"
};

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCounter = document.getElementById("taskCounter");
const clearBtn = document.getElementById("clearBtn");
const filterSection = document.querySelector(".filter-section");

// 1. loadFromStorage()
const loadFromStorage = () => {
  state.tasks = JSON.parse(localStorage.getItem("tasks")) || [];
};

// 2. saveToStorage()
const saveToStorage = () => {
  localStorage.setItem("tasks", JSON.stringify(state.tasks));
};

// 3. addTask(text)
const addTask = (text) => {
  const trimmedText = text.trim();

  if (!trimmedText) return;

  const newTask = {
    id: Date.now().toString(),
    text: trimmedText,
    completed: false,
    createdAt: new Date().toISOString()
  };

  state.tasks = [...state.tasks, newTask];

  saveToStorage();
  render();

  taskInput.value = "";
  taskInput.focus();
};

// 4. deleteTask(id)
const deleteTask = (id) => {
  state.tasks = state.tasks.filter((task) => task.id !== id);

  saveToStorage();
  render();
};

// 5. toggleTask(id)
const toggleTask = (id) => {
  state.tasks = state.tasks.map((task) =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );

  saveToStorage();
  render();
};

// 6. editTask(id, newText)
const editTask = (id, newText) => {
  const trimmedText = newText.trim();

  if (!trimmedText) {
    deleteTask(id);
    return;
  }

  state.tasks = state.tasks.map((task) =>
    task.id === id
      ? { ...task, text: trimmedText }
      : task
  );

  saveToStorage();
  render();
};

// 7. clearCompleted()
const clearCompleted = () => {
  state.tasks = state.tasks.filter(
    ({ completed }) => !completed
  );

  saveToStorage();
  render();
};

// 8. setFilter(filter)
const setFilter = (filter) => {
  state.filter = filter;
  render();
};

// 9. getFilteredTasks()
const getFilteredTasks = () => {
  switch (state.filter) {
    case "active":
      return state.tasks.filter(
        ({ completed }) => !completed
      );

    case "completed":
      return state.tasks.filter(
        ({ completed }) => completed
      );

    default:
      return state.tasks;
  }
};

// 10. renderTasks()
const renderTasks = () => {
  taskList.innerHTML = "";

  const filteredTasks = getFilteredTasks();

  if (!filteredTasks.length) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "No tasks found.";
    taskList.appendChild(emptyItem);
    return;
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");

    li.className = `task-item ${
      task.completed ? "completed" : ""
    }`;

    li.dataset.id = task.id;

    li.innerHTML = `
      <input
        type="checkbox"
        class="toggle-checkbox"
        ${task.completed ? "checked" : ""}
      >

      <span class="task-text">${task.text}</span>

      <button
        class="edit-btn"
        title="Edit"
      >
        ✎
      </button>

      <button
        class="delete-btn"
        title="Delete"
      >
        ×
      </button>
    `;

    taskList.appendChild(li);
  });
};

// 11. renderCounter()
const renderCounter = () => {
  const activeTasks = state.tasks.filter(
    ({ completed }) => !completed
  );

  taskCounter.textContent =
    `${activeTasks.length} task${activeTasks.length !== 1 ? "s" : ""} remaining`;
};

// 12. renderFilterButtons()
const renderFilterButtons = () => {
  document
    .querySelectorAll(".filter-btn")
    .forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.filter === state.filter
      );
    });
};

// 13. render()
const render = () => {
  renderTasks();
  renderCounter();
  renderFilterButtons();
};

// 14. handleKeyDown(e)
const handleKeyDown = (e) => {
  if (e.key === "Enter") {
    addTask(taskInput.value);
  }
};

// Enter edit mode
const enterEditMode = (taskElement) => {
  const id = taskElement.dataset.id;

  const task = state.tasks.find(
    ({ id: taskId }) => taskId === id
  );

  if (!task) return;

  const textSpan =
    taskElement.querySelector(".task-text");

  const input = document.createElement("input");

  input.type = "text";
  input.className = "edit-input";
  input.value = task.text;
  input.maxLength = 100;

  textSpan.replaceWith(input);

  input.focus();
  input.select();

  const saveEdit = () => {
    editTask(id, input.value);
  };

  input.addEventListener("blur", saveEdit);

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      saveEdit();
    }
  });
};

// 15. init()
const init = () => {
  loadFromStorage();
  render();

  addBtn.addEventListener("click", () => {
    addTask(taskInput.value);
  });

  taskInput.addEventListener(
    "keydown",
    handleKeyDown
  );

  clearBtn.addEventListener(
    "click",
    clearCompleted
  );

  filterSection.addEventListener(
    "click",
    (e) => {
      const button =
        e.target.closest(".filter-btn");

      if (!button) return;

      setFilter(button.dataset.filter);
    }
  );

  // Event Delegation
  taskList.addEventListener("click", (e) => {
    const taskItem =
      e.target.closest(".task-item");

    if (!taskItem) return;

    const id = taskItem.dataset.id;

    if (e.target.classList.contains("delete-btn")) {
      deleteTask(id);
      return;
    }

    if (
      e.target.classList.contains(
        "toggle-checkbox"
      )
    ) {
      toggleTask(id);
      return;
    }

    if (e.target.classList.contains("edit-btn")) {
      enterEditMode(taskItem);
    }
  });

  taskList.addEventListener(
    "dblclick",
    (e) => {
      if (
        e.target.classList.contains("task-text")
      ) {
        const taskItem =
          e.target.closest(".task-item");

        enterEditMode(taskItem);
      }
    }
  );
};

init();