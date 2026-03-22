// Налаштування часу за замовчуванням
let times = {
    red: 5,
    yellow: 3,
    green: 7
};

let currentState = 'setup';
let intervalId = null;
let timeoutId = null;
let blinkCount = 0;
let states = ['red', 'yellow', 'green', 'yellowBlink'];

const lights = {
    red: document.getElementById('redLight'),
    yellow: document.getElementById('yellowLight'),
    green: document.getElementById('greenLight')
};

const statusEl = document.getElementById('status');
const timers = {
    red: document.getElementById('redTimer'),
    yellow: document.getElementById('yellowTimer'),
    green: document.getElementById('greenTimer')
};

// Функція очищення всіх ламп
function clearLights() {
    Object.values(lights).forEach(light => {
        light.classList.remove('active', 'blink');
    });
}

// Встановлення активної лампи
function setActiveLight(state) {
    clearLights();
    switch(state) {
        case 'red':
            lights.red.classList.add('active');
            break;
        case 'yellow':
            lights.yellow.classList.add('active');
            break;
        case 'green':
            lights.green.classList.add('active');
            break;
        case 'yellowBlink':
            lights.yellow.classList.add('active', 'blink');
            break;
    }
}

// Оновлення статусу та таймерів
function updateStatus(state, remainingTime = null) {
    const statusText = {
        'red': `🔴 ЧЕРВОНИЙ`,
        'yellow': `🟡 ЖОВТИЙ`,
        'green': `🟢 ЗЕЛЕНИЙ`,
        'yellowBlink': `🟡 ЖОВТИЙ (миготить)`
    };

    statusEl.textContent = remainingTime !== null ?
        `${statusText[state] || state} (${remainingTime}с)` :
        statusText[state] || state;

    // Оновлення таймерів
    Object.keys(times).forEach(color => {
        timers[color].textContent = times[color];
    });
}

// Основний цикл світлофора
function trafficLightCycle() {
    if (currentState === 'red') {
        setTimeout(() => {
            currentState = 'yellow';
            updateStatus(currentState);
            setActiveLight(currentState);
            trafficLightCycle();
        }, times.red * 1000);
    }
    else if (currentState === 'yellow') {
        setTimeout(() => {
            currentState = 'green';
            updateStatus(currentState);
            setActiveLight(currentState);
            trafficLightCycle();
        }, times.yellow * 1000);
    }
    else if (currentState === 'green') {
        setTimeout(() => {
            currentState = 'yellowBlink';
            updateStatus(currentState);
            setActiveLight(currentState);
            blinkYellow();
        }, times.green * 1000);
    }
}

// Миготіння жовтого (3 рази)
function blinkYellow() {
    blinkCount = 0;
    const blinkInterval = setInterval(() => {
        blinkCount++;
        if (blinkCount >= 6) { // 3 повних миготіння (вкл/викл)
            clearInterval(blinkInterval);
            currentState = 'red';
            updateStatus(currentState);
            setActiveLight(currentState);
            trafficLightCycle();
        }
    }, 500);
}

// Налаштування кастомного часу
function setCustomTimes() {
    stopTrafficLight();

    times.red = parseInt(prompt('Час червоного (сек):', times.red)) || 5;
    times.yellow = parseInt(prompt('Час жовтого (сек):', times.yellow)) || 3;
    times.green = parseInt(prompt('Час зеленого (сек):', times.green)) || 7;

    updateStatus('setup');
    updateTimers();
}

// Оновлення відображення таймерів
function updateTimers() {
    Object.keys(times).forEach(color => {
        timers[color].textContent = times[color];
    });
}

// Наступний стан вручну
function nextState() {
    stopTrafficLight();
    const currentIndex = states.indexOf(currentState);
    const nextIndex = (currentIndex + 1) % states.length;
    currentState = states[nextIndex];

    updateStatus(currentState);
    setActiveLight(currentState);
}

// Старт світлофора
function startTrafficLight() {
    stopTrafficLight();
    currentState = 'red';
    updateStatus(currentState);
    setActiveLight(currentState);
    trafficLightCycle();
}

// Стоп світлофора
function stopTrafficLight() {
    if (intervalId) clearInterval(intervalId);
    if (timeoutId) clearTimeout(timeoutId);
    intervalId = null;
    timeoutId = null;
    clearLights();
    updateStatus('stop');
}

// Ініціалізація
updateStatus('setup');
updateTimers();