function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
    ev.target.classList.add('dragging');
}

function drop(ev) {
    ev.preventDefault();
    const data = ev.dataTransfer.getData("text");
    const draggedElement = document.getElementById(data);

    const dropzone = ev.target.closest('.items-container');

    if (dropzone) {
        dropzone.appendChild(draggedElement);
    }

    draggedElement.classList.remove('dragging');
    document.querySelectorAll('.items-container').forEach(c => c.classList.remove('drag-over'));
}

document.querySelectorAll('.items-container').forEach(container => {
    container.addEventListener('dragenter', (e) => {
        e.currentTarget.classList.add('drag-over');
    });

    container.addEventListener('dragleave', (e) => {
        e.currentTarget.classList.remove('drag-over');
    });
});