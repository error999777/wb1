function isNegative(num) {
  return num < 0;
}

function trimSpaces(str) {
  return str.trim();
}

function andNot(a, b) {
  return a && !b;
}

function isValueEqual(obj, key, value) {
  return Object.hasOwn(obj, key) && obj[key] === value;
}

function contains(array, element) {
  return array.includes(element);
}

function logEven(array) {
  array.forEach(function (number) {
    if (number % 2 === 0) {
      console.log(number);
    }
  });
}

function squareNumbers(array) {
  return array.map(function (number) {
    return number * number;
  });
}

function showResult(id, result) {
  document.getElementById(id).textContent = JSON.stringify(result);
}

showResult('negative-result', isNegative(-4));
showResult('trim-result', trimSpaces('  Привет  '));
showResult('and-not-result', andNot(true, false));
showResult('property-result', isValueEqual({ age: 19 }, 'age', 19));
showResult('contains-result', contains([2, 4, 6], 4));
showResult('squares-result', squareNumbers([-2, 0, 3]));

const logButton = document.getElementById('log-even');
logButton.addEventListener('click', function () {
  logEven([1, 2, 3, 4, 5, 0, -2]);
  document.getElementById('console-status').textContent = 'Чётные числа выведены в консоль.';
});
logButton.hidden = false;
