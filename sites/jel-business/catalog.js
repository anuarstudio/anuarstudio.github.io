// Каталог JEL для уровней «Старт» и «Бизнес» (копия данных премиум-версии sites/jel-wear/).
export const C = {
  cream: ['#efe6d6', 'Крем', 'Кілегей', 'Cream'],
  white: ['#f6f4ef', 'Белый', 'Ақ', 'White'],
  black: ['#1c1c1f', 'Чёрный', 'Қара', 'Black'],
  orange: ['#ff5b23', 'Оранжевый', 'Сарғылт', 'Orange'],
  cobalt: ['#2443ff', 'Кобальт', 'Кобальт', 'Cobalt'],
  olive: ['#6b7240', 'Олива', 'Зәйтүн', 'Olive'],
  pink: ['#ff8fc8', 'Розовый', 'Қызғылт', 'Pink'],
  grey: ['#9a9aa0', 'Серый', 'Сұр', 'Grey'],
  khaki: ['#b79d6e', 'Хаки', 'Хаки', 'Khaki'],
  red: ['#d8291c', 'Красный', 'Қызыл', 'Red'],
};
export const KIND = {
  hoodie: ['Худи', 'Худи', 'Hoodie'],
  tee: ['Футболка', 'Футболка', 'T-shirt'],
  longsleeve: ['Лонгслив', 'Лонгслив', 'Longsleeve'],
  track: ['Олимпийка', 'Олимпийка', 'Track jacket'],
  bomber: ['Бомбер', 'Бомбер', 'Bomber'],
  cargo: ['Карго', 'Карго', 'Cargo pants'],
  sweats: ['Джоггеры', 'Джоггер', 'Joggers'],
  shorts: ['Шорты', 'Шорты', 'Shorts'],
};
export const P = [
  { id: 'ayaz', type: 'hoodie', name: 'Ayaz', p: 29990, cols: [['cream', '#ff5b23'], ['black', '#ff5b23'], ['orange', '#1c1c1f'], ['pink', '#1c1c1f']] },
  { id: 'dauyl', type: 'track', name: 'Dauyl', p: 34990, cols: [['cobalt', '#ffd23f'], ['black', '#ff5b23'], ['red', '#f6f4ef']] },
  { id: 'tau', type: 'cargo', name: 'Tau', p: 27990, cols: [['black', '#ff5b23'], ['khaki', '#1c1c1f'], ['grey', '#2443ff']] },
  { id: 'dala', type: 'tee', name: 'Dala', p: 12990, cols: [['white', '#2443ff'], ['black', '#ffd23f'], ['olive', '#efe6d6']] },
  { id: 'qys', type: 'bomber', name: 'Qys', p: 44990, cols: [['olive', '#ff5b23'], ['black', '#ff8fc8'], ['pink', '#1c1c1f']] },
  { id: 'jel', type: 'sweats', name: 'Jel', p: 22990, cols: [['grey', '#ff5b23'], ['black', '#f6f4ef'], ['cobalt', '#ffd23f']] },
  { id: 'kok', type: 'longsleeve', name: 'Kök', p: 15990, cols: [['grey', '#ff5b23'], ['cream', '#2443ff'], ['black', '#ff8fc8']] },
  { id: 'jaz', type: 'shorts', name: 'Jaz', p: 14990, cols: [['black', '#ff5b23'], ['cobalt', '#f6f4ef'], ['khaki', '#1c1c1f']] },
];
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
