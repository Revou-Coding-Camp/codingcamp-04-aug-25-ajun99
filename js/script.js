/*
  Single JS file: js/script.js
  Features: add task (with due date), validate input, mark done/undo, delete single, delete all, filter, localStorage persistence
*/

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('todo-form');
  const taskInput = document.getElementById('todo-input');
  const dateInput = document.getElementById('todo-date');
  const addBtn = document.getElementById('add-btn');
  const filterInput = document.getElementById('filter-input');
  const filterBtn = document.getElementById('filter-btn');
  const refreshBtn = document.getElementById('refresh-btn');
  const deleteAllBtn = document.getElementById('delete-all');
  const tbody = document.getElementById('task-tbody');

  const STORAGE_KEY = 'todo_tasks_v1';

  let tasks = loadTasks();

  renderTable();

  // Add task (handle both button and Enter key inside text/date)
  form.addEventListener('submit', function(e){
    e.preventDefault();
    addTask();
  });

  addBtn.addEventListener('click', function(e){
    // button inside form will trigger submit; prevent double handling if needed
  });

  filterBtn.addEventListener('click', function(){
    filterInput.focus();
    renderTable();
  });

  filterInput.addEventListener('keypress', function(event){
    if (event.key === "Enter"){
      event.preventDefault();
      document.getElementById("filter-btn").click();
    }});

  refreshBtn.addEventListener('click', function(){
    filterInput.value = "";
    filterInput.focus();
    renderTable();
  });

  deleteAllBtn.addEventListener('click', function(){
    if (!tasks.length) return;
    if (!confirm('Delete ALL tasks?')) return;
    tasks = [];
    saveTasks();
    renderTable();
  });

  // Event delegation for table actions (toggle status, delete single)
  tbody.addEventListener('click', function(e){
    const tr = e.target.closest('tr');
    if(!tr || !tr.dataset.id) return;
    const id = tr.dataset.id;
    if (e.target.classList.contains('action-delete')){
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTable();
      return;
    }
    if (e.target.classList.contains('action-toggle')){
      tasks = tasks.map(t => t.id === id ? {...t, done: !t.done} : t);
      saveTasks();
      renderTable();
      return;
    }
  });

  function addTask(){
    const title = taskInput.value.trim();
    const due = dateInput.value;

    if (!title){
      alert('Please enter a task description.');
      taskInput.focus();
      return;
    }

    if (!due){
      alert('Please select a due date.');
      dateInput.focus();
      return;
    }

    const id = 'id_' + Date.now().toString(36);
    const task = { id, title, due, done:false, created: Date.now() };
    tasks.unshift(task); // newest on top
    saveTasks();
    renderTable();
    taskInput.value = '';
    dateInput.value = '';
    taskInput.focus();
  }

  function renderTable(){
    const q = filterInput.value.trim().toLowerCase();
    tbody.innerHTML = '';

    const filtered = tasks.filter(t => {
      if (!q) return true;
      return (t.title + ' ' + t.due).toLowerCase().includes(q);
    });

    if (filtered.length === 0){
      const tr = document.createElement('tr');
      tr.className = 'empty-row';
      tr.innerHTML = '<td colspan="4">No task found</td>';
      tbody.appendChild(tr);
      return;
    }

    filtered.forEach(t => {
      const tr = document.createElement('tr');
      tr.dataset.id = t.id;

      const tdTask = document.createElement('td');
      tdTask.innerHTML =  `<div class="row-task"><div class="task-title">${escapeHtml(t.title)}</div>
        <div class="task-meta">Added: ${new Date(t.created).toLocaleString()}</div></div>`;

      const tdDue = document.createElement('td');
      tdDue.textContent = formatDate(t.due);

      const tdStatus = document.createElement('td');
      tdStatus.innerHTML = `<span class="status-chip ${t.done ? 'status-done' : 'status-pending'}">${t.done ? 'Done' : 'Pending'}</span>`;

      const tdActions = document.createElement('td');
      tdActions.innerHTML = `<button class="action-btn action-toggle">${t.done ? 'Undo' : 'Done'}</button>
        <button class="action-btn action-delete">Delete</button>`;

      tr.appendChild(tdTask);
      tr.appendChild(tdDue);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  function saveTasks(){
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('Save error', err);
    }
  }

  function loadTasks(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (err) {
      console.error('Load error', err);
      return [];
    }
  }

  function formatDate(d){
    if (!d) return '-';
    try {
      const dt = new Date(d + 'T00:00:00');
      return dt.toLocaleDateString();
    } catch (e){
      return d;
    }
  }

  // small escape helper to avoid HTML injection in titles
  function escapeHtml(str){
    return str.replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; });
  }

});