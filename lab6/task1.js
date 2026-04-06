// ── State ──────────────────────────────────────────────
let products = [];
let editingId = null;
let activeFilter = null;
let activeSort = null;

const generateId = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const defaultImg = name =>
    `https://placehold.co/400x300/f0e8e4/c8552a?text=${encodeURIComponent(name.slice(0,12))}`;

// ── Pure functions ─────────────────────────────────────
const createProduct = (name, price, category, image, id = generateId()) => ({
    id,
    name,
    price: parseFloat(price),
    category,
    image: image || defaultImg(name),
    createdAt: Date.now(),
    updatedAt: Date.now(),
});

const updateProduct = (product, updates) => ({
    ...product,
    ...updates,
    price: parseFloat(updates.price ?? product.price),
    image: updates.image || defaultImg(updates.name ?? product.name),
    updatedAt: Date.now(),
});

const filterByCategory = (list, cat) =>
    cat ? list.filter(p => p.category === cat) : list;

const sortProducts = (list, key) => {
    if (!key) return list;
    return [...list].sort((a, b) =>
        key === 'price'   ? a.price - b.price :
            key === 'created' ? a.createdAt - b.createdAt :
                a.updatedAt - b.updatedAt
    );
};

const calcTotal = list =>
    list.reduce((s, p) => s + p.price, 0);

const getCategories = list => [...new Set(list.map(p => p.category))];

// ── Render ─────────────────────────────────────────────
const renderCard = product => {
    const el = document.createElement('div');
    el.className = 'product-card';
    el.dataset.id = product.id;
    el.innerHTML = `
    <div class="card-img-wrap">
      <img src="${product.image}" alt="${product.name}" onerror="this.src='${defaultImg(product.name)}'">
    </div>
    <div class="card-body">
      <span class="card-id">#${product.id}</span>
      <span class="card-name">${product.name}</span>
      <div class="card-meta">
        <span class="card-price">${product.price.toLocaleString('uk-UA')} ₴</span>
        <span class="card-category">${product.category}</span>
      </div>
    </div>
    <div class="card-actions">
      <button class="btn-edit" onclick="openEditModal('${product.id}')">✎ Редагувати</button>
      <button class="btn-delete" onclick="deleteProduct('${product.id}')">✕ Видалити</button>
    </div>
  `;
    return el;
};

const renderList = () => {
    const container = document.getElementById('product-list');
    let visible = filterByCategory(products, activeFilter);
    visible = sortProducts(visible, activeSort);

    container.innerHTML = '';

    if (visible.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML = `<p>Наразі список товарів пустий.<br>Додайте новий товар.</p>`;
        container.appendChild(empty);
    } else {
        visible.forEach(p => container.appendChild(renderCard(p)));
    }

    // total
    document.getElementById('total-display').textContent =
        `Загалом: ${calcTotal(products).toLocaleString('uk-UA')} ₴`;

    renderFilterButtons();
};

const renderFilterButtons = () => {
    const wrap = document.getElementById('filter-buttons');
    const cats = getCategories(products);
    wrap.innerHTML = '';

    cats.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'pill-btn' + (activeFilter === cat ? ' active' : '');
        btn.textContent = cat;
        btn.onclick = () => handleFilter(cat);
        wrap.appendChild(btn);
    });

    if (cats.length > 0) {
        const reset = document.createElement('button');
        reset.className = 'pill-btn reset';
        reset.textContent = '× скинути';
        reset.onclick = resetFilter;
        wrap.appendChild(reset);
    }
};

// ── Actions ────────────────────────────────────────────
const deleteProduct = id => {
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    const p = products.find(x => x.id === id);
    if (!card || !p) return;

    card.classList.add('removing');
    setTimeout(() => {
        products = products.filter(x => x.id !== id);
        if (activeFilter && !products.find(x => x.category === activeFilter)) {
            activeFilter = null;
        }
        renderList();
        showToast(`Товар видалено зі списку.`, 'success');
    }, 300);
};

const handleFilter = cat => {
    activeFilter = activeFilter === cat ? null : cat;
    renderList();
};

const resetFilter = () => { activeFilter = null; renderList(); };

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

// ── Modal ──────────────────────────────────────────────
const openModal = () => {
    editingId = null;
    document.getElementById('modal-title').textContent = 'Новий товар';
    clearForm();
    document.getElementById('modal-overlay').classList.add('open');
};

const openEditModal = id => {
    const p = products.find(x => x.id === id);
    if (!p) return;
    editingId = id;
    document.getElementById('modal-title').textContent = 'Редагувати товар';
    document.getElementById('f-name').value = p.name;
    document.getElementById('f-price').value = p.price;
    document.getElementById('f-category').value = p.category;
    document.getElementById('f-image').value = p.image || '';
    document.getElementById('modal-overlay').classList.add('open');
};

const closeModal = () => {
    document.getElementById('modal-overlay').classList.remove('open');
    editingId = null;
};

const clearForm = () => {
    ['f-name','f-price','f-image'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('f-category').value = '';
};

const getFormValues = () => ({
    name:     document.getElementById('f-name').value.trim(),
    price:    document.getElementById('f-price').value,
    category: document.getElementById('f-category').value,
    image:    document.getElementById('f-image').value.trim(),
});

const validateForm = ({ name, price, category }) =>
    name.length >= 2 && parseFloat(price) > 0 && category !== '';

const submitModal = () => {
    const vals = getFormValues();
    if (!validateForm(vals)) {
        // trigger HTML5 validation visuals
        ['f-name','f-price','f-category'].forEach(id => {
            const el = document.getElementById(id);
            if (!el.checkValidity()) el.reportValidity();
        });
        return;
    }

    if (editingId) {
        const idx = products.findIndex(x => x.id === editingId);
        products[idx] = updateProduct(products[idx], vals);
        showToast(`Товар #${products[idx].id} «${products[idx].name}» оновлено.`, 'info');
    } else {
        const p = createProduct(vals.name, vals.price, vals.category, vals.image);
        products = [...products, p];
        showToast(`Товар «${p.name}» додано.`, 'success');
    }

    closeModal();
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
        setTimeout(() => toast.remove(), 320);
    }, 3200);
};

// ── Close modal on backdrop click ─────────────────────
document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
});

// ── Seed data ──────────────────────────────────────────
products = [
    createProduct('Бездротові навушники', 2499, 'Електроніка', 'https://jey-tech.com.ua/image/cache/catalog/image2025-05-3012-05-53-1748595977-1000x1000.png'),
    createProduct('Лляна сорочка', 890,  'Одяг',       'https://static.wixstatic.com/media/0b2597_19ae966d9527475ebf68d6f4e17422c4~mv2.png/v1/fill/w_1090,h_1454,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/0b2597_19ae966d9527475ebf68d6f4e17422c4~mv2.png'),
    createProduct('Хіба ревуть воли, як ясла повні', 320,  'Книги',      'https://ridmi.ua/wa-data/public/shop/products/02/webp/76/47/14776/images/43818/43818.750x0.webp'),
    createProduct('Кавова машина', 4200, 'Дім і сад',   'https://images.prom.ua/6252066933_w1280_h640_6252066933.jpg'),
];

renderList();