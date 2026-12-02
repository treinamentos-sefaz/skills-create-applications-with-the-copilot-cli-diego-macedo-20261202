const { spawnSync } = require('child_process');
const path = require('path');
const { add, subtract, multiply, divide, modulo, power, squareRoot } = require('../calculator');

const CLI = path.join(__dirname, '..', 'calculator.js');
const run = (...args) => spawnSync('node', [CLI, ...args], { encoding: 'utf8' });

describe('addition', () => {
  test('2 + 3 = 5', () => expect(add(2, 3)).toBe(5));
  test('números negativos', () => expect(add(-2, -3)).toBe(-5));
  test('positivo + negativo', () => expect(add(5, -8)).toBe(-3));
  test('zero é elemento neutro', () => expect(add(7, 0)).toBe(7));
  test('decimais', () => expect(add(0.5, 0.25)).toBeCloseTo(0.75));
  test('0.1 + 0.2 ≈ 0.3', () => expect(add(0.1, 0.2)).toBeCloseTo(0.3));
  test('números grandes', () => expect(add(1e15, 1e15)).toBe(2e15));
});

describe('subtraction', () => {
  test('10 - 4 = 6', () => expect(subtract(10, 4)).toBe(6));
  test('resultado negativo', () => expect(subtract(4, 10)).toBe(-6));
  test('números negativos', () => expect(subtract(-5, -3)).toBe(-2));
  test('subtrair zero', () => expect(subtract(9, 0)).toBe(9));
  test('x - x = 0', () => expect(subtract(3.5, 3.5)).toBe(0));
  test('decimais', () => expect(subtract(1.5, 0.25)).toBeCloseTo(1.25));
});

describe('multiplication', () => {
  test('45 * 2 = 90', () => expect(multiply(45, 2)).toBe(90));
  test('por zero', () => expect(multiply(123, 0)).toBe(0));
  test('por um', () => expect(multiply(8, 1)).toBe(8));
  test('sinais diferentes', () => expect(multiply(-4, 3)).toBe(-12));
  test('dois negativos', () => expect(multiply(-4, -3)).toBe(12));
  test('decimais', () => expect(multiply(0.5, 0.5)).toBeCloseTo(0.25));
});

describe('division', () => {
  test('20 / 5 = 4', () => expect(divide(20, 5)).toBe(4));
  test('resultado decimal', () => expect(divide(10, 4)).toBe(2.5));
  test('sinais diferentes', () => expect(divide(-9, 3)).toBe(-3));
  test('dois negativos', () => expect(divide(-9, -3)).toBe(3));
  test('zero dividido por número', () => expect(divide(0, 5)).toBe(0));
  test('divisão por um', () => expect(divide(7, 1)).toBe(7));
  test('divisão por zero lança erro', () => {
    expect(() => divide(10, 0)).toThrow('Divisão por zero não é permitida.');
  });
  test('0 / 0 lança erro', () => {
    expect(() => divide(0, 0)).toThrow();
  });
  test('divisão por -0 lança erro', () => {
    expect(() => divide(1, -0)).toThrow();
  });
});

describe('modulo', () => {
  test.each([
    [5, 2, 1],
    [10, 3, 1],
    [10, 5, 0],
    [0, 3, 0],
    [-10, 3, -1],
    [10, -3, 1],
    [5.5, 2, 1.5],
  ])('%s %% %s = %s', (a, b, expected) => {
    expect(modulo(a, b)).toBe(expected);
  });

  test.each([0, -0])('divisor %s lança erro', (b) => {
    expect(() => modulo(10, b)).toThrow('Divisor zero não é permitido no módulo.');
  });

  test('0 % 0 lança erro', () => {
    expect(() => modulo(0, 0)).toThrow('Divisor zero não é permitido no módulo.');
  });
});

describe('power', () => {
  test.each([
    [2, 3, 8],
    [5, 0, 1],
    [0, 3, 0],
    [-2, 3, -8],
    [-2, 2, 4],
    [2, -2, 0.25],
    [9, 0.5, 3],
  ])('%s elevado a %s = %s', (base, exponent, expected) => {
    expect(power(base, exponent)).toBeCloseTo(expected);
  });
});

describe('squareRoot', () => {
  test.each([[16, 4], [25, 5], [0, 0], [0.25, 0.5], [2, Math.SQRT2]])(
    'raiz de %s = %s', (n, expected) => {
      expect(squareRoot(n)).toBeCloseTo(expected);
    }
  );

  test.each([-16, -1, -0.25])('raiz de %s lança erro', (n) => {
    expect(() => squareRoot(n)).toThrow('Raiz quadrada de números negativos não é permitida.');
  });
});

describe('CLI', () => {
  test.each([
    [['add', '2', '3'], '5'],
    [['sub', '10', '4'], '6'],
    [['mul', '45', '2'], '90'],
    [['div', '20', '5'], '4'],
    [['+', '2', '3'], '5'],
    [['-', '10', '4'], '6'],
    [['x', '45', '2'], '90'],
    [['/', '20', '5'], '4'],
    [['modulo', '10', '3'], '1'],
    [['modulo', '5', '2'], '1'],
    [['%', '10', '3'], '1'],
    [['power', '2', '3'], '8'],
    [['power', '2', '-2'], '0.25'],
    [['sqrt', '16'], '4'],
    [['sqrt', '25'], '5'],
    [['squareRoot', '0.25'], '0.5'],
  ])('%j -> %s', (args, expected) => {
    const r = run(...args);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe(expected);
  });

  test('divisão por zero retorna erro', () => {
    const r = run('div', '1', '0');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/Divisão por zero/);
  });

  test('operação desconhecida', () => {
    expect(run('pow', '2', '3').status).toBe(1);
  });

  test('operandos não numéricos', () => {
    const r = run('add', 'a', '3');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/números/);
  });

  test('argumentos insuficientes', () => {
    expect(run('add', '2').status).toBe(1);
  });

  test.each([
    [['modulo', '1', '0'], /Divisor zero/],
    [['modulo', '0', '0'], /Divisor zero/],
    [['sqrt', '-16'], /negativos/],
    [['power', 'abc', '3'], /números/],
    [['sqrt', '-1'], /negativos/],
    [['sqrt', 'abc'], /números/],
    [['sqrt'], /Uso:/],
    [['sqrt', '25', '2'], /Uso:/],
    [['modulo', '10'], /Uso:/],
    [['power', '2'], /Uso:/],
    [['power', '2', '3', '4'], /Uso:/],
    [['toString', '2', '3'], /Uso:/],
  ])('%j retorna erro', (args, message) => {
    const r = run(...args);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(message);
    expect(r.stdout).toBe('');
  });
});
