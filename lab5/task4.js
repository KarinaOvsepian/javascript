// --- СТРУКТУРИ ДАНИХ ---
const productsMap = new Map();      // Основне сховище: ID -> Об'єкт продукту
const ordersSet = new Set();        // Унікальні ID замовлень
const editHistory = new WeakMap();  // Метадані: Об'єкт продукту -> Масив логів змін
const activeProducts = new WeakSet(); // Ті, що зараз у пошуку або "вибрані"

let lastFoundProduct = null;

// --- ФУНКЦІОНАЛ ---

function saveProduct() {
    const id = parseInt(document.getElementById('prod-id').value);
    const name = document.getElementById('prod-name').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const qty = parseInt(document.getElementById('prod-qty').value);

    if (!id || !name) return alert("Заповніть ID та Назву!");

    let product;
    let isNew = !productsMap.has(id);

    if (!isNew) {
        // Оновлення існуючого
        product = productsMap.get(id);
        const oldInfo = `Ціна: ${product.price}, К-ть: ${product.qty}`;
        product.name = name;
        product.price = price;
        product.qty = qty;

        // Використання WeakMap для історії
        const history = editHistory.get(product) || [];
        history.push(`Змінено о ${new Date().toLocaleTimeString()}: ${oldInfo}`);
        editHistory.set(product, history);
        logEvent(`Оновлено товар ID ${id}`);
    } else {
        // Додавання нового
        product = { id, name, price, qty };
        productsMap.set(id, product);
        editHistory.set(product, [`Створено о ${new Date().toLocaleTimeString()}`]);
        logEvent(`Додано новий товар: ${name}`);
    }

    renderTable();
}

function deleteProduct() {
    const id = parseInt(document.getElementById('prod-id').value);
    if (productsMap.has(id)) {
        const product = productsMap.get(id);
        productsMap.delete(id);
        logEvent(`Видалено товар: ${product.name}. (Дані у WeakMap/Set будуть видалені автоматично)`);
        renderTable();
    }
}

function searchProduct() {
    const query = document.getElementById('search-name').value.toLowerCase();
    const resultDiv = document.getElementById('search-result');

    if (!query) {
        resultDiv.innerHTML = "";
        lastFoundProduct = null;
        return;
    }

    // Пошук у Map
    const found = Array.from(productsMap.values()).find(p => p.name.toLowerCase().includes(query));

    if (found) {
        lastFoundProduct = found;
        activeProducts.add(found); // Додаємо у WeakSet (як активний у сесії)
        resultDiv.innerHTML = `Знайдено: <b>${found.name}</b> | Ціна: $${found.price} | На складі: ${found.qty}`;
    } else {
        resultDiv.innerHTML = "Нічого не знайдено";
        lastFoundProduct = null;
    }
}

function placeOrder() {
    if (!lastFoundProduct) return alert("Спочатку знайдіть товар!");
    if (lastFoundProduct.qty <= 0) return alert("Товару немає на складі!");

    // Зменшуємо кількість
    lastFoundProduct.qty -= 1;

    // Реєструємо замовлення в Set
    const orderId = Date.now();
    ordersSet.add(orderId);

    logEvent(`Замовлення #${orderId} оформлено на ${lastFoundProduct.name}`);
    renderTable();
    searchProduct(); // Оновити статус у пошуку
}

// --- ДОПОМІЖНІ ФУНКЦІЇ ---

function logEvent(msg) {
    const log = document.getElementById('event-log');
    log.innerHTML = `> ${msg}<br>` + log.innerHTML;
}

function renderTable() {
    const tbody = document.querySelector('#product-table tbody');
    tbody.innerHTML = '';

    productsMap.forEach((p, id) => {
        const historyCount = editHistory.get(p)?.length || 0;
        const row = `
                <tr>
                    <td>${id}</td>
                    <td>${p.name}</td>
                    <td>$${p.price}</td>
                    <td>${p.qty}</td>
                    <td><span class="badge">Змін: ${historyCount}</span></td>
                </tr>
            `;
        tbody.innerHTML += row;
    });
}