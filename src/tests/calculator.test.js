const { spawnSync } = require('child_process');
const path = require('path');
const { add, subtract, multiply, divide, modulo, exponentiate, squareRoot } = require('../calculator');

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
    [10, 3, 1], [-10, 3, -1], [10, -3, 1],
    [0, 3, 0], [6, 3, 0], [5.5, 2, 1.5],
  ])('%s %% %s = %s', (a, b, expected) => {
    expect(modulo(a, b)).toBe(expected);
  });

  test.each([0, -0])('divisor %s lança erro', b => {
    expect(() => modulo(10, b)).toThrow('Módulo por zero');
  });
});

describe('exponentiation', () => {
  test.each([
    [2, 3, 8], [2, 0, 1], [0, 0, 1], [0, 3, 0],
    [2, -2, 0.25], [-2, 3, -8], [-2, 2, 4], [9, 0.5, 3],
  ])('%s ** %s = %s', (a, b, expected) => {
    expect(exponentiate(a, b)).toBe(expected);
  });

  test.each([[0, -1], [-1, 0.5], [2, 1024]])(
    'potência inválida: %s ** %s', (a, b) => {
      expect(() => exponentiate(a, b)).toThrow('resultado real e finito');
    }
  );
});

describe('square root', () => {
  test.each([[9, 3], [0, 0], [0.25, 0.5], [2, Math.SQRT2]])(
    'raiz de %s = %s', (a, expected) => {
      expect(squareRoot(a)).toBeCloseTo(expected);
    }
  );

  test('número negativo lança erro', () => {
    expect(() => squareRoot(-1)).toThrow('número negativo');
  });
});

describe('validação das novas operações', () => {
  test.each([NaN, Infinity, -Infinity, '2', undefined, null])(
    'rejeita operando inválido %s', value => {
      expect(() => modulo(value, 2)).toThrow('números finitos');
      expect(() => modulo(2, value)).toThrow('números finitos');
      expect(() => exponentiate(value, 2)).toThrow('números finitos');
      expect(() => exponentiate(2, value)).toThrow('números finitos');
      expect(() => squareRoot(value)).toThrow('números finitos');
    }
  );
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
    [['mod', '10', '3'], '1'],
    [['%', '10', '3'], '1'],
    [['modulo', '-10', '3'], '-1'],
    [['pow', '2', '3'], '8'],
    [['**', '2', '-2'], '0.25'],
    [['^', '2', '3'], '8'],
    [['exponentiate', '2', '3'], '8'],
    [['exponentiation', '9', '0.5'], '3'],
    [['sqrt', '9'], '3'],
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
    expect(run('unknown', '2', '3').status).toBe(1);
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
    [['mod', '1', '0'], /Módulo por zero/],
    [['pow', '-1', '0.5'], /resultado real e finito/],
    [['pow', '0', '-1'], /resultado real e finito/],
    [['pow', '2', '1024'], /resultado real e finito/],
    [['sqrt', '-1'], /número negativo/],
    [['sqrt', 'abc'], /números/],
    [['sqrt', 'Infinity'], /números finitos/],
    [['mod', 'Infinity', '2'], /números finitos/],
    [['pow', '2', 'Infinity'], /números finitos/],
    [['sqrt'], /Uso:/],
    [['sqrt', '9', '2'], /Uso:/],
    [['mod', '2'], /Uso:/],
    [['pow', '2'], /Uso:/],
    [['toString', '2', '3'], /Uso:/],
  ])('%j retorna erro', (args, message) => {
    const r = run(...args);
    expect(r.status).toBe(1);
    expect(r.stdout).toBe('');
    expect(r.stderr).toMatch(message);
  });
});
