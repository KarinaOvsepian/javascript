console.log("1.\n");
let sum = 0;
let fibNum1 = 0;
let fibNum2 = 1;
let i = 0;

while (i < 10) {
    console.log(fibNum1);
    sum += fibNum1;
    let next = fibNum1 + fibNum2;
    fibNum1 = fibNum2;
    fibNum2 = next;
    i++;
}

console.log("Fibonacci numbers` sum: ", sum);

console.log("2.\n");
let primeSum = 0;
let primeCount = 0;
for (let prime = 2; primeCount < 1000; prime++) {
    let isPrime = true;
    let divisor = 2;
    while (divisor*divisor <= prime) {//Якщо у числа є дільник, то один із них обов'язково буде меншим або рівним його квадратному кореню.
        if (prime  % divisor === 0) {
            isPrime = false;
            break;
        }
        divisor++;
    }
    if (isPrime) {
        primeSum += prime;
        primeCount++;
    }
}
console.log("Prime sum: ", primeSum);

console.log("3.\n");
let choice = 4;

switch (choice) {
    case 1:
        console.log("Its Monday");
        break;
    case 2:
        console.log("Its Tuesday");
        break;
    case 3:
        console.log("Its Wednesday");
        break;
    case 4:
        console.log("Its Thursday");
        break;
    case 5:
        console.log("Its Friday");
        break;
    case 6:
        console.log("Its Saturday");
        break;
    case 7:
        console.log("Its Sunday");
        break;
    default:
        console.log("Wrong number!");

}
console.log("4.\n");
let strings = ["Hello", "banana", "world"];
function returnOddStrings() {
    strings.forEach(function(oneString) {
        if (oneString.length % 2 !== 0) {
            console.log(oneString);
        }
    });
}
returnOddStrings(strings);

console.log("5.\n");
let nums = [1,45,23,8,79];
let increment = (nums) => {
    nums.forEach(function(num) {
        num ++;
        console.log(num);
    });
}
increment(nums);

console.log("6.\n");
function sumTen(a, b) {
    return a + b === 10 || a - b === 10;
}
console.log(sumTen(2,8));