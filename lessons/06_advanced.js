window.LESSONS.push(
  {
    id: "func-1",
    topic: "6. Функции, матрицы и словари",
    title: "Длина отрезка",
    level: "Функции",
    theory: `
      <p>Функция объявляется ключевым словом <code>def</code> и возвращает результат с помощью <code>return</code>.</p>
      <p>Квадратный корень можно вычислить как <code>d ** 0.5</code>.</p>
    `,
    description: `
      <p>Напишите функцию <code>distance(x1, y1, x2, y2)</code>, вычисляющую расстояние между точками <code>(x1, y1)</code> и <code>(x2, y2)</code>. Считайте четыре действительных числа и выведите результат работы этой функции.</p>
    `,
    starterCode: "def distance(x1, y1, x2, y2):\n    pass\n\nx1 = float(input())\ny1 = float(input())\nx2 = float(input())\ny2 = float(input())\nprint(round(distance(x1, y1, x2, y2), 5))\n",
    tests: [
      { input: "0\n0\n3\n4\n", expected: "5.0" },
      { input: "1\n1\n1\n1\n", expected: "0.0" },
      { input: "0\n0\n1\n1\n", expected: "1.41421" }
    ]
  },
  {
    id: "func-2",
    topic: "6. Функции, матрицы и словари",
    title: "Быстрое возведение в степень",
    level: "Рекурсия",
    theory: `
      <p>Рекурсивная формула: если степень <code>n</code> чётная, то <code>a^n = (a^2)^(n/2)</code>; если нечётная, то <code>a^n = a * a^(n-1)</code>.</p>
    `,
    description: `
      <p>Дано действительное положительное число <code>a</code> и целое неотрицательное число <code>n</code>. Вычислите <code>a^n</code> с помощью рекурсивной функции <code>power(a, n)</code>.</p>
    `,
    starterCode: "def power(a, n):\n    pass\n\na = float(input())\nn = int(input())\nprint(round(power(a, n), 5))\n",
    tests: [
      { input: "2\n10\n", expected: "1024.0" },
      { input: "3.5\n0\n", expected: "1.0" },
      { input: "1.5\n3\n", expected: "3.375" }
    ]
  },
  {
    id: "mat-1",
    topic: "6. Функции, матрицы и словари",
    title: "Шахматная доска",
    level: "Матрицы",
    theory: `
      <p>Клетка таблицы с координатами <code>(i, j)</code> имеет символ <code>*</code>, если сумма её индексов <code>i + j</code> нечётна (при нумерации с 0), и <code>.</code> — если чётна.</p>
    `,
    description: `
      <p>Даны два числа <code>n</code> и <code>m</code>. Создайте двумерный массив размером <code>n × m</code> и заполните его символами <code>.</code> и <code>*</code> в шахматном порядке. В левом верхнем углу должна стоять точка. Выведите массив на экран, разделяя элементы строки пробелами.</p>
    `,
    starterCode: "n, m = map(int, input().split())\n",
    tests: [
      { input: "3 4\n", expected: ". * . *\n* . * .\n. * . *" },
      { input: "2 2\n", expected: ". *\n* ." }
    ]
  },
  {
    id: "dict-1",
    topic: "6. Функции, матрицы и словари",
    title: "Самое частое слово",
    level: "Словари",
    theory: `
      <p>Словарь <code>counts = {}</code> позволяет быстро подсчитывать количество вхождений слов: <code>counts[w] = counts.get(w, 0) + 1</code>.</p>
    `,
    description: `
      <p>В первой строке дано число <code>n</code>, далее идут <code>n</code> строк текста. Выведите слово, которое в этом тексте встречается чаще всего. Если таких слов несколько, выведите то, которое меньше в лексикографическом (алфавитном) порядке.</p>
    `,
    starterCode: "n = int(input())\n",
    tests: [
      { input: "2\napple orange banana\nbanana orange\n", expected: "banana" },
      { input: "1\nhello world\n", expected: "hello" }
    ]
  }
);
