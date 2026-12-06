// Общее меню кофейни «Утро» для всех трёх уровней. Названия: [ru, kz, en]. Цены — пример.
export const IMG = (f) => `../../media/utro/${f}.webp`;
export const MENU = [
  { id: 'esp', cat: 'hot', img: 'espresso', p: 900, v: '40 мл', n: ['Эспрессо', 'Эспрессо', 'Espresso'], d: ['Плотный, с шоколадной горчинкой', 'Қою, шоколадты ащы дәмі бар', 'Dense, with a chocolate bite'] },
  { id: 'cap', cat: 'hot', img: 'cappuccino', p: 1400, v: '250 мл', n: ['Капучино', 'Капучино', 'Cappuccino'], d: ['Классика с бархатной пенкой', 'Барқыт көбікті классика', 'Classic with velvet foam'] },
  { id: 'lat', cat: 'hot', img: 'latte', p: 1500, v: '350 мл', n: ['Латте', 'Латте', 'Latte'], d: ['Мягкий, много молока', 'Жұмсақ, сүті көп', 'Mellow, plenty of milk'] },
  { id: 'flat', cat: 'hot', img: 'pour', p: 1600, v: '200 мл', n: ['Флэт уайт', 'Флэт уайт', 'Flat white'], d: ['Двойной эспрессо и тонкое молоко', 'Қос эспрессо және жұқа сүт', 'Double shot, silky milk'] },
  { id: 'raf', cat: 'hot', img: 'raf', p: 1700, v: '300 мл', n: ['Раф ванильный', 'Ванильді раф', 'Vanilla raf'], d: ['Сливки, ваниль, нежность', 'Кілегей, ваниль, нәзіктік', 'Cream, vanilla, softness'] },
  { id: 'ice', cat: 'cold', img: 'iced', p: 1700, v: '400 мл', n: ['Айс-латте', 'Айс-латте', 'Iced latte'], d: ['Лёд, молоко, двойной эспрессо', 'Мұз, сүт, қос эспрессо', 'Ice, milk, double shot'] },
  { id: 'lay', cat: 'cold', img: 'layered', p: 1900, v: '400 мл', n: ['Карамельный айс', 'Карамельді айс', 'Caramel iced'], d: ['Слоями: карамель, молоко, кофе', 'Қабатпен: карамель, сүт, кофе', 'Layers: caramel, milk, coffee'] },
  { id: 'mat', cat: 'cold', img: 'matcha', p: 1900, v: '350 мл', n: ['Матча-латте', 'Матча-латте', 'Matcha latte'], d: ['Японская матча на молоке', 'Сүттегі жапон матчасы', 'Japanese matcha with milk'] },
  { id: 'cro', cat: 'food', img: 'croissant', p: 900, v: '80 г', n: ['Круассан', 'Круассан', 'Croissant'], d: ['Сливочное масло, хрустит', 'Сары май, қытырлақ', 'All butter, crisp'] },
  { id: 'chz', cat: 'food', img: 'cheesecake', p: 1600, v: '120 г', n: ['Чизкейк с клубникой', 'Құлпынайлы чизкейк', 'Strawberry cheesecake'], d: ['Нью-Йорк, свежая ягода', 'Нью-Йорк, жаңа жидек', 'New York, fresh berries'] },
  { id: 'lem', cat: 'food', img: 'lemoncake', p: 1500, v: '120 г', n: ['Лимонный тарт', 'Лимон тарты', 'Lemon tart'], d: ['Кисло-сладкий, с кремом', 'Қышқыл-тәтті, креммен', 'Sweet-tart, with cream'] },
];
export const CATS = ['hot', 'cold', 'food'];
export const LI = { ru: 0, kz: 1, en: 2 };
