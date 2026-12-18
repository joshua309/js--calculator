const display = document.querySelector("#display");
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const equalsButton = document.querySelector('[data-action="equals"]');

let currentNumber = "";
let previousNumber = "";
let operator = "";
let justCalculated = false; // true right after "=" so the next digit starts fresh

// ---------- Logic (used by both buttons and keyboard) ----------

function appendNumber(value) {
  // Start fresh after "=" instead of appending to the result
  if (justCalculated) {
    currentNumber = "";
    justCalculated = false;
  }

  // Don't allow two decimal points
  if (value === "." && currentNumber.includes(".")) return;

  // "." on its own becomes "0."
  if (value === "." && currentNumber === "") currentNumber = "0";

  // No "000"
  if (value === "0" && currentNumber === "0") return;

  // "05" becomes "5"
  if (currentNumber === "0" && value !== ".") currentNumber = "";

  currentNumber += value;
  display.textContent = currentNumber;
}

function chooseOperator(newOperator) {
  if (currentNumber === "") {
    // An operation is pending (e.g. "5 +"), so swap the operator
    if (previousNumber !== "") {
      operator = newOperator;
    }
    return;
  }

  // If there is already a pending operation, calculate it first
  if (previousNumber !== "") {
    calculate();
  }

  justCalculated = false;
  operator = newOperator;
  previousNumber = currentNumber;
  currentNumber = "";
}

function clearAll() {
  currentNumber = "";
  previousNumber = "";
  operator = "";
  justCalculated = false;
  display.textContent = "0";
}

function deleteLast() {
  // Nothing to delete if there's no number being typed, or a result is showing
  if (currentNumber === "" || justCalculated) return;

  currentNumber = currentNumber.slice(0, -1);
  display.textContent = currentNumber === "" ? "0" : currentNumber;
}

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
        justCalculated = false;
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
  justCalculated = true;
}

// ---------- Button clicks ----------

numberButtons.forEach(button => {
  button.addEventListener("click", () => appendNumber(button.dataset.number));
});

operatorButtons.forEach(button => {
  button.addEventListener("click", () => chooseOperator(button.dataset.operator));
});

equalsButton.addEventListener("click", calculate);
clearButton.addEventListener("click", clearAll);
deleteButton.addEventListener("click", deleteLast);

// ---------- Keyboard ----------

document.addEventListener("keydown", event => {
  // Don't hijack shortcuts like Ctrl+C or Cmd+R
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = event.key;

  if (/^[0-9]$/.test(key) || key === ".") {
    appendNumber(key);
  } else if (["+", "-", "*", "/"].includes(key)) {
    event.preventDefault(); // stops "/" opening quick-find in some browsers
    chooseOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault(); // stops Enter from also "clicking" a focused button
    calculate();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    clearAll();
  }
});
