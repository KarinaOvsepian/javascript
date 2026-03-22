// --- 1. ЦИФРОВИЙ ГОДИННИК ---
function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');

    // Використовуємо span class="blink" для двокрапок
    document.getElementById('digital-clock').innerHTML =
        `${h}<span class="blink">:</span>${m}<span class="blink">:</span>${s}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- 2. ТАЙМЕР ЗВОРОТНОГО ВІДЛІКУ ---
const countdownInput = document.getElementById('countdown-input');
const countdownDisplay = document.getElementById('countdown-display');

function updateCountdown() {
    if (!countdownInput.value) return;

    const target = new Date(countdownInput.value).getTime();
    const now = new Date().getTime();
    const diff = target - now;

    if (diff <= 0) {
        countdownDisplay.innerText = "Час вийшов! 🎉";
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    countdownDisplay.innerText = `Залишилось: ${days}д ${hours}г ${mins}хв ${secs}с`;
}
setInterval(updateCountdown, 1000);

// --- 3. КАЛЕНДАР ---
const monthInput = document.getElementById('calendar-month-input');
const calendarDays = document.getElementById('calendar-days');
const calendarHeader = document.getElementById('calendar-header');

// Встановлюємо поточний місяць за замовчуванням
const today = new Date();
monthInput.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

function renderCalendar() {
    const [year, month] = monthInput.value.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    calendarHeader.innerText = firstDay.toLocaleString('uk-UA', { month: 'long', year: 'numeric' });
    calendarDays.innerHTML = '';

    // Назви днів тижня
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].forEach(d => {
        const div = document.createElement('div');
        div.className = 'day-name';
        div.innerText = d;
        calendarDays.appendChild(div);
    });

    // Пусті клітинки до початку місяця (враховуємо, що в JS 0 - це неділя)
    let startingDay = firstDay.getDay();
    startingDay = startingDay === 0 ? 6 : startingDay - 1; // Корекція під Пн-Нд

    for (let i = 0; i < startingDay; i++) {
        calendarDays.appendChild(document.createElement('div'));
    }

    // Дні місяця
    for (let i = 1; i <= lastDay.getDate(); i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        if (i === today.getDate() && (month - 1) === today.getMonth() && year === today.getFullYear()) {
            dayDiv.classList.add('today');
        }
        dayDiv.innerText = i;
        calendarDays.appendChild(dayDiv);
    }
}

monthInput.addEventListener('change', renderCalendar);
renderCalendar();

// --- 4. ДЕНЬ НАРОДЖЕННЯ ---
const bdayInput = document.getElementById('birthday-input');
const bdayDisplay = document.getElementById('birthday-countdown');

function calculateBirthday() {
    if (!bdayInput.value) return;

    const now = new Date();
    const bdayRaw = new Date(bdayInput.value);

    // Створюємо дату наступного ДН
    let nextBday = new Date(now.getFullYear(), bdayRaw.getMonth(), bdayRaw.getDate(), 0, 0, 0);

    // Якщо ДН вже був цього року, беремо наступний рік
    if (nextBday < now) {
        nextBday.setFullYear(now.getFullYear() + 1);
    }

    const diff = nextBday - now;

    // Розрахунок місяців та днів через об'єкти Date для точності
    let months = (nextBday.getFullYear() - now.getFullYear()) * 12 + (nextBday.getMonth() - now.getMonth());
    let tempDate = new Date(now);
    tempDate.setMonth(now.getMonth() + months);

    // Якщо додали забагато місяців (наприклад, сьогодні 31-ше, а в наступному місяці 30 днів)
    if (tempDate > nextBday) {
        months--;
        tempDate = new Date(now);
        tempDate.setMonth(now.getMonth() + months);
    }

    const days = Math.floor((nextBday - tempDate) / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    bdayDisplay.innerText = `До ДН залишилось: ${months}міс. ${days}дн. ${hours}год. ${mins}хв. ${secs}сек.`;
}

setInterval(calculateBirthday, 1000);