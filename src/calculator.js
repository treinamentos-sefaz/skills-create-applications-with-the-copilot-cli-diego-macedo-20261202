#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - addition        (add, +)  : a + b
 *   - subtraction     (sub, -)  : a - b
 *   - multiplication  (mul, x)  : a * b
 *   - division        (div, /)  : a / b (divisão por zero gera erro)
 *   - modulo          (%)       : resto de a / b (divisor zero gera erro)
 *   - power                     : base elevada ao expoente
 *   - squareRoot      (sqrt)    : raiz quadrada (número negativo gera erro)
 *
 * Uso:
 *   node src/calculator.js <operação> <a> <b>
 *   node src/calculator.js add 2 3     # 5
 *   node src/calculator.js div 10 4    # 2.5
 *   node src/calculator.js modulo 10 3 # 1
 *   node src/calculator.js power 2 3   # 8
 *   node src/calculator.js sqrt 25     # 5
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

// modulo: retorna o resto da divisão, com o sinal do dividendo
function modulo(a, b) {
  if (b === 0) {
    throw new Error('Divisor zero não é permitido no módulo.');
  }
  return a % b;
}

// power: eleva a base ao expoente
function power(base, exponent) {
  return base ** exponent;
}

// squareRoot: calcula a raiz quadrada no conjunto dos números reais
function squareRoot(n) {
  if (n < 0) {
    throw new Error('Raiz quadrada de números negativos não é permitida.');
  }
  return Math.sqrt(n);
}

const operations = {
  add, '+': add, addition: add,
  sub: subtract, '-': subtract, subtract, subtraction: subtract,
  mul: multiply, x: multiply, '*': multiply, multiply, multiplication: multiply,
  div: divide, '/': divide, divide, division: divide,
  modulo, '%': modulo,
  power,
  squareRoot, sqrt: squareRoot,
};

function main(args) {
  const [op, ...rawOperands] = args;
  const fn = Object.hasOwn(operations, op) ? operations[op] : undefined;
  const operandCount = fn === squareRoot ? 1 : 2;

  if (!fn || rawOperands.length !== operandCount) {
    console.error('Uso: node src/calculator.js <add|sub|mul|div|modulo|power> <a> <b>\n' +
      '     node src/calculator.js <sqrt|squareRoot> <n>');
    return 1;
  }

  const operands = rawOperands.map(Number);
  if (operands.some(Number.isNaN)) {
    console.error('Erro: os operandos devem ser números.');
    return 1;
  }

  try {
    console.log(fn(...operands));
    return 0;
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { add, subtract, multiply, divide, modulo, power, squareRoot };
