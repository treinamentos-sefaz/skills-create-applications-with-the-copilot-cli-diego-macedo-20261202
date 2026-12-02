#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - addition        (add, +)  : a + b
 *   - subtraction     (sub, -)  : a - b
 *   - multiplication  (mul, x)  : a * b
 *   - division        (div, /)  : a / b (divisão por zero gera erro)
 *
 * Uso:
 *   node src/calculator.js <operação> <a> <b>
 *   node src/calculator.js add 2 3     # 5
 *   node src/calculator.js div 10 4    # 2.5
 */

// addition: soma dois números
function add(a, b) {
  return a + b;
}

// subtraction: subtrai b de a
function subtract(a, b) {
  return a - b;
}

// multiplication: multiplica dois números
function multiply(a, b) {
  return a * b;
}

// division: divide a por b
function divide(a, b) {
  if (b === 0) {
    throw new Error('Divisão por zero não é permitida.');
  }
  return a / b;
}

const operations = {
  add, '+': add, addition: add,
  sub: subtract, '-': subtract, subtract, subtraction: subtract,
  mul: multiply, x: multiply, '*': multiply, multiply, multiplication: multiply,
  div: divide, '/': divide, divide, division: divide,
};

function main(args) {
  const [op, rawA, rawB] = args;
  const fn = operations[op];

  if (!fn || args.length !== 3) {
    console.error('Uso: node src/calculator.js <add|sub|mul|div> <a> <b>');
    return 1;
  }

  const a = Number(rawA);
  const b = Number(rawB);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    console.error('Erro: os operandos devem ser números.');
    return 1;
  }

  try {
    console.log(fn(a, b));
    return 0;
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { add, subtract, multiply, divide };
