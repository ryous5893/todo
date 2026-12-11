// かんたんTODOアプリ
// 授業用の出発点です。わざとシンプルに作ってあります。
// 改善は GitHub の Issue を1つずつ担当して進めてください。

const STORAGE_KEY = 'tasks';

let tasks = loadTasks();
// 読み込んだタスクの最大ID + 1 から振る（IDが重ならないように）
let nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
let currentFilter = 'all';

// localStorage からタスクを読み込む。初回（null）や壊れたデータのときは空の配列を返す
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (t) => t && Number.isInteger(t.id) && typeof t.title === 'string'
    ).map((t) => ({ id: t.id, title: t.title, done: Boolean(t.done) }));
  } catch (error) {
    return [];
  }
}

// タスクを localStorage に保存する
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('タスクを保存できませんでした', error);
  }
}

const form = document.getElementById('add-form');
const input = document.getElementById('task-input');
const searchInput = document.getElementById('task-search');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const filterButtons = document.querySelectorAll('[data-filter]');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.push({ id: nextId, title: title, done: false });
  nextId += 1;
  input.value = '';
  render();
});

searchInput.addEventListener('input', render);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

function render() {
  // 追加・チェック・削除のすべてで render() が呼ばれるので、ここで保存する
  saveTasks();
  list.innerHTML = '';

  const keyword = searchInput.value;
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === 'active' && task.done) return false;
    if (currentFilter === 'completed' && !task.done) return false;
    return task.title.includes(keyword);
  });

  visibleTasks.forEach((task) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      render();
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.title;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      render();
    });

    li.append(checkbox, span, deleteButton);
    list.appendChild(li);
  });

  filterButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.filter === currentFilter);
  });

  const doneCount = tasks.filter((t) => t.done).length;
  count.textContent = `タスク：${tasks.length}件 ／ 完了：${doneCount}件`;
}

render();
