window.LESSONS.push(
  {
    id: "if-1",
    topic: "2. Условия (if / else)",
    title: "Минимум из двух чисел",
    level: "База",
    theory: `
      <p>Условный оператор <code>if ... else</code> позволяет выбрать одно из двух действий в зависимости от условия.</p>
      <p>Основные знаки сравнения: <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>, <code>==</code> (равно), <code>!=</code> (не равно).</p>
    `,
    description: `
      <p>Даны два целых числа. Выведите значение наименьшего из них.</p>
    `,
    starterCode: "a = int(input())\nb = int(input())\n",
    tests: [
      { input: "3\n7\n", expected: "3" },
      { input: "-5\n-10\n", expected: "-10" },
      { input: "4\n4\n", expected: "4" }
    ]
  },
  {
    id: "if-2",
    topic: "2. Условия (if / else)",
    title: "Високосный год",
    level: "База",
    theory: `
      <p>Логические операторы Python: <code>and</code> (И), <code>or</code> (ИЛИ), <code>not</code> (НЕ).</p>
      <p>Год високосный, если его номер кратен 4, но не кратен 100, или если он кратен 400.</p>
    `,
    description: `
      <p>Дано натуральное число — номер года. Определите, является ли этот год високосным. Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "year = int(input())\n",
    tests: [
      { input: "2024\n", expected: "YES" },
      { input: "1900\n", expected: "NO" },
      { input: "2000\n", expected: "YES" },
      { input: "2023\n", expected: "NO" }
    ]
  },
  {
    id: "if-3",
    topic: "2. Условия (if / else)",
    title: "Ход ладьи",
    level: "Средняя",
    theory: `
      <p>Ладья бьёт все клетки, у которых совпадает номер столбца (<code>x1 == x2</code>) или номер строки (<code>y1 == y2</code>).</p>
    `,
    description: `
      <p>Шахматная ладья ходит по горизонтали или вертикали. Даны две различные клетки шахматной доски (столбец и строка от 1 до 8 для первой клетки, затем для второй). Определите, может ли ладья попасть с первой клетки на вторую одним ходом. Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "x1 = int(input())\ny1 = int(input())\nx2 = int(input())\ny2 = int(input())\n",
    tests: [
      { input: "4\n4\n5\n5\n", expected: "NO" },
      { input: "4\n4\n4\n8\n", expected: "YES" },
      { input: "1\n3\n7\n3\n", expected: "YES" }
    ]
  },
  {
    id: "if-4",
    topic: "2. Условия (if / else)",
    title: "Ход слона",
    level: "Средняя",
    theory: `
      <p>Функция <code>abs(x)</code> возвращает модуль числа. При ходе по диагонали смещение по горизонтали по модулю равно смещению по вертикали: <code>abs(x1 - x2) == abs(y1 - y2)</code>.</p>
    `,
    description: `
      <p>Шахматный слон ходит по диагонали. Даны две различные клетки шахматной доски (от 1 до 8). Определите, может ли слон попасть с первой клетки на вторую одним ходом. Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "x1 = int(input())\ny1 = int(input())\nx2 = int(input())\ny2 = int(input())\n",
    tests: [
      { input: "4\n4\n5\n5\n", expected: "YES" },
      { input: "4\n4\n5\n4\n", expected: "NO" },
      { input: "1\n8\n8\n1\n", expected: "YES" }
    ]
  },
  {
    id: "if-5",
    topic: "2. Условия (if / else)",
    title: "Ход коня",
    level: "Повышенная",
    theory: `
      <p>Для шахматного коня разница по одной координате равна 2, а по другой — 1.</p>
    `,
    description: `
      <p>Шахматный конь ходит буквой «Г» — на две клетки по вертикали и на одну по горизонтали, или наоборот. Даны две различные клетки шахматной доски (от 1 до 8). Может ли конь попасть с первой клетки на вторую одним ходом? Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "x1 = int(input())\ny1 = int(input())\nx2 = int(input())\ny2 = int(input())\n",
    tests: [
      { input: "1\n1\n2\n3\n", expected: "YES" },
      { input: "4\n4\n6\n5\n", expected: "YES" },
      { input: "1\n1\n2\n2\n", expected: "NO" },
      { input: "8\n8\n7\n6\n", expected: "YES" }
    ]
  },
  {
    id: "if-6",
    topic: "2. Условия (if / else)",
    title: "Шоколадка",
    level: "Повышенная",
    theory: `
      <p>От прямоугольника размером <code>n × m</code> за один прямолинейный разлом можно отломить полоску шириной в одну или несколько клеток по всей длине <code>n</code> или по всей ширине <code>m</code>.</p>
    `,
    description: `
      <p>Шоколадка имеет вид прямоугольника, разделённого на <code>n × m</code> долек. Шоколадку можно один раз разломить по прямой на две части. Определите, можно ли таким образом отломить от шоколадки ровно <code>k</code> долек. Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "n = int(input())\nm = int(input())\nk = int(input())\n",
    tests: [
      { input: "4\n2\n6\n", expected: "YES" },
      { input: "2\n10\n7\n", expected: "NO" },
      { input: "5\n7\n35\n", expected: "NO" },
      { input: "3\n4\n8\n", expected: "YES" }
    ]
  }
);
