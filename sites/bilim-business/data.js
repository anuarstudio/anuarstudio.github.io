// Общие данные учебного центра BILIM для трёх уровней. Тексты: [ru, kz, en]. Цены в месяц — пример.
export const IMG = (f) => `../../media/bilim/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const COURSES = [
  { id: 'eng', img: 'english', c: '#3a5bff', p: 28000, age: '8–12', les: 8, t: 'aizhan', n: ['Английский для детей', 'Балаларға ағылшын', 'English for kids'], d: ['Игры, песни, разговор с первого урока', 'Ойын, ән, алғашқы сабақтан сөйлеу', 'Games, songs, speaking from day one'] },
  { id: 'ielts', img: 'study', c: '#7a5cff', p: 35000, age: '14+', les: 8, t: 'kamila', n: ['IELTS и английский для подростков', 'IELTS және жасөспірімдерге ағылшын', 'IELTS & teen English'], d: ['Пробные тесты каждый месяц', 'Ай сайын сынақ тест', 'A mock test every month'] },
  { id: 'math', img: 'teacher', c: '#ff6b57', p: 25000, age: '10–15', les: 8, t: 'marat', n: ['Математика 5–9 класс', 'Математика 5–9 сынып', 'Maths, grades 5–9'], d: ['Закрываем пробелы и идём вперёд', 'Олқылықты жауып, алға жүреміз', 'Fill the gaps, then move ahead'] },
  { id: 'ent', img: 'chalk', c: '#ff9f1c', p: 40000, age: '16–17', les: 12, t: 'marat', n: ['Подготовка к ЕНТ', 'ҰБТ-ға дайындық', 'UNT exam prep'], d: ['Профильные предметы и пробные ЕНТ', 'Бейіндік пәндер және сынақ ҰБТ', 'Profile subjects and mock exams'] },
  { id: 'code', img: 'code', c: '#18b67a', p: 38000, age: '12–16', les: 8, t: 'dauren', n: ['Программирование на Python', 'Python бағдарламалау', 'Python programming'], d: ['Свои игры и боты к концу курса', 'Курс соңында өз ойындары мен боттары', 'Own games and bots by the end'] },
  { id: 'scratch', img: 'kidscode', c: '#ffcf33', p: 26000, age: '7–10', les: 8, t: 'dauren', n: ['Scratch для малышей', 'Кішкентайларға Scratch', 'Scratch for little ones'], d: ['Мультики и игры из блоков', 'Блоктардан мультфильм мен ойын', 'Cartoons and games from blocks'] },
];
export const TEACHERS = [
  { id: 'aizhan', img: 'english', n: ['Айжан', 'Айжан', 'Aizhan'], s: ['Английский, 7 лет опыта', 'Ағылшын, 7 жыл тәжірибе', 'English, 7 years'] },
  { id: 'kamila', img: 'online', n: ['Камила', 'Камила', 'Kamila'], s: ['IELTS, преподаёт онлайн и офлайн', 'IELTS, онлайн және офлайн', 'IELTS, online and offline'] },
  { id: 'marat', img: 'teacher', n: ['Марат', 'Марат', 'Marat'], s: ['Математика и ЕНТ', 'Математика және ҰБТ', 'Maths and UNT'] },
  { id: 'dauren', img: 'code', n: ['Даурен', 'Дәурен', 'Dauren'], s: ['Python и Scratch', 'Python және Scratch', 'Python and Scratch'] },
];
// группы: [курс, дни (1=пн), час, мест всего]
export const GROUPS = [
  ['eng', [1, 3], 15, 8], ['eng', [2, 4], 17, 8], ['ielts', [2, 4], 19, 6], ['ielts', [6], 11, 6],
  ['math', [1, 3], 16, 8], ['math', [2, 5], 15, 8], ['ent', [1, 3, 5], 18, 10], ['ent', [6], 10, 10],
  ['code', [2, 4], 16, 6], ['code', [6], 13, 6], ['scratch', [3, 5], 14, 6], ['scratch', [6], 10, 6],
];
