// Змінні для зберігання стану
var isOn = false;
var currentType = "normal";
var currentBrightness = 100; // в процентах
var timer = null; // тут буде зберігатись таймер автовимкнення

// Беремо елементи зі сторінки
var bulb = document.getElementById("bulb");
var statusText = document.getElementById("statusText");
var typeSelect = document.getElementById("bulbType");
var brightnessText = document.getElementById("brightness-text");
var timerText = document.getElementById("timer-text");

// Коли змінюється тип - оновлюємо змінну і вимикаємо лампочку
typeSelect.onchange = function() {
    currentType = typeSelect.value;
    turnOff();
}

function turnOn() {
    if (isOn == true) {
        alert("Лампочка вже увімкнена!");
        return;
    }

    isOn = true;
    statusText.textContent = "Лампочка увімкнена";

    // Додаємо потрібний клас залежно від типу
    if (currentType == "normal") {
        bulb.classList.add("on-normal");
    } else if (currentType == "eco") {
        bulb.classList.add("on-eco");
    } else if (currentType == "led") {
        bulb.classList.add("on-led");
    }

    // Показуємо яскравість якщо це не еко
    if (currentType != "eco") {
        brightnessText.textContent = "Яскравість: " + currentBrightness + "%";
        // Змінюємо прозорість щоб показати яскравість
        bulb.style.opacity = currentBrightness / 100;
    } else {
        brightnessText.textContent = "Енергозберігаюча лампочка не підтримує регулювання яскравості";
        bulb.style.opacity = 1;
    }

    // Запускаємо таймер автовимкнення - 5 хвилин = 300000 мс
    startTimer();
}

function turnOff() {
    isOn = false;
    statusText.textContent = "Лампочка вимкнена";
    brightnessText.textContent = "";

    // Видаляємо всі класи підсвітки
    bulb.classList.remove("on-normal");
    bulb.classList.remove("on-eco");
    bulb.classList.remove("on-led");

    bulb.style.opacity = 1;

    // Зупиняємо таймер
    stopTimer();
}

function changeBrightness() {
    // Якщо лампочка вимкнена - не можна
    if (isOn == false) {
        alert("Спочатку увімкніть лампочку!");
        return;
    }

    // Еко не підтримує яскравість
    if (currentType == "eco") {
        alert("Енергозберігаюча лампочка не підтримує регулювання яскравості!");
        return;
    }

    var inputValue = prompt("Введіть яскравість від 10 до 100:");

    // Якщо натиснули Скасувати
    if (inputValue == null) {
        return;
    }

    // Перетворюємо рядок на число
    var number = parseInt(inputValue);

    // Перевірка правильності
    if (isNaN(number) || number < 10 || number > 100) {
        alert("Неправильне значення! Введіть число від 10 до 100.");
        return;
    }

    currentBrightness = number;
    brightnessText.textContent = "Яскравість: " + currentBrightness + "%";
    bulb.style.opacity = currentBrightness / 100;
}

function startTimer() {
    // Якщо таймер вже є - спочатку зупиняємо старий
    stopTimer();

    timerText.textContent = "⏱ Автовимкнення через 5 хвилин бездіяльності";

    // setTimeout - спрацює один раз через 5 хвилин
    timer = setTimeout(function() {
        alert("Лампочка автоматично вимкнулась через 5 хвилин бездіяльності!");
        turnOff();
    }, 300000); // 300000 мс = 5 хвилин
}

function stopTimer() {
    if (timer != null) {
        clearTimeout(timer);
        timer = null;
    }
    timerText.textContent = "";
}

// Скидаємо таймер якщо користувач щось робить на сторінці
document.onmousemove = function() {
    if (isOn == true) {
        startTimer();
    }
}

document.onclick = function() {
    if (isOn == true) {
        startTimer();
    }
}