// Общие данные салона красоты ARAI для трёх уровней. Тексты: [ru, kz, en]. Цены «от» — пример.
export const IMG = (f) => `../../media/arai/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const CATS = [
  { id: 'hair', img: 'blow', n: ['Волосы', 'Шаш', 'Hair'] },
  { id: 'color', img: 'color', n: ['Окрашивание', 'Бояу', 'Colour'] },
  { id: 'nails', img: 'nails', n: ['Ногти', 'Тырнақ', 'Nails'] },
  { id: 'brows', img: 'brows', n: ['Брови и ресницы', 'Қас пен кірпік', 'Brows & lashes'] },
  { id: 'face', img: 'mask', n: ['Лицо', 'Бет', 'Face'] },
  { id: 'makeup', img: 'makeup', n: ['Макияж', 'Макияж', 'Make-up'] },
];
export const SVC = [
  { id: 'cut', cat: 'hair', p: 8000, min: 60, n: ['Женская стрижка', 'Әйелдер шаш қиюы', 'Women’s haircut'] },
  { id: 'style', cat: 'hair', p: 6000, min: 45, n: ['Укладка', 'Сәндеу', 'Blow-dry & style'] },
  { id: 'care', cat: 'hair', p: 12000, min: 60, n: ['Уход для волос', 'Шаш күтімі', 'Hair treatment'] },
  { id: 'tone', cat: 'color', p: 25000, min: 120, n: ['Окрашивание в один тон', 'Бір тонға бояу', 'Single-tone colour'] },
  { id: 'airt', cat: 'color', p: 45000, min: 240, n: ['AirTouch / балаяж', 'AirTouch / балаяж', 'AirTouch / balayage'] },
  { id: 'mani', cat: 'nails', p: 7000, min: 90, n: ['Маникюр с покрытием', 'Жабынмен маникюр', 'Gel manicure'] },
  { id: 'pedi', cat: 'nails', p: 9000, min: 90, n: ['Педикюр с покрытием', 'Жабынмен педикюр', 'Gel pedicure'] },
  { id: 'brow', cat: 'brows', p: 5000, min: 40, n: ['Архитектура бровей', 'Қас архитектурасы', 'Brow shaping'] },
  { id: 'lash', cat: 'brows', p: 10000, min: 60, n: ['Ламинирование ресниц', 'Кірпік ламинациясы', 'Lash lift'] },
  { id: 'clean', cat: 'face', p: 12000, min: 75, n: ['Чистка лица', 'Бетті тазалау', 'Facial cleanse'] },
  { id: 'mass', cat: 'face', p: 9000, min: 45, n: ['Массаж лица', 'Бет массажы', 'Face massage'] },
  { id: 'eve', cat: 'makeup', p: 12000, min: 60, n: ['Вечерний макияж', 'Кешкі макияж', 'Evening make-up'] },
  { id: 'bride', cat: 'makeup', p: 30000, min: 120, n: ['Свадебный образ', 'Үйлену образы', 'Bridal look'] },
];
export const MASTERS = [
  { id: 'dina', cats: ['hair', 'color'], h: [10, 20], img: 'hair', n: ['Дина', 'Дина', 'Dina'], s: ['Стрижки и окрашивание', 'Шаш қию және бояу', 'Cuts & colour'] },
  { id: 'saule', cats: ['nails'], h: [9, 19], img: 'nails2', n: ['Сауле', 'Сәуле', 'Saule'], s: ['Маникюр и педикюр', 'Маникюр және педикюр', 'Manicure & pedicure'] },
  { id: 'milana', cats: ['brows', 'makeup'], h: [11, 21], img: 'brows', n: ['Милана', 'Милана', 'Milana'], s: ['Брови, ресницы, макияж', 'Қас, кірпік, макияж', 'Brows, lashes, make-up'] },
  { id: 'zhanna', cats: ['face', 'makeup'], h: [10, 19], img: 'massage', n: ['Жанна', 'Жанна', 'Zhanna'], s: ['Косметолог', 'Косметолог', 'Facialist'] },
];
