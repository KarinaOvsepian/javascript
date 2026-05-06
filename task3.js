// Функція, яка дозволяє скидання (за замовчуванням воно заборонено)
function allowDrop(ev) {
    ev.preventDefault();
}

// Початок перетягування: зберігаємо ID елемента
function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
    ev.target.classList.add('dragging');
}

// Обробка скидання елемента
function drop(ev) {
    ev.preventDefault();
    const data = ev.dataTransfer.getData("text");
    const draggedElement = document.getElementById(data);

    // Знаходимо контейнер, куди кидаємо
    // (використовуємо closest, щоб не "провалитися" всередину іншої картки)
    const dropzone = ev.target.closest('.items-container');

    if (dropzone) {
        dropzone.appendChild(draggedElement);
    }

    draggedElement.classList.remove('dragging');
    // Прибираємо візуальний фідбек з усіх контейнерів
    document.querySelectorAll('.items-container').forEach(c => c.classList.remove('drag-over'));
}

// Додаткові ефекти для покращення UX
document.querySelectorAll('.items-container').forEach(container => {
    container.addEventListener('dragenter', (e) => {
        e.currentTarget.classList.add('drag-over');
    });

    container.addEventListener('dragleave', (e) => {
        e.currentTarget.classList.remove('drag-over');
    });
});