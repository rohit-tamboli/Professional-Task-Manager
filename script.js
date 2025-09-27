// Get DOM elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// Load tasks from localStorage or start empty
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Initial render
renderTasks();
updateProgress();

// Add task function
function addTask() {
  const taskName = taskInput.value.trim();
  if (!taskName) return; // prevent empty
  if (tasks.some(t => t.name.toLowerCase() === taskName.toLowerCase())) {
    alert("Task already exists!");
    return;
  }
  tasks.push({ name: taskName, completed: false });
  saveTasks();
  renderTasks();
  updateProgress();
  taskInput.value = '';
  taskInput.focus();
}

// Save tasks
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render task list
function renderTasks() {
  taskList.innerHTML = '';
  if (tasks.length === 0) {
    taskList.innerHTML = `<li style="text-align:center;opacity:0.7;">No tasks yet. Add one above!</li>`;
    return;
  }

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.dataset.index = index;
    li.classList.toggle('completed', task.completed);

    const span = document.createElement('span');
    span.textContent = task.name;

    const btnWrap = document.createElement('div');
    btnWrap.className = 'btns';
    btnWrap.innerHTML = `
      <button class="complete-btn" title="Toggle complete"><i class="fas fa-check"></i></button>
      <button class="edit-btn" title="Edit"><i class="fas fa-pen"></i></button>
      <button class="delete-btn" title="Delete"><i class="fas fa-trash-alt"></i></button>
    `;

    li.appendChild(span);
    li.appendChild(btnWrap);
    taskList.appendChild(li);
  });
}

// Update progress
function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  progressFill.style.width = percent + '%';
  progressText.textContent = `${percent}% Completed`;
}

// Events
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Task list actions

taskList.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li || !li.dataset.index) return;
  const index = Number(li.dataset.index); // <-- Convert to number

  if (e.target.closest('.complete-btn')) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    updateProgress();
  } 
  else if (e.target.closest('.edit-btn')) {
    const span = li.querySelector('span');
    const input = document.createElement('input');
    input.type = 'text';
    input.value = tasks[index].name;
    input.className = 'edit-input';
    span.replaceWith(input);
    input.focus();

    // Finish editing
    const finish = () => {
      const newName = input.value.trim();
      if (!newName) { // revert if empty
        renderTasks();
        return;
      }
      // Optional: prevent duplicates
      if (tasks.some((t, i) => i !== index && t.name.toLowerCase() === newName.toLowerCase())) {
        alert("Task already exists!");
        renderTasks();
        return;
      }
      tasks[index].name = newName;
      saveTasks();
      renderTasks();
      updateProgress();
    };

    input.addEventListener('blur', finish);
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') finish();
      if (ev.key === 'Escape') renderTasks();
    });
  } 
  else if (e.target.closest('.delete-btn')) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    updateProgress();
  }
});


// Finish editing a task
function finishEdit(input, index) {
  const newName = input.value.trim();
  if (newName) tasks[index].name = newName;
  saveTasks();
  renderTasks();
  updateProgress();
}
