const INITIAL_CARDS = [
    { id: 1,  icon: '🟧', name: 'JavaScript', sub: 'веб / скрипти' },
    { id: 2,  icon: '🐍', name: 'Python',     sub: 'дані / AI' },
    { id: 3,  icon: '☕', name: 'Java',        sub: 'бекенд / ентерпрайз' },
    { id: 4,  icon: '🔷', name: 'TypeScript',  sub: 'типований JS' },
    { id: 5,  icon: '🦀', name: 'Rust',        sub: 'системи / швидкість' },
    { id: 6,  icon: '🐹', name: 'Go',          sub: 'хмара / мікросервіси' },
    { id: 7,  icon: '💜', name: 'Kotlin',      sub: 'Android / JVM' },
    { id: 8,  icon: '🍎', name: 'Swift',       sub: 'iOS / macOS' },
    { id: 9,  icon: '⚡', name: 'C++',         sub: 'ігри / системи' },
    { id: 10, icon: '🐘', name: 'PHP',         sub: 'веб / сервер' },
];

// ─── Pure functions ──────────────────────────────────────────────────────────
const removeCard    = (cards, id)       => cards.filter(c => c.id !== id);

const moveCard = (cards, fromId, toId) => {
    if (fromId === toId) return cards;
    const fromIdx = cards.findIndex(c => c.id === fromId);
    const toIdx   = cards.findIndex(c => c.id === toId);
    if (fromIdx === -1 || toIdx === -1) return cards;
    const next = [...cards];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    return next;
};

const createCardEl = (card, isEditing) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.dataset.id = card.id;
    el.draggable = isEditing;

    const iconEl = document.createElement('div');
    iconEl.className = 'card-icon';
    iconEl.textContent = card.icon;

    const nameEl = document.createElement('div');
    nameEl.className = 'card-name';
    nameEl.textContent = card.name;

    const subEl = document.createElement('div');
    subEl.className = 'card-sub';
    subEl.textContent = card.sub;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.innerHTML = '&times;';
    delBtn.setAttribute('aria-label', `Видалити ${card.name}`);

    el.append(iconEl, nameEl, subEl, delBtn);
    return el;
};

const renderGrid = (grid, cards, isEditing) => {
    grid.innerHTML = '';
    if (isEditing) grid.classList.add('edit-mode');
    else           grid.classList.remove('edit-mode');

    cards.forEach(card => {
        grid.appendChild(createCardEl(card, isEditing));
    });
};

// ─── State & side-effects ────────────────────────────────────────────────────
const state = {
    cards:     [...INITIAL_CARDS],
    isEditing: false,
    dragId:    null,
};

const grid    = document.getElementById('grid');
const editBtn = document.getElementById('editBtn');
const hint    = document.getElementById('hint');

const update = () => {
    renderGrid(grid, state.cards, state.isEditing);

    editBtn.textContent = state.isEditing ? 'Готово' : 'Редагувати';
    hint.textContent    = state.isEditing
        ? 'Перетягуйте картки або натискайте × щоб видалити'
        : 'Натисніть «Редагувати» для керування картками';
};

// Toggle edit mode
editBtn.addEventListener('click', () => {
    state.isEditing = !state.isEditing;
    state.dragId = null;
    update();
});

// Delegated events on grid
grid.addEventListener('click', e => {
    const delBtn = e.target.closest('.btn-delete');
    if (!delBtn || !state.isEditing) return;
    const id = Number(delBtn.closest('.card').dataset.id);
    state.cards = removeCard(state.cards, id);
    update();
});

// ─── Drag & Drop (only in edit mode) ────────────────────────────────────────
grid.addEventListener('dragstart', e => {
    if (!state.isEditing) return;
    const card = e.target.closest('.card');
    if (!card) return;
    state.dragId = Number(card.dataset.id);
    // defer adding class so the drag image is taken before style change
    requestAnimationFrame(() => card.classList.add('dragging'));
    e.dataTransfer.effectAllowed = 'move';
});

grid.addEventListener('dragend', e => {
    const card = e.target.closest('.card');
    if (card) card.classList.remove('dragging');
    // remove any drag-over highlights
    grid.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    state.dragId = null;
});

grid.addEventListener('dragover', e => {
    if (!state.isEditing || state.dragId === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const over = e.target.closest('.card');
    grid.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    if (over && Number(over.dataset.id) !== state.dragId) {
        over.classList.add('drag-over');
    }
});

grid.addEventListener('dragleave', e => {
    const over = e.target.closest('.card');
    if (over) over.classList.remove('drag-over');
});

grid.addEventListener('drop', e => {
    if (!state.isEditing || state.dragId === null) return;
    e.preventDefault();
    const over = e.target.closest('.card');
    if (!over) return;
    const toId = Number(over.dataset.id);
    state.cards = moveCard(state.cards, state.dragId, toId);
    state.dragId = null;
    update();
});

// ─── Init ────────────────────────────────────────────────────────────────────
update();