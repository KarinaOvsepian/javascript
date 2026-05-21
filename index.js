'use strict';

const USERS_KEY   = 'fs_users';
const SESSION_KEY = 'fs_session';
const FAVS_KEY    = 'fs_favorites';
const PER_PAGE    = 30;
const DEBOUNCE_MS = 300;

const API_URL = 'https://randomuser.me/api/?results=150&seed=friendspace2024&nat=ua,us,gb,de,fr';

const CITIES = {
    Ukraine:     ['Kyiv','Lviv','Odesa','Kharkiv','Dnipro','Zaporizhzhia','Chernivtsi'],
    Poland:      ['Warsaw','Kraków','Wrocław','Gdańsk','Poznań'],
    Germany:     ['Berlin','Munich','Hamburg','Frankfurt','Cologne'],
    USA:         ['New York','Los Angeles','Chicago','Houston','Phoenix'],
    UK:          ['London','Manchester','Birmingham','Leeds','Glasgow'],
    France:      ['Paris','Lyon','Marseille','Toulouse','Nice'],
    Canada:      ['Toronto','Montreal','Vancouver','Calgary','Ottawa'],
    Spain:       ['Madrid','Barcelona','Valencia','Seville','Zaragoza'],
    Italy:       ['Rome','Milan','Naples','Turin','Florence'],
    Netherlands: ['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven'],
};

const storageGet = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const storageSet = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };
const storageRm  = key => { try { localStorage.removeItem(key); } catch {} };

const getURLState = () => {
    const p = new URLSearchParams(window.location.search);
    return {
        search:    p.get('q')         || '',
        sort:      p.get('sort')      || '',
        ageMin:    p.get('ageMin')    || '',
        ageMax:    p.get('ageMax')    || '',
        city:      p.get('city')      || '',
        email:     p.get('email')     || '',
        birthFrom: p.get('birthFrom') || '',
        birthTo:   p.get('birthTo')   || '',
        favs:      p.get('favs') === '1',
        page:      parseInt(p.get('page') || '1', 10),
    };
};

const setURLState = state => {
    const p = new URLSearchParams();
    if (state.search)    p.set('q',         state.search);
    if (state.sort)      p.set('sort',      state.sort);
    if (state.ageMin)    p.set('ageMin',    state.ageMin);
    if (state.ageMax)    p.set('ageMax',    state.ageMax);
    if (state.city)      p.set('city',      state.city);
    if (state.email)     p.set('email',     state.email);
    if (state.birthFrom) p.set('birthFrom', state.birthFrom);
    if (state.birthTo)   p.set('birthTo',   state.birthTo);
    if (state.favs)      p.set('favs',      '1');
    if (state.page > 1)  p.set('page',      state.page);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
};

const $ = id => document.getElementById(id);

const DOM = {
    authScreen:      $('auth-screen'),
    appScreen:       $('app-screen'),
    loginPanel:      $('login-panel'),
    registerPanel:   $('register-panel'),
    loginForm:       $('loginForm'),
    registerForm:    $('registerForm'),
    loginSuccess:    $('login-success'),
    registerSuccess: $('register-success'),
    topbarUser:      $('topbar-user'),
    logoutBtn:       $('logout-btn'),
    searchInput:     $('search-input'),
    searchClear:     $('search-clear'),
    sortSelect:      $('sort-select'),
    filterAgeMin:    $('filter-age-min'),
    filterAgeMax:    $('filter-age-max'),
    filterCity:      $('filter-city'),
    filterEmail:     $('filter-email'),
    filterBirthFrom: $('filter-birth-from'),
    filterBirthTo:   $('filter-birth-to'),
    filterFavs:      $('filter-favorites'),
    resetBtn:        $('reset-filters'),
    cardsGrid:       $('cards-grid'),
    resultCount:     $('result-count'),
    paginationTop:   $('pagination-top'),
    paginationBot:   $('pagination-bottom'),
    loading:         $('loading'),
    toast:           $('toast'),
    countrySelect:   $('r-country'),
    citySelect:      $('r-city'),
};

let allUsers       = [];
let favorites      = new Set(storageGet(FAVS_KEY) || []);
let currentState   = getURLState();
let debounceTimer  = null;
let toastTimer     = null;

const showToast = msg => {
    clearTimeout(toastTimer);
    DOM.toast.textContent = msg;
    DOM.toast.classList.remove('hidden');
    requestAnimationFrame(() => DOM.toast.classList.add('show'));
    toastTimer = setTimeout(() => {
        DOM.toast.classList.remove('show');
        setTimeout(() => DOM.toast.classList.add('hidden'), 250);
    }, 2400);
};

const setField = (id, valid, msg = '') => {
    const el  = $(id);
    const err = $(`${id}-err`);
    if (!el) return;
    el.classList.toggle('valid',   valid && !msg);
    el.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg;
};

const clearField = id => setField(id, false, '');

const validateLogin = () => {
    let ok = true;
    const u = $('l-username').value.trim();
    const p = $('l-password').value;
    if (!u) { setField('l-username', false, 'Username is required'); ok = false; }
    else      { setField('l-username', true, ''); }
    if (p.length < 6) { setField('l-password', false, 'Minimum 6 characters'); ok = false; }
    else               { setField('l-password', true, ''); }
    return ok;
};

const validateRegister = () => {
    let ok = true;
    const nameRe  = v => v.trim().length >= 3 && v.trim().length <= 15;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRe = /^\+380\d{9}$/;

    const fn = $('r-firstname').value;
    if (!nameRe(fn)) { setField('r-firstname', false, '3–15 characters required'); ok = false; }
    else              { setField('r-firstname', true, ''); }

    const ln = $('r-lastname').value;
    if (!nameRe(ln)) { setField('r-lastname', false, '3–15 characters required'); ok = false; }
    else              { setField('r-lastname', true, ''); }

    const un = $('r-username').value.trim();
    if (un.length < 3) { setField('r-username', false, 'Minimum 3 characters'); ok = false; }
    else {
        const users = getUsers();
        if (users.find(u => u.username === un)) { setField('r-username', false, 'Username already taken'); ok = false; }
        else { setField('r-username', true, ''); }
    }

    const em = $('r-email').value.trim();
    if (!emailRe.test(em)) { setField('r-email', false, 'Enter a valid email address'); ok = false; }
    else                    { setField('r-email', true, ''); }

    const pw = $('r-password').value;
    if (pw.length < 6) { setField('r-password', false, 'Minimum 6 characters'); ok = false; }
    else                { setField('r-password', true, ''); }

    const cf = $('r-confirm').value;
    if (cf !== pw) { setField('r-confirm', false, 'Passwords do not match'); ok = false; }
    else if (cf.length >= 6) { setField('r-confirm', true, ''); }

    const ph = $('r-phone').value.trim();
    if (!phoneRe.test(ph)) { setField('r-phone', false, 'Format: +380XXXXXXXXX'); ok = false; }
    else                    { setField('r-phone', true, ''); }

    const dob    = $('r-dob').value;
    const dobEl  = $('r-dob');
    const dobErr = $('r-dob-err');
    if (!dob) {
        dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
        dobErr.textContent = 'Date of birth is required'; ok = false;
    } else {
        const bd = new Date(dob), now = new Date();
        if (bd >= now) {
            dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
            dobErr.textContent = 'Date cannot be in the future'; ok = false;
        } else {
            const age = (now - bd) / (365.25 * 24 * 3600 * 1000);
            if (age < 12) {
                dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
                dobErr.textContent = 'Must be at least 12 years old'; ok = false;
            } else {
                dobEl.classList.remove('invalid'); dobEl.classList.add('valid');
                dobErr.textContent = '';
            }
        }
    }

    const sex = document.querySelector('input[name=sex]:checked');
    const sg  = $('sex-group');
    const se  = $('r-sex-err');
    if (!sex) { sg.classList.add('invalid'); se.textContent = 'Please select your sex'; ok = false; }
    else       { sg.classList.remove('invalid'); se.textContent = ''; }

    const co = DOM.countrySelect.value;
    if (!co) { setField('r-country', false, 'Country is required'); ok = false; }
    else      { setField('r-country', true, ''); }

    const ci = DOM.citySelect.value;
    if (co && !ci) { setField('r-city', false, 'City is required'); ok = false; }
    else if (ci)   { setField('r-city', true, ''); }

    return ok;
};

const EYE_OPEN  = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

const togglePwd = btn => {
    const inp = $(btn.dataset.target);
    const isText = inp.type === 'text';
    inp.type = isText ? 'password' : 'text';
    btn.innerHTML = isText ? EYE_OPEN : EYE_CLOSE;
};

const loadCities = () => {
    const country = DOM.countrySelect.value;
    DOM.citySelect.innerHTML = '<option value="">Select city</option>';
    if (country && CITIES[country]) {
        CITIES[country].forEach(c => {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            DOM.citySelect.appendChild(o);
        });
        DOM.citySelect.disabled = false;
    } else {
        DOM.citySelect.disabled = true;
    }
};

const getUsers   = () => storageGet(USERS_KEY) || [];
const saveUsers  = users => storageSet(USERS_KEY, users);
const getSession = () => storageGet(SESSION_KEY);
const saveSession = user => storageSet(SESSION_KEY, user);
const clearSession = () => storageRm(SESSION_KEY);

const switchTab = tab => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    DOM.loginPanel.classList.toggle('active',    tab === 'login');
    DOM.registerPanel.classList.toggle('active', tab === 'register');
};

const handleLogin = e => {
    e.preventDefault();
    if (!validateLogin()) return;

    const username = $('l-username').value.trim();
    const password = $('l-password').value;
    const users    = getUsers();
    const found    = users.find(u => u.username === username && u.password === password);

    if (!found) {
        setField('l-username', false, 'Invalid username or password');
        setField('l-password', false, '');
        return;
    }

    DOM.loginSuccess.style.display = 'block';
    setTimeout(() => {
        DOM.loginSuccess.style.display = 'none';
        saveSession(found);
        enterApp(found);
    }, 900);
};

const handleRegister = e => {
    e.preventDefault();
    if (!validateRegister()) return;

    const dob = new Date($('r-dob').value);
    const age = Math.floor((new Date() - dob) / (365.25 * 24 * 3600 * 1000));
    const sex = document.querySelector('input[name=sex]:checked').value;

    const newUser = {
        username:     $('r-username').value.trim(),
        firstName:    capitalize($('r-firstname').value.trim()),
        lastName:     capitalize($('r-lastname').value.trim()),
        email:        $('r-email').value.trim(),
        password:     $('r-password').value,
        phone:        $('r-phone').value.trim(),
        dob:          $('r-dob').value,
        age,
        sex,
        country:      DOM.countrySelect.value,
        city:         DOM.citySelect.value,
        registeredAt: new Date().toISOString(),
    };

    saveUsers([...getUsers(), newUser]);
    DOM.registerSuccess.style.display = 'block';
    setTimeout(() => {
        DOM.registerSuccess.style.display = 'none';
        DOM.registerForm.reset();
        DOM.citySelect.disabled = true;
        document.querySelectorAll('#registerForm input, #registerForm select')
            .forEach(i => i.classList.remove('valid', 'invalid'));
        saveSession(newUser);
        enterApp(newUser);
    }, 1000);
};

const handleLogout = () => {
    clearSession();
    allUsers = [];
    DOM.appScreen.classList.add('hidden');
    DOM.authScreen.classList.remove('hidden');
    DOM.loginForm.reset();
    document.querySelectorAll('#loginForm input').forEach(i => i.classList.remove('valid', 'invalid'));
    switchTab('login');
    showToast('Signed out. See you soon!');
};

const enterApp = user => {
    DOM.authScreen.classList.add('hidden');
    DOM.appScreen.classList.remove('hidden');
    DOM.topbarUser.textContent = `@${user.username}`;
    currentState = getURLState();
    syncControlsFromState();
    if (allUsers.length === 0) {
        loadFriends();
    } else {
        renderAll();
    }
};

const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);

const loadFriends = async () => {
    DOM.cardsGrid.innerHTML = '';
    DOM.cardsGrid.appendChild(DOM.loading);
    DOM.loading.style.display = 'flex';

    try {
        const resp = await fetch(API_URL);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        allUsers = data.results.map(mapApiUser);
        DOM.loading.style.display = 'none';
        renderAll();
    } catch (err) {
        DOM.loading.style.display = 'none';
        showError(`Failed to load: ${err.message}`);
        showToast('⚠ Network error — could not load friends');
    }
};

const mapApiUser = u => ({
    id:           u.login.uuid,
    firstName:    capitalize(u.name.first),
    lastName:     capitalize(u.name.last),
    age:          u.dob.age,
    birthYear:    new Date(u.dob.date).getFullYear(),
    phone:        u.phone,
    email:        u.email,
    city:         u.location.city,
    country:      u.location.country,
    photo:        u.picture.large,
    registeredAt: u.registered.date,
});

const filterUsers = (users, state) => users.filter(u => {
    if (state.search) {
        const q    = state.search.toLowerCase();
        const full = `${u.firstName} ${u.lastName}`.toLowerCase();
        if (!full.includes(q)) return false;
    }
    if (state.ageMin && u.age < parseInt(state.ageMin, 10)) return false;
    if (state.ageMax && u.age > parseInt(state.ageMax, 10)) return false;
    if (state.city  && !u.city.toLowerCase().includes(state.city.toLowerCase())) return false;
    if (state.email && !u.email.toLowerCase().includes(state.email.toLowerCase())) return false;
    if (state.birthFrom && u.birthYear < parseInt(state.birthFrom, 10)) return false;
    if (state.birthTo   && u.birthYear > parseInt(state.birthTo, 10))   return false;
    if (state.favs && !favorites.has(u.id)) return false;
    return true;
});

const sortUsers = (users, sort) => {
    if (!sort) return users;
    return [...users].sort((a, b) => {
        switch (sort) {
            case 'name-asc':  return `${a.firstName}${a.lastName}`.localeCompare(`${b.firstName}${b.lastName}`);
            case 'name-desc': return `${b.firstName}${b.lastName}`.localeCompare(`${a.firstName}${a.lastName}`);
            case 'age-asc':   return a.age - b.age;
            case 'age-desc':  return b.age - a.age;
            case 'date-asc':  return new Date(a.registeredAt) - new Date(b.registeredAt);
            case 'date-desc': return new Date(b.registeredAt) - new Date(a.registeredAt);
            default:          return 0;
        }
    });
};

const paginateUsers = (users, page) => {
    const total      = users.length;
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    const safePage   = Math.min(Math.max(1, page), totalPages);
    const start      = (safePage - 1) * PER_PAGE;
    return { slice: users.slice(start, start + PER_PAGE), total, totalPages, safePage };
};

const renderAll = () => {
    setURLState(currentState);
    const filtered = filterUsers(allUsers, currentState);
    const sorted   = sortUsers(filtered, currentState.sort);
    const { slice, total, totalPages, safePage } = paginateUsers(sorted, currentState.page);

    if (safePage !== currentState.page) currentState = { ...currentState, page: safePage };

    DOM.resultCount.textContent = `${total} friend${total !== 1 ? 's' : ''}`;
    renderCards(slice);
    renderPagination(safePage, totalPages, DOM.paginationTop);
    renderPagination(safePage, totalPages, DOM.paginationBot);
};

const renderCards = users => {
    DOM.cardsGrid.innerHTML = '';
    if (users.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML = '<div class="empty-icon">🔍</div><p>No results. Try different filters.</p>';
        DOM.cardsGrid.appendChild(empty);
        return;
    }
    const frag = document.createDocumentFragment();
    users.forEach((u, i) => frag.appendChild(buildCard(u, i)));
    DOM.cardsGrid.appendChild(frag);
};

const buildCard = (u, idx) => {
    const isFav = favorites.has(u.id);
    const card  = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${Math.min(idx, 15) * 28}ms`;
    card.dataset.id = u.id;

    const regDate = new Date(u.registeredAt).toLocaleDateString('en-GB', { year:'numeric', month:'short', day:'numeric' });

    card.innerHTML = `
    <div class="card-avatar-wrap">
      <img class="card-avatar" src="${esc(u.photo)}" alt="${esc(u.firstName)}" loading="lazy"
           onerror="this.style.display='none';this.parentElement.querySelector('.card-avatar-placeholder').style.display='flex'"/>
      <div class="card-avatar-placeholder">${u.firstName.charAt(0)}</div>
    </div>
    <div class="card-body">
      <div class="card-name">${esc(u.firstName)} ${esc(u.lastName)}</div>
      <div class="card-age">${u.age} yo &middot; b. ${u.birthYear}</div>
      <div class="card-details">
        <div class="card-detail">${iconPhone()}<span title="${esc(u.phone)}">${esc(u.phone)}</span></div>
        <div class="card-detail">${iconEmail()}<span title="${esc(u.email)}">${esc(u.email)}</span></div>
        <div class="card-detail">${iconPin()}<span>${esc(u.city)}, ${esc(u.country)}</span></div>
      </div>
    </div>
    <div class="card-footer">
      <span class="card-date">joined ${regDate}</span>
      <button class="btn-fav ${isFav ? 'active' : ''}" data-id="${u.id}" title="${isFav ? 'Remove from saved' : 'Save friend'}">
        ${isFav ? '⭐' : '☆'}
      </button>
    </div>
  `;
    return card;
};

const esc = s => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const iconPhone = () => `<svg class="card-detail-icon" viewBox="0 0 16 16" fill="none"><path d="M2.5 3.5a1 1 0 0 1 1-1h1.618a.5.5 0 0 1 .447.276l1 2a.5.5 0 0 1-.083.563L5.5 6.5s.9 2 4 4l1.161-.982a.5.5 0 0 1 .563-.083l2 1a.5.5 0 0 1 .276.447v1.618a1 1 0 0 1-1 1C5.134 13.5 2.5 7.523 2.5 3.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const iconEmail = () => `<svg class="card-detail-icon" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="9" rx="1.5" stroke="currentColor" stroke-width="1.2"/><path d="M2.5 4.5 8 9l5.5-4.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const iconPin  = () => `<svg class="card-detail-icon" viewBox="0 0 16 16" fill="none"><path d="M8 2a4 4 0 0 1 4 4c0 3-4 8-4 8S4 9 4 6a4 4 0 0 1 4-4Z" stroke="currentColor" stroke-width="1.2"/><circle cx="8" cy="6" r="1.5" stroke="currentColor" stroke-width="1.2"/></svg>`;

const renderPagination = (page, totalPages, container) => {
    container.innerHTML = '';
    if (totalPages <= 1) return;

    const pages = buildPageList(page, totalPages);
    const frag  = document.createDocumentFragment();

    const prev = mkPageBtn('←', page > 1, () => goPage(page - 1));
    if (page === 1) prev.disabled = true;
    frag.appendChild(prev);

    pages.forEach(p => {
        if (p === '…') {
            const d = mkPageBtn('…', false, null);
            d.classList.add('dots');
            frag.appendChild(d);
        } else {
            const b = mkPageBtn(String(p), true, () => goPage(p));
            if (p === page) b.classList.add('active');
            frag.appendChild(b);
        }
    });

    const next = mkPageBtn('→', page < totalPages, () => goPage(page + 1));
    if (page === totalPages) next.disabled = true;
    frag.appendChild(next);

    container.appendChild(frag);
};

const mkPageBtn = (label, enabled, onClick) => {
    const btn = document.createElement('button');
    btn.className = 'page-btn';
    btn.textContent = label;
    if (!enabled) btn.disabled = true;
    if (onClick) btn.addEventListener('click', onClick);
    return btn;
};

const buildPageList = (current, total) => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4)           return [1,2,3,4,5,'…',total];
    if (current >= total - 3)   return [1,'…',total-4,total-3,total-2,total-1,total];
    return [1,'…',current-1,current,current+1,'…',total];
};

const goPage = page => {
    currentState = { ...currentState, page };
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

const showError = msg => {
    DOM.cardsGrid.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>${esc(msg)}</p></div>`;
};

const toggleFavorite = id => {
    const wasFav = favorites.has(id);
    wasFav ? favorites.delete(id) : favorites.add(id);
    storageSet(FAVS_KEY, [...favorites]);

    const btn = DOM.cardsGrid.querySelector(`.btn-fav[data-id="${id}"]`);
    if (btn) {
        btn.classList.toggle('active', !wasFav);
        btn.textContent = wasFav ? '☆' : '⭐';
        btn.title = wasFav ? 'Save friend' : 'Remove from saved';
    }
    showToast(wasFav ? 'Removed from saved' : 'Saved ⭐');
    if (currentState.favs) renderAll();
};

const syncControlsFromState = () => {
    DOM.searchInput.value      = currentState.search;
    DOM.sortSelect.value       = currentState.sort;
    DOM.filterAgeMin.value     = currentState.ageMin;
    DOM.filterAgeMax.value     = currentState.ageMax;
    DOM.filterCity.value       = currentState.city;
    DOM.filterEmail.value      = currentState.email;
    DOM.filterBirthFrom.value  = currentState.birthFrom;
    DOM.filterBirthTo.value    = currentState.birthTo;
    DOM.filterFavs.checked     = currentState.favs;
    DOM.searchClear.classList.toggle('hidden', !currentState.search);
};

const applyFilters = () => {
    currentState = {
        search:    DOM.searchInput.value.trim(),
        sort:      DOM.sortSelect.value,
        ageMin:    DOM.filterAgeMin.value,
        ageMax:    DOM.filterAgeMax.value,
        city:      DOM.filterCity.value.trim(),
        email:     DOM.filterEmail.value.trim(),
        birthFrom: DOM.filterBirthFrom.value,
        birthTo:   DOM.filterBirthTo.value,
        favs:      DOM.filterFavs.checked,
        page:      1,
    };
    renderAll();
};

const debounceApply = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyFilters, DEBOUNCE_MS);
};

const resetFilters = () => {
    currentState = { search:'', sort:'', ageMin:'', ageMax:'', city:'', email:'', birthFrom:'', birthTo:'', favs:false, page:1 };
    syncControlsFromState();
    renderAll();
};

const bindEvents = () => {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('.eye-btn').forEach(btn => {
        btn.addEventListener('click', () => togglePwd(btn));
    });

    DOM.countrySelect.addEventListener('change', loadCities);

    DOM.loginForm.addEventListener('submit', handleLogin);
    DOM.registerForm.addEventListener('submit', handleRegister);

    DOM.logoutBtn.addEventListener('click', handleLogout);

    DOM.searchInput.addEventListener('input', () => {
        DOM.searchClear.classList.toggle('hidden', !DOM.searchInput.value);
        debounceApply();
    });
    DOM.searchClear.addEventListener('click', () => {
        DOM.searchInput.value = '';
        DOM.searchClear.classList.add('hidden');
        applyFilters();
    });

    DOM.sortSelect.addEventListener('change', applyFilters);
    [DOM.filterAgeMin, DOM.filterAgeMax, DOM.filterCity, DOM.filterEmail, DOM.filterBirthFrom, DOM.filterBirthTo]
        .forEach(el => el.addEventListener('input', debounceApply));
    DOM.filterFavs.addEventListener('change', applyFilters);

    DOM.resetBtn.addEventListener('click', resetFilters);

    DOM.cardsGrid.addEventListener('click', e => {
        const btn = e.target.closest('.btn-fav');
        if (btn) toggleFavorite(btn.dataset.id);
    });

    window.addEventListener('popstate', () => {
        currentState = getURLState();
        syncControlsFromState();
        renderAll();
    });
};

const init = () => {
    bindEvents();
    const session = getSession();
    if (session) enterApp(session);
};

init();