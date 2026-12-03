// Общие данные детейлинга «Блеск» для трёх уровней. Тексты: [ru, kz, en]. Цены «от» — пример, за седан.
export const IMG = (f) => `../../media/blesk/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const CLS = [
  { id: 'sedan', k: 1, n: ['Седан', 'Седан', 'Sedan'] },
  { id: 'cross', k: 1.2, n: ['Кроссовер', 'Кроссовер', 'Crossover'] },
  { id: 'suv', k: 1.4, n: ['Внедорожник', 'Жол талғамайтын', 'SUV'] },
];
export const SVC = [
  { id: 'wash', p: 6000, h: 1, img: 'wash', n: ['Комплексная мойка', 'Кешенді жуу', 'Full wash'], d: ['Кузов, диски, салон пылесосом', 'Кузов, дөңгелек, салонды шаңсорғыш', 'Body, wheels, interior vacuum'] },
  { id: 'dwash', p: 15000, h: 2, img: 'foam', n: ['Детейлинг-мойка', 'Детейлинг-жуу', 'Detail wash'], d: ['Двухфазная, кисти, сушка', 'Екі фазалы, щеткамен, кептіру', 'Two-phase, brushes, dry'] },
  { id: 'dry', p: 40000, h: 6, img: 'interior', n: ['Химчистка салона', 'Салонды химтазалау', 'Interior deep clean'], d: ['Сиденья, потолок, ковры', 'Орындық, төбе, кілемдер', 'Seats, headliner, carpets'] },
  { id: 'polish', p: 60000, h: 8, img: 'polish', n: ['Полировка кузова', 'Кузовты жылтырату', 'Paint polish'], d: ['Убираем паутинку и мелкие царапины', 'Өрмек пен ұсақ сызаттарды кетіреміз', 'Removes swirls and light scratches'] },
  { id: 'cer', p: 120000, h: 10, img: 'polish2', n: ['Керамика', 'Керамика', 'Ceramic coating'], d: ['Глубокий глянец и защита до 2 лет', 'Терең жылтыр және 2 жылға дейін қорғау', 'Deep gloss, up to 2 years protection'] },
  { id: 'tint', p: 35000, h: 3, img: 'tint', n: ['Тонировка', 'Тонировка', 'Window tint'], d: ['Задняя полусфера, плёнка с гарантией', 'Артқы жарты сфера, кепілдікті пленка', 'Rear windows, warranted film'] },
  { id: 'lamp', p: 12000, h: 1, img: 'headlight', n: ['Полировка фар', 'Фараларды жылтырату', 'Headlight restore'], d: ['Прозрачность и защитный лак', 'Мөлдірлік және қорғаныс лагы', 'Clarity plus protective clear coat'] },
];
