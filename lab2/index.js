//оператори порівняння
//1
const numbers = [12, 3, 45, 67, 1, 55];

function minMaxFinder(arr) {
    let min = arr[0];
    let max = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
        if (arr[i] < min) {
            min = arr[i];
        }
    }
    console.log("Max is: " + max);
    console.log("Min is: " + min);
}
minMaxFinder(numbers);

//2
let man = {
    name: "John",
    age: 32
};

let woman = {
    name: "Mary",
    age: 28
};

console.log("Is the man older than the woman? ", man.age > woman.age);

//логічні оператори
//1
function inRange(num, start, end) {
    let check = num <= end && num >= start;
    console.log("Is the number in range?", check);
    return check;
}
inRange(3, -9, 12);

//2
let variable = true;
variable = !variable;
console.log("Changed variable: ",variable);

//умовні розгалуження
//1
function scoreTellerIf (score) {
    if (score <= 3 && score > 0) return "Незадовільно";
    if (score <=6) return "Задовільно";
    if (score >= 9) return "Добре";
    if (score <= 12) return "Відмінно";
    return "Некоректно введена оцінка!";
}
console.log("Score (if): ",scoreTellerIf(12));

function scoreTellerQ (score) {
    return (score <= 3 && score > 0) ? "Незадовільно" :
        (score <= 6) ? "Задовільно" :
            (score >= 9) ? "Добре" :
                (score <= 12) ? "Відмінно" :
                    "Некоректно введена оцінка!";
}

console.log("Score (?): ", scoreTellerQ(3));

//2
function seasonTellerIf (month) {
    let m = month.toString().toLowerCase();
    if (m === "december" || m === "january" || m === "february") {
        return "It`s winter!";
    } else {
        if (m === "march" || m === "april" || m === "may") {
            return "It`s spring!";
        } else {
            if (m === "june" || m === "july" || m === "august") {
                return "It`s summer!";
            } else {
                if (m === "september" || m === "october" || m === "november") {
                    return "It`s fall!";
                }
            }
        }
    }
}
console.log(seasonTellerIf("june"));

function seasonTellerQ (month) {
    return (month === "december" || month === "january" || month === "february") ? "It`s winter!" :
        (month === "march" || month === "april" || month === "may") ? "It`s spring!" :
            (month === "june" || month === "july" || month === "august") ? "It`s summer!" :
                (month === "september" || month === "october" || month === "november") ? "It`s fall!" :
                    "Incorrect month!";
}
console.log(seasonTellerQ("may"));

