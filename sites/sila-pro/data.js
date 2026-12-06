// Общие данные фитнес-клуба «Сила» для трёх уровней. Тексты: [ru, kz, en]. Цены — пример.
export const IMG = (f) => `../../media/sila/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const DIRS = [
  { id: 'str', img: 'strength', c: '#ff3b3b', n: ['Силовая', 'Күш жаттығуы', 'Strength'], d: ['Штанга, гантели, техника с тренером', 'Штанга, гантель, жаттықтырушымен техника', 'Barbell, dumbbells, coached technique'] },
  { id: 'fun', img: 'func', c: '#ff8a1f', n: ['Функционал', 'Функционалды', 'Functional'], d: ['Прыжки, тяги, круговые — на весь организм', 'Секіру, тарту, айналым — бүкіл денеге', 'Jumps, pulls, circuits — full body'] },
  { id: 'box', img: 'box', c: '#c6ff3d', n: ['Бокс', 'Бокс', 'Boxing'], d: ['Удары по лапам и мешку, кардио', 'Лапа мен қапқа соққы, кардио', 'Pads and bag work, cardio'] },
  { id: 'car', img: 'cardio', c: '#3dd6ff', n: ['Кардио', 'Кардио', 'Cardio'], d: ['Дорожки и сайкл, пульс в зоне', 'Жол мен сайкл, пульс аймақта', 'Treadmill and cycle, heart-rate zones'] },
  { id: 'yog', img: 'yoga', c: '#b78bff', n: ['Растяжка', 'Созылу', 'Stretch'], d: ['Йога и мобильность после силовых', 'Күштен кейін йога және қозғалғыштық', 'Yoga and mobility after lifting'] },
];
export const COACHES = [
  { id: 'ayan', img: 'coach', dirs: ['str', 'fun'], n: ['Аян', 'Аян', 'Ayan'], s: ['Силовая и функционал', 'Күш және функционал', 'Strength & functional'] },
  { id: 'madina', img: 'kettle', dirs: ['fun', 'yog'], n: ['Мадина', 'Мадина', 'Madina'], s: ['Функционал и растяжка', 'Функционал және созылу', 'Functional & stretch'] },
  { id: 'erzhan', img: 'pads', dirs: ['box'], n: ['Ержан', 'Ержан', 'Yerzhan'], s: ['Бокс', 'Бокс', 'Boxing'] },
  { id: 'dana', img: 'cardio', dirs: ['car', 'yog'], n: ['Дана', 'Дана', 'Dana'], s: ['Кардио и йога', 'Кардио және йога', 'Cardio & yoga'] },
];
export const PASSES = [
  { id: 'one', p: 3000, n: ['Разовое', 'Бір реттік', 'Drop-in'], d: ['Любое групповое занятие', 'Кез келген топтық сабақ', 'Any group class'] },
  { id: 'p8', p: 18000, n: ['8 занятий', '8 сабақ', '8 classes'], d: ['На месяц, любые направления', 'Бір айға, кез келген бағыт', 'One month, any classes'] },
  { id: 'unl', p: 25000, n: ['Безлимит', 'Шексіз', 'Unlimited'], d: ['Месяц: зал и все группы', 'Ай: зал және барлық топ', 'Month: gym and all classes'], hit: true },
  { id: 'pt', p: 6000, n: ['Персональная', 'Жеке', 'Personal'], d: ['1 час с тренером один на один', 'Жаттықтырушымен 1 сағат', '1 hour one-on-one'] },
];
// расписание недели: [день 1..7 (пн..вс), час, направление, тренер]
const SLOTS = [[7, 'fun', 'ayan'], [9, 'yog', 'dana'], [12, 'str', 'ayan'], [18, 'box', 'erzhan'], [19, 'fun', 'madina'], [20, 'car', 'dana']];
const ALT = [[8, 'car', 'dana'], [10, 'fun', 'madina'], [13, 'box', 'erzhan'], [18, 'str', 'ayan'], [19, 'yog', 'madina'], [20, 'box', 'erzhan']];
export const WEEK = Array.from({ length: 7 }, (_, i) => {
  const base = i % 2 ? ALT : SLOTS;
  return (i >= 5 ? base.slice(1, 4).map(([h, d, c]) => [h + 1, d, c]) : base).map(([h, d, c]) => ({ day: i + 1, h, dir: d, coach: c, cap: d === 'box' ? 12 : 16 }));
});
