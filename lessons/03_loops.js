window.LESSONS.push(
  {
    id: "loop-1",
    topic: "3. Циклы (for и while)",
    title: "Сумма факториалов",
    level: "Средняя",
    theory: `
      <p>Цикл <code>for i in range(1, n + 1):</code> перебирает числа от <code>1</code> до <code>n</code> включительно.</p>
      <p>На каждом шаге умножайте переменную текущего факториала на <code>i</code> и прибавляйте к итоговой сумме.</p>
    `,
    description: `
      <p>По данному натуральному <code>n</code> вычислите сумму <code>1! + 2! + 3! + ... + n!</code>.</p>
    `,
    starterCode: "n = int(input())\n",
    tests: [
      { input: "1\n", expected: "1" },
      { input: "3\n", expected: "9" },
      { input: "5\n", expected: "153" }
    ]
  },
  {
    id: "loop-2",
    topic: "3. Циклы (for и while)",
    title: "Второй максимум",
    level: "Цикл while",
    theory: `
      <p>Цикл <code>while x != 0:</code> удобен для чтения последовательности неизвестной длины до стоп-сигнала.</p>
    `,
    description: `
      <p>Последовательность состоит из различных натуральных чисел и завершается числом <code>0</code>. Определите значение второго по величине элемента в этой последовательности (гарантируется, что в последовательности минимум два числа до нуля).</p>
    `,
    starterCode: "x = int(input())\n",
    tests: [
      { input: "1\n7\n9\n0\n", expected: "7" },
      { input: "10\n5\n8\n3\n0\n", expected: "8" },
      { input: "4\n2\n0\n", expected: "2" }
    ]
  },
  {
    id: "loop-3",
    topic: "3. Циклы (for и while)",
    title: "Числа Фибоначчи",
    level: "Повышенная",
    theory: `
      <p><code>F(0) = 0</code>, <code>F(1) = 1</code>, <code>F(n) = F(n-1) + F(n-2)</code>.</p>
    `,
    description: `
      <p>По данному целому неотрицательному <code>n</code> определите <code>n</code>-е число Фибоначчи.</p>
    `,
    starterCode: "n = int(input())\n",
    tests: [
      { input: "0\n", expected: "0" },
      { input: "1\n", expected: "1" },
      { input: "6\n", expected: "8" },
      { input: "10\n", expected: "55" }
    ]
  }
);
