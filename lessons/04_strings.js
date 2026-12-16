window.LESSONS.push(
  {
    id: "str-1",
    topic: "4. Строки",
    title: "Делаем срезы",
    level: "База",
    theory: `
      <p>Срезы строк в Python: <code>s[a:b:step]</code>. Например, <code>s[::-1]</code> разворачивает строку задом наперёд, а <code>s[::2]</code> берёт символы с чётными индексами.</p>
    `,
    description: `
      <p>Дана строка (длина не менее 5 символов). Выведите в отдельных строках:</p>
      <ol>
        <li>Третий символ этой строки.</li>
        <li>Предпоследний символ этой строки.</li>
        <li>Первые пять символов этой строки.</li>
        <li>Всю строку в обратном порядке.</li>
      </ol>
    `,
    starterCode: "s = input()\n",
    tests: [
      { input: "Abrakadabra\n", expected: "r\nr\nAbrak\narbadakarbA" },
      { input: "Hello\n", expected: "l\nl\nHello\nolleH" }
    ]
  },
  {
    id: "str-2",
    topic: "4. Строки",
    title: "Второе вхождение",
    level: "Средняя",
    theory: `
      <p>Метод <code>s.find('f')</code> возвращает индекс первого вхождения символа или <code>-1</code>, если символа нет. Второй аргумент задаёт позицию начала поиска: <code>s.find('f', start)</code>.</p>
    `,
    description: `
      <p>Дана строка. Найдите в этой строке второе вхождение буквы <code>f</code> и выведите индекс этого вхождения. Если буква <code>f</code> встречается в данной строке только один раз, выведите <code>-1</code>, а если не встречается ни разу, выведите <code>-2</code>.</p>
    `,
    starterCode: "s = input()\n",
    tests: [
      { input: "comfort\n", expected: "-1" },
      { input: "coffee\n", expected: "3" },
      { input: "qwerty\n", expected: "-2" },
      { input: "ff\n", expected: "1" }
    ]
  }
);
