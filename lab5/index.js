let isOn = false;
let currentType = "normal";
let currentBrightness = 100;
let timer = null;

let bulb = document.getElementById("bulb");
let statusText = document.getElementById("statusText");
let typeSelect = document.getElementById("bulbType");
let brightnessText = document.getElementById("brightness-text");
let timerText = document.getElementById("timer-text");

typeSelect.onchange = function() {
    currentType = typeSelect.value;
    turnOff();
}

function turnOn() {
    if (isOn === true) {
        alert("Лампочка вже увімкнена!");
        return;
    }

    isOn = true;
    statusText.textContent = "Лампочка увімкнена";

    if (currentType === "normal") {
        bulb.classList.add("on-normal");
    } else if (currentType === "eco") {
        bulb.classList.add("on-eco");
    } else if (currentType === "led") {
        bulb.classList.add("on-led");
    }

    if (currentType !== "eco") {
        brightnessText.textContent = "Яскравість: " + currentBrightness + "%";
        bulb.style.opacity = currentBrightness / 100;
    } else {
        brightnessText.textContent = "Енергозберігаюча лампочка не підтримує регулювання яскравості";
        bulb.style.opacity = 1;
    }

    startTimer();
}

function turnOff() {
    isOn = false;
    statusText.textContent = "Лампочка вимкнена";
    brightnessText.textContent = "";

    bulb.classList.remove("on-normal");
    bulb.classList.remove("on-eco");
    bulb.classList.remove("on-led");

    bulb.style.opacity = 1;

    stopTimer();
}

function changeBrightness() {
    if (isOn === false) {
        alert("Спочатку увімкніть лампочку!");
        return;
    }

    if (currentType === "eco") {
        alert("Енергозберігаюча лампочка не підтримує регулювання яскравості!");
        return;
    }

    let inputValue = prompt("Введіть яскравість від 10 до 100:");

    if (inputValue == null) {
        return;
    }

    let number = parseInt(inputValue);

    if (isNaN(number) || number < 10 || number > 100) {
        alert("Неправильне значення! Введіть число від 10 до 100.");
        return;
    }

    currentBrightness = number;
    brightnessText.textContent = "Яскравість: " + currentBrightness + "%";
    bulb.style.opacity = currentBrightness / 100;
}

function startTimer() {
    stopTimer();

    timerText.textContent = "Автовимкнення через 5 хвилин бездіяльності";

    timer = setTimeout(function() {
        alert("Лампочка автоматично вимкнулась через 5 хвилин бездіяльності!");
        turnOff();
    }, 300000);
}

function stopTimer() {
    if (timer != null) {
        clearTimeout(timer);
        timer = null;
    }
    timerText.textContent = "";
}

document.onmousemove = function() {
    if (isOn === true) {
        startTimer();
    }
}

document.onclick = function() {
    if (isOn === true) {
        startTimer();
    }
}