// Общие данные цветочной студии GÜL для трёх уровней. Тексты: [ru, kz, en]. Цены — пример.
export const IMG = (f) => `../../media/gul/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const OCC = ['bday', 'love', 'mom', 'thanks', 'just'];
export const BOUQ = [
  { id: 'coral', img: 'coral', p: 32000, occ: ['love', 'bday'], col: 'pink', n: ['Коралловые пионы', 'Маржан пиондар', 'Coral peonies'], d: ['15 пионов в чёрной упаковке', 'Қара орамдағы 15 пион', '15 peonies in black wrap'] },
  { id: 'peony', img: 'peony', p: 28000, occ: ['mom', 'love'], col: 'pink', n: ['Розовые пионы', 'Қызғылт пиондар', 'Pink peonies'], d: ['11 пионов и зелень', '11 пион және жасыл жапырақ', '11 peonies with greens'] },
  { id: 'roses', img: 'roses', p: 25000, occ: ['love', 'bday'], col: 'pink', n: ['Нежные розы', 'Нәзік раушандар', 'Tender roses'], d: ['Кустовые розы и гипсофила', 'Бұталы раушан мен гипсофила', 'Spray roses and gypsophila'] },
  { id: 'mixed', img: 'mixed', p: 22000, occ: ['bday', 'thanks'], col: 'mix', n: ['Яркий микс', 'Ашық микс', 'Bright mix'], d: ['Сезонные цветы, крафт', 'Маусымдық гүлдер, крафт', 'Seasonal flowers, kraft wrap'] },
  { id: 'tulips', img: 'tulips', p: 15000, occ: ['mom', 'just'], col: 'red', n: ['Огненные тюльпаны', 'Отты қызғалдақтар', 'Fire tulips'], d: ['25 тюльпанов', '25 қызғалдақ', '25 tulips'] },
  { id: 'tulipmix', img: 'tulipmix', p: 18000, occ: ['thanks', 'just'], col: 'mix', n: ['Тюльпаны-пионы', 'Пион тәрізді қызғалдақ', 'Peony tulips'], d: ['Махровые, 21 шт', 'Қос күлтелі, 21 дана', 'Double tulips, 21 stems'] },
  { id: 'whitetul', img: 'whitetul', p: 16000, occ: ['mom', 'thanks'], col: 'white', n: ['Белые тюльпаны', 'Ақ қызғалдақтар', 'White tulips'], d: ['25 тюльпанов на крафте', 'Крафттағы 25 қызғалдақ', '25 tulips on kraft'] },
  { id: 'whiteroses', img: 'whiteroses', p: 24000, occ: ['love', 'thanks'], col: 'white', n: ['Белые розы', 'Ақ раушандар', 'White roses'], d: ['Кремовые розы, сухоцвет', 'Кремді раушан, кепкен гүл', 'Cream roses, dried accents'] },
  { id: 'daisy', img: 'daisy', p: 12000, occ: ['just', 'thanks'], col: 'white', n: ['Ромашки', 'Түймедақ', 'Daisies'], d: ['Хризантема-ромашка, 15 веток', 'Хризантема-түймедақ, 15 бұтақ', 'Daisy mums, 15 stems'] },
  { id: 'wild', img: 'wild', p: 14000, occ: ['just', 'bday'], col: 'mix', n: ['Полевой', 'Дала гүлдері', 'Wildflower'], d: ['Злаки, полевые цветы', 'Дәнді шөптер, дала гүлдері', 'Grasses and wildflowers'] },
  { id: 'box', img: 'boxes', p: 19000, occ: ['bday', 'mom'], col: 'pink', n: ['Цветы в сумочке', 'Сөмкедегі гүлдер', 'Flower bag'], d: ['Композиция в коробке-сумке', 'Қорап-сөмкедегі композиция', 'Arrangement in a gift bag'] },
];
export const ADDONS = [
  { id: 'card', p: 1000, n: ['Открытка', 'Ашықхат', 'Card'] },
  { id: 'choco', p: 6000, n: ['Конфеты', 'Кәмпит', 'Chocolates'] },
  { id: 'balloon', p: 4000, n: ['Шары', 'Шарлар', 'Balloons'] },
  { id: 'bear', p: 8000, n: ['Мишка', 'Аюжан', 'Teddy bear'] },
];
export const DELIVERY = 2000;
export const FREE_FROM = 30000;
