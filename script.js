// Utility functions for localStorage
function saveTasks() {
  localStorage.setItem('pending', JSON.stringify(pending));
  localStorage.setItem('completed', JSON.stringify(completed));
}
function loadTasks() {
  pending = JSON.parse(localStorage.getItem('pending') || '[]');
  completed = JSON.parse(localStorage.getItem('completed') || '[]');
}
let pending = [], completed = [];
loadTasks();

// DOM refs
const form = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const priorityInput = document.getElementById('priority-input');
const pendingList = document.getElementById('pending-list');
const completedList = document.getElementById('completed-list');
const searchInput = document.getElementById('search-input');

// Filtering logic
let filterText = '';
searchInput.addEventListener('input', e => {
  filterText = e.target.value.toLowerCase();
  renderLists();
});

// Reorder utility
function moveTask(list, idx, dir) {
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= list.length) return;
  [list[idx], list[newIdx]] = [list[newIdx], list[idx]];
  saveTasks();
  renderLists();
}

// Task rendering
function renderLists() {
  pendingList.innerHTML = "";
  pending
    .filter(task => task.text.toLowerCase().includes(filterText))
    .forEach((task, i) => pendingList.appendChild(createListItem(task, i, false)));
  completedList.innerHTML = "";
  completed
    .filter(task => task.text.toLowerCase().includes(filterText))
    .forEach((task, i) => completedList.appendChild(createListItem(task, i, true)));
}

// List item with actions
function createListItem(task, idx, isCompleted) {
  const li = document.createElement('li');

  const detailDiv = document.createElement('div');
  detailDiv.className = 'task-details';
  detailDiv.innerHTML =
    `<span class="priority-${task.priority.toLowerCase()}">[${task.priority}]</span> <strong>${task.text}</strong>
    <div class="date-time">${isCompleted ?
      'Completed' : 'Added'}: ${task.date}</div>
    ${isCompleted && task.completedDate ? `<div class="date-time">Completed: ${task.completedDate}</div>` : '' }`;

  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';

  if (!isCompleted) {
    const completeBtn = document.createElement('button');
    completeBtn.textContent = "✓";
    completeBtn.title = "Mark Complete";
    completeBtn.onclick = () => {
      const finishedTask = {...task, completedDate: new Date().toLocaleString()};
      completed.push(finishedTask);
      pending.splice(idx, 1);
      saveTasks();
      renderLists();
    };
    actionsDiv.appendChild(completeBtn);

    const upBtn = document.createElement('button');
    upBtn.textContent = "↑";
    upBtn.title = "Move Up";
    upBtn.onclick = () => moveTask(pending, idx, -1);
    actionsDiv.appendChild(upBtn);

    const downBtn = document.createElement('button');
    downBtn.textContent = "↓";
    downBtn.title = "Move Down";
    downBtn.onclick = () => moveTask(pending, idx, 1);
    actionsDiv.appendChild(downBtn);
  } else {
    const undoBtn = document.createElement('button');
    undoBtn.textContent = "↺";
    undoBtn.title = "Mark Incomplete";
    undoBtn.onclick = () => {
      const reOpenTask = {...task, date: new Date().toLocaleString(), completedDate: null};
      pending.push(reOpenTask);
      completed.splice(idx, 1);
      saveTasks();
      renderLists();
    };
    actionsDiv.appendChild(undoBtn);
  }

  const editBtn = document.createElement('button');
  editBtn.textContent = "✏️";
  editBtn.title = "Edit";
  editBtn.onclick = () => {
    const newText = prompt("Edit task text:", task.text);
    if (newText && newText.trim() !== "") {
      task.text = newText.trim();
      saveTasks();
      renderLists();
    }
  };
  actionsDiv.appendChild(editBtn);

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = "🗑";
  deleteBtn.title = "Delete";
  deleteBtn.onclick = () => {
    if (!isCompleted) pending.splice(idx, 1);
    else completed.splice(idx, 1);
    saveTasks();
    renderLists();
  };
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(detailDiv);
  li.appendChild(actionsDiv);
  return li;
}

// Add task event
form.onsubmit = (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  const priority = priorityInput.value;
  if (text !== "") {
    const task = {text, priority, date: new Date().toLocaleString()};
    pending.push(task);
    saveTasks();
    renderLists();
    taskInput.value = "";
  }
};

// Initial render
renderLists();
