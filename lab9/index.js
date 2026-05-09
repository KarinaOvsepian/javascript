const cities = {
    Ukraine: ['Kyiv','Lviv','Odesa','Kharkiv','Dnipro','Zaporizhzhia','Chernivtsi'],
    Poland: ['Warsaw','Kraków','Wrocław','Gdańsk','Poznań'],
    Germany: ['Berlin','Munich','Hamburg','Frankfurt','Cologne'],
    USA: ['New York','Los Angeles','Chicago','Houston','Phoenix'],
    UK: ['London','Manchester','Birmingham','Leeds','Glasgow'],
    France: ['Paris','Lyon','Marseille','Toulouse','Nice'],
    Canada: ['Toronto','Montreal','Vancouver','Calgary','Ottawa'],
    Spain: ['Madrid','Barcelona','Valencia','Seville','Zaragoza'],
    Italy: ['Rome','Milan','Naples','Turin','Florence'],
    Netherlands: ['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven'],
};

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', (i===0) === (tab==='login')));
    document.getElementById('login-panel').classList.toggle('active', tab==='login');
    document.getElementById('register-panel').classList.toggle('active', tab==='register');
}

function togglePwd(id, btn) {
    const inp = document.getElementById(id);
    const isText = inp.type === 'text';
    inp.type = isText ? 'password' : 'text';
    btn.innerHTML = isText
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
}

function loadCities() {
    const country = document.getElementById('r-country').value;
    const cityEl = document.getElementById('r-city');
    cityEl.innerHTML = '<option value="">Select city</option>';
    if (country && cities[country]) {
        cities[country].forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; cityEl.appendChild(o); });
        cityEl.disabled = false;
    } else {
        cityEl.disabled = true;
    }
}

function setField(id, valid, msg='') {
    const el = document.getElementById(id);
    const err = document.getElementById(id+'-err');
    if (!el) return;
    el.classList.toggle('valid', valid && !msg);
    el.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg;
}

function validateLogin() {
    let ok = true;
    const u = document.getElementById('l-username').value.trim();
    const p = document.getElementById('l-password').value;
    if (!u) { setField('l-username', false, 'Username is required'); ok=false; }
    else     { setField('l-username', true, ''); }
    if (p.length < 6) { setField('l-password', false, 'Minimum 6 characters'); ok=false; }
    else              { setField('l-password', true, ''); }
    return ok;
}

function validateRegister() {
    let ok = true;
    const nameRe = (v) => v.trim().length >= 3 && v.trim().length <= 15;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRe = /^\+380\d{9}$/;

    const fn = document.getElementById('r-firstname').value;
    if (!nameRe(fn)) { setField('r-firstname', false, '3–15 characters required'); ok=false; }
    else             { setField('r-firstname', true, ''); }

    const ln = document.getElementById('r-lastname').value;
    if (!nameRe(ln)) { setField('r-lastname', false, '3–15 characters required'); ok=false; }
    else             { setField('r-lastname', true, ''); }

    const em = document.getElementById('r-email').value.trim();
    if (!emailRe.test(em)) { setField('r-email', false, 'Enter a valid email address'); ok=false; }
    else                   { setField('r-email', true, ''); }

    const pw = document.getElementById('r-password').value;
    if (pw.length < 6) { setField('r-password', false, 'Minimum 6 characters'); ok=false; }
    else               { setField('r-password', true, ''); }

    const cf = document.getElementById('r-confirm').value;
    if (cf !== pw) { setField('r-confirm', false, 'Passwords do not match'); ok=false; }
    else if (cf.length >= 6) { setField('r-confirm', true, ''); }

    const ph = document.getElementById('r-phone').value.trim();
    if (!phoneRe.test(ph)) { setField('r-phone', false, 'Format: +380XXXXXXXXX'); ok=false; }
    else                   { setField('r-phone', true, ''); }

    const dob = document.getElementById('r-dob').value;
    const dobErr = document.getElementById('r-dob-err');
    const dobEl  = document.getElementById('r-dob');
    if (!dob) {
        dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
        dobErr.textContent = 'Date of birth is required'; ok=false;
    } else {
        const bd = new Date(dob); const now = new Date();
        if (bd >= now) {
            dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
            dobErr.textContent = 'Date cannot be in the future'; ok=false;
        } else {
            const age = (now - bd) / (365.25*24*3600*1000);
            if (age < 12) {
                dobEl.classList.add('invalid'); dobEl.classList.remove('valid');
                dobErr.textContent = 'You must be at least 12 years old to register'; ok=false;
            } else {
                dobEl.classList.remove('invalid'); dobEl.classList.add('valid');
                dobErr.textContent = '';
            }
        }
    }

    const sex = document.querySelector('input[name=sex]:checked');
    const sg = document.getElementById('sex-group');
    const se = document.getElementById('r-sex-err');
    if (!sex) { sg.classList.add('invalid'); se.textContent = 'Please select your sex'; ok=false; }
    else       { sg.classList.remove('invalid'); se.textContent = ''; }

    const co = document.getElementById('r-country').value;
    if (!co) { setField('r-country', false, 'Country is required'); ok=false; }
    else     { setField('r-country', true, ''); }

    const ci = document.getElementById('r-city').value;
    if (co && !ci) { setField('r-city', false, 'City is required'); ok=false; }
    else if (ci)   { setField('r-city', true, ''); }

    return ok;
}

document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    if (validateLogin()) {
        const s = document.getElementById('login-success');
        s.style.display = 'block';
        setTimeout(() => { s.style.display = 'none'; e.target.reset();
            document.querySelectorAll('#loginForm input').forEach(i => i.classList.remove('valid','invalid'));
        }, 3000);
    }
});

document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    if (validateRegister()) {
        const s = document.getElementById('register-success');
        s.style.display = 'block';
        setTimeout(() => {
            s.style.display = 'none'; e.target.reset();
            document.querySelectorAll('#registerForm input, #registerForm select').forEach(i => i.classList.remove('valid','invalid'));
            document.getElementById('r-city').disabled = true;
        }, 3000);
    }
});