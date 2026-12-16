window.LESSONS.push(
  {
    id: "list-1",
    topic: "5. Списки (массивы)",
    title: "Больше предыдущего",
    level: "База",
    theory: `
      <p>Считать список целых чисел из одной строки можно так: <code>a = list(map(int, input().split()))</code>.</p>
    `,
    description: `
      <p>Дан список чисел. Выведите все элементы списка, которые строго больше предыдущего элемента, через пробел в одну строку.</p>
    `,
    starterCode: "a = list(map(int, input().split()))\n",
    tests: [
      { input: "1 5 2 4 3\n", expected: "5 4" },
      { input: "1 2 3 4 5\n", expected: "2 3 4 5" },
      { input: "5 4 3 2 1\n", expected: "" }
    ]
  },
  {
    id: "list-2",
    topic: "5. Списки (массивы)",
    title: "Уникальные элементы",
    level: "Средняя",
    theory: `
      <p>Метод <code>a.count(x)</code> возвращает, сколько раз элемент <code>x</code> встречается в списке <code>a</code>.</p>
    `,
    description: `
      <p>Дан список. Выведите те его элементы, которые встречаются в списке только один раз. Элементы нужно выводить в том порядке, в котором они встречаются в списке.</p>
    `,
    starterCode: "a = list(map(int, input().split()))\n",
    tests: [
      { input: "1 2 2 3 3 3\n", expected: "1" },
      { input: "4 3 5 2 5 1 3 5\n", expected: "4 2 1" },
      { input: "7 7 7\n", expected: "" }
    ]
  },
  {
    id: "list-3",
    topic: "5. Списки (массивы)",
    title: "Ферзи на доске 8×8",
    level: "Шахматы+",
    theory: `
      <p>Переберите все пары ферзей <code>(i, j)</code>, где <code>i &lt; j</code>, и проверьте, совпадают ли их координаты X, Y или диагонали: <code>abs(x[i] - x[j]) == abs(y[i] - y[j])</code>.</p>
    `,
    description: `
      <p>Дана расстановка 8 ферзей на доске 8×8 (8 строк по два числа от 1 до 8). Определите, есть ли среди них хотя бы одна пара бьющих друг друга. Выведите <code>YES</code> или <code>NO</code>.</p>
    `,
    starterCode: "x = []\ny = []\nfor _ in range(8):\n    xi, yi = map(int, input().split())\n    x.append(xi)\n    y.append(yi)\n",
    tests: [
      { input: "1 7\n2 4\n3 2\n4 8\n5 6\n6 1\n7 3\n8 5\n", expected: "NO" },
      { input: "1 8\n2 7\n3 6\n4 5\n5 4\n6 3\n7 2\n8 1\n", expected: "YES" },
      { input: "1 1\n2 3\n3 5\n4 7\n5 2\n6 4\n7 6\n8 8\n", expected: "YES" }
    ]
  }
);
