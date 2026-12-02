#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js.
 *
 * Operações suportadas:
 *   - addition        (add, +)  : a + b
 *   - subtraction     (sub, -)  : a - b
 *   - multiplication  (mul, x)  : a * b
 *   - division        (div, /)  : a / b (divisão por zero gera erro)
 *   - modulo          (mod, %)  : a % b (resto; divisor zero gera erro)
 *   - exponentiation  (pow, **) : a ** b (resultado deve ser real e finito)
 *   - squareRoot      (sqrt)    : √a (a deve ser não negativo)
 *
 * Uso:
 *   node src/calculator.js <operação> <a> <b>
 *   node src/calculator.js add 2 3     # 5
 *   node src/calculator.js div 10 4    # 2.5
 *   node src/calculator.js sqrt 9      # 3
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

function validateOperands(...operands) {
  if (!operands.every(Number.isFinite)) {
    throw new Error('Os operandos devem ser números finitos.');
  }
}

// modulo: calcula o resto da divisão, com o sinal do dividendo
function modulo(a, b) {
  validateOperands(a, b);
  if (b === 0) {
    throw new Error('Módulo por zero não é permitido.');
  }
  return a % b;
}

// exponentiation: eleva a à potência b
function exponentiate(a, b) {
  validateOperands(a, b);
  const result = a ** b;
  if (!Number.isFinite(result)) {
    throw new Error('A potência deve ter resultado real e finito.');
  }
  return result;
}

// square root: calcula a raiz quadrada real de a
function squareRoot(a) {
  validateOperands(a);
  if (a < 0) {
    throw new Error('Raiz quadrada de número negativo não é permitida.');
  }
  return Math.sqrt(a);
}

const operations = {
  add, '+': add, addition: add,
  sub: subtract, '-': subtract, subtract, subtraction: subtract,
  mul: multiply, x: multiply, '*': multiply, multiply, multiplication: multiply,
  div: divide, '/': divide, divide, division: divide,
  mod: modulo, '%': modulo, modulo,
  pow: exponentiate, '**': exponentiate, '^': exponentiate, exponentiate, exponentiation: exponentiate,
  sqrt: squareRoot, squareRoot,
};

function main(args) {
  const [op, rawA, rawB] = args;
  const fn = Object.hasOwn(operations, op) ? operations[op] : undefined;

  if (!fn || args.length !== (fn === squareRoot ? 2 : 3)) {
    console.error('Uso: node src/calculator.js <add|sub|mul|div|mod|pow> <a> <b> ou sqrt <a>');
    return 1;
  }

  const a = Number(rawA);
  const b = fn === squareRoot ? undefined : Number(rawB);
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

module.exports = { add, subtract, multiply, divide, modulo, exponentiate, squareRoot };
