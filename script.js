const display = document.querySelector("#display");
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const equalsButton = document.querySelector('[data-action="equals"]');

let currentNumber = "";
let previousNumber = "";
let operator = "";

// Numbers and decimal point
numberButtons.forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.number;

    // Don't allow two decimal points
    if (value === "." && currentNumber.includes(".")) return;

    currentNumber += value;
    display.textContent = currentNumber;
  });
});

// Operators: + - * /
operatorButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (currentNumber === "") return;

    // If there is already a pending operation, calculate it first
    if (previousNumber !== "") {
      calculate();
    }

    operator = button.dataset.operator;
    previousNumber = currentNumber;
    currentNumber = "";
  });
});

// Equals
equalsButton.addEventListener("click", () => {
  calculate();
});

// Clear
clearButton.addEventListener("click", () => {
  currentNumber = "";
  previousNumber = "";
  operator = "";
  display.textContent = "0";
});

// Delete last digit
deleteButton.addEventListener("click", () => {
  currentNumber = currentNumber.slice(0, -1);
  display.textContent = currentNumber === "" ? "0" : currentNumber;
});

// The calculation
function calculate() {
  if (previousNumber === "" || currentNumber === "" || operator === "") return;

  const a = parseFloat(previousNumber);
  const b = parseFloat(currentNumber);
  let result;

  switch (operator) {
    case "+":
      result = a + b;
      break;
    case "-":
      result = a - b;
      break;
    case "*":
      result = a * b;
      break;
    case "/":
      if (b === 0) {
        display.textContent = "Cannot divide by 0";
        currentNumber = "";
        previousNumber = "";
        operator = "";
        return;
      }
      result = a / b;
      break;
  }

  // Avoid long decimals like 0.30000000000000004
  result = Math.round(result * 1e10) / 1e10;

  display.textContent = result;
  currentNumber = String(result);
  previousNumber = "";
  operator = "";
}