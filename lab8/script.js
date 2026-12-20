const form = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');
const emptyMessage = document.getElementById('emptyMessage');
const storageMessage = document.getElementById('storageMessage');
const storageKey = 'wb1-lab8-tasks';

let tasks = [];
let currentFilter = 'all';

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) {
    tasks = saved.filter(function (task) {
      return task && typeof task.text === 'string' && typeof task.completed === 'boolean';
    });
  }
} catch (error) {
  storageMessage.textContent = 'Сохранённый список недоступен.';
  storageMessage.hidden = false;
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageMessage.hidden = true;
  } catch (error) {
    storageMessage.textContent = 'Не удалось сохранить список задач.';
    storageMessage.hidden = false;
  }
}

function matchesFilter(task) {
  if (currentFilter === 'completed') return task.completed;
  if (currentFilter === 'uncompleted') return !task.completed;
  return true;
}

function updateEmptyMessage() {
  if (currentFilter === 'completed') {
    emptyMessage.textContent = 'Нет выполненных задач.';
  } else if (currentFilter === 'uncompleted') {
    emptyMessage.textContent = 'Нет невыполненных задач.';
  } else {
    emptyMessage.textContent = 'Задач пока нет.';
  }
  emptyMessage.hidden = taskList.children.length > 0;
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.classList.toggle('completed', task.completed);

  const label = document.createElement('label');
  label.className = 'task-label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;

  const text = document.createElement('span');
  text.textContent = task.text;
  label.append(checkbox, text);

  checkbox.addEventListener('change', function () {
    task.completed = checkbox.checked;
    li.classList.toggle('completed', task.completed);
    saveTasks();

    if (!matchesFilter(task)) {
      li.remove();
      updateEmptyMessage();
      document.querySelector('.filter-btn.active').focus();
    }
  });

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Удалить';
  deleteButton.setAttribute('aria-label', 'Удалить задачу «' + task.text + '»');
  deleteButton.addEventListener('click', function () {
    const nearbyTask = li.nextElementSibling || li.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    li.remove();
    saveTasks();
    updateEmptyMessage();
    (nearbyTask ? nearbyTask.querySelector('button') : taskInput).focus();
  });

  li.append(label, deleteButton);
  return li;
}

function renderTasks() {
  taskList.replaceChildren();
  tasks.forEach(function (task) {
    if (matchesFilter(task)) {
      taskList.appendChild(createTaskElement(task));
    }
  });
  updateEmptyMessage();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(function (button) {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderTasks();
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.setCustomValidity('Введите задачу.');
    taskInput.reportValidity();
    return;
  }

  tasks.push({ text: text, completed: false });
  taskInput.value = '';
  saveTasks();
  setFilter(currentFilter === 'completed' ? 'all' : currentFilter);
  taskInput.focus();
});

taskInput.addEventListener('input', function () {
  taskInput.setCustomValidity('');
});

filterButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    setFilter(button.dataset.filter);
  });
});

renderTasks();
