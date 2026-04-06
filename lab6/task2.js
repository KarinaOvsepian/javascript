// ── State ──────────────────────────────────────────────
let tasks = [];
let activeSort = null;

// ── Pure functions ─────────────────────────────────────
const genId = () => Math.random().toString(36).slice(2, 9);

const createTask = text => ({
    id: genId(),
    text: text.trim(),
    done: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
});

const toggleTask = task => ({
    ...task,
    done: !task.done,
    updatedAt: Date.now(),
});

const updateTaskText = (task, text) => ({
    ...task,
    text: text.trim() || task.text,
    updatedAt: Date.now(),
});

const removeTask = (list, id) => list.filter(t => t.id !== id);

const sortTasks = (list, key) => {
    if (!key) return list;
    return [...list].sort((a, b) =>
        key === 'created' ? a.createdAt - b.createdAt :
            key === 'updated' ? b.updatedAt - a.updatedAt :
                /* done */          Number(a.done) - Number(b.done)
    );
};

const formatDate = ts => {
    const d = new Date(ts);
    return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' })
        + ' ' + d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
};

const countDone = list => list.filter(t => t.done).length;

// ── Render ─────────────────────────────────────────────
const renderTaskEl = task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;
    li.setAttribute('role', 'listitem');

    // Checkbox
    const check = document.createElement('div');
    check.className = 'task-check';
    check.setAttribute('role', 'checkbox');
    check.setAttribute('aria-checked', task.done);
    check.setAttribute('tabindex', '0');
    check.title = task.done ? 'Позначити як невиконане' : 'Позначити як виконане';
    check.onclick = () => handleToggle(task.id);
    check.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleToggle(task.id); } };

    // Text
    const span = document.createElement('span');
    span.className = 'task-text';
    span.contentEditable = 'true';
    span.setAttribute('role', 'textbox');
    span.setAttribute('aria-label', 'Текст завдання');
    span.textContent = task.text;
    span.onblur = () => handleEdit(task.id, span.textContent);
    span.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); span.blur(); } };

    // Date
    const date = document.createElement('span');
    date.className = 'task-date';
    date.textContent = formatDate(task.updatedAt);
    date.title = 'Оновлено: ' + formatDate(task.updatedAt);

    // Delete btn
    const del = document.createElement('button');
    del.className = 'btn-delete';
    del.innerHTML = '✕';
    del.title = 'Видалити завдання';
    del.setAttribute('aria-label', 'Видалити');
    del.onclick = () => handleDelete(task.id);

    li.append(check, span, date, del);
    return li;
};

const renderList = () => {
    const container = document.getElementById('task-list');
    const sorted = sortTasks(tasks, activeSort);

    container.innerHTML = '';

    if (sorted.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';
        empty.setAttribute('role', 'listitem');
        empty.textContent = 'Список завдань порожній. Додайте перше завдання!';
        container.appendChild(empty);
    } else {
        sorted.forEach(t => container.appendChild(renderTaskEl(t)));
    }

    document.getElementById('stats-display').textContent =
        `${countDone(tasks)} / ${tasks.length} виконано`;
};

// ── Handlers ───────────────────────────────────────────
const handleAdd = e => {
    e.preventDefault();
    const input = document.getElementById('new-task-input');
    const val = input.value.trim();
    if (!val) { input.reportValidity(); return; }
    tasks = [...tasks, createTask(val)];
    input.value = '';
    renderList();
    showToast(`Завдання додано.`, 'success');
};

const handleToggle = id => {
    tasks = tasks.map(t => t.id === id ? toggleTask(t) : t);
    const task = tasks.find(t => t.id === id);
    renderList();
    showToast(task.done ? '✓ Завдання виконано!' : 'Завдання повернуто.', 'info');
};

const handleEdit = (id, newText) => {
    const old = tasks.find(t => t.id === id);
    if (!newText.trim() || newText.trim() === old.text) return;
    tasks = tasks.map(t => t.id === id ? updateTaskText(t, newText) : t);
    renderList();
    showToast('Завдання оновлено.', 'info');
};

const handleDelete = id => {
    const el = document.querySelector(`.task-item[data-id="${id}"]`);
    if (!el) return;
    el.classList.add('removing');
    setTimeout(() => {
        tasks = removeTask(tasks, id);
        renderList();
        showToast('Завдання видалено.', 'success');
    }, 280);
};

const handleSort = key => {
    activeSort = activeSort === key ? null : key;
    document.querySelectorAll('[data-sort]').forEach(b =>
        b.classList.toggle('active', b.dataset.sort === activeSort)
    );
    renderList();
};

const resetSort = () => {
    activeSort = null;
    document.querySelectorAll('[data-sort]').forEach(b => b.classList.remove('active'));
    renderList();
};

// ── Toast ──────────────────────────────────────────────
const showToast = (msg, type = 'success') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// ── Seed ──────────────────────────────────────────────
tasks = [
    { ...createTask('Переглянути документацію по JS'), id: genId() },
    { ...createTask('Зробити домашнє завдання'), id: genId(), done: true, updatedAt: Date.now() - 3600000 },
    { ...createTask('Випити каву ☕'), id: genId() },
];

renderList();