// Общие данные стоматологии «Улыбка» для трёх уровней. Тексты: [ru, kz, en]. Цены «от» — пример.
export const IMG = (f) => `../../media/ulybka/${f}.webp`;
export const LI = { ru: 0, kz: 1, en: 2 };
export const CATS = ['check', 'treat', 'beauty', 'kids'];
export const SERVICES = [
  { id: 'cons', cat: 'check', p: 3000, min: 30, doc: ['aigerim', 'saltanat', 'nurlan'], n: ['Осмотр и консультация', 'Тексеру және кеңес', 'Check-up and consultation'], d: ['Снимок, план лечения и смета', 'Сурет, емдеу жоспары және смета', 'X-ray, treatment plan and estimate'] },
  { id: 'hyg', cat: 'check', p: 15000, min: 60, doc: ['aigerim'], n: ['Профгигиена', 'Кәсіби гигиена', 'Professional cleaning'], d: ['Ультразвук, Air Flow, полировка', 'Ультрадыбыс, Air Flow, жылтырату', 'Ultrasound, Air Flow, polish'] },
  { id: 'car', cat: 'treat', p: 18000, min: 60, doc: ['aigerim'], n: ['Лечение кариеса', 'Тісжегіні емдеу', 'Cavity filling'], d: ['Анестезия, пломба светового отверждения', 'Анестезия, жарықпен қатаятын пломба', 'Anaesthesia, light-cured filling'] },
  { id: 'canal', cat: 'treat', p: 45000, min: 90, doc: ['aigerim'], n: ['Лечение каналов', 'Түбір өзектерін емдеу', 'Root canal'], d: ['Под микроскопом, за 1–2 визита', 'Микроскоппен, 1–2 келуде', 'Under a microscope, 1–2 visits'] },
  { id: 'impl', cat: 'treat', p: 180000, min: 90, doc: ['nurlan'], n: ['Имплант под ключ', 'Имплант толығымен', 'Implant, all-inclusive'], d: ['Имплант, абатмент и коронка', 'Имплант, абатмент және коронка', 'Implant, abutment and crown'] },
  { id: 'ext', cat: 'treat', p: 12000, min: 40, doc: ['nurlan'], n: ['Удаление зуба', 'Тісті жұлу', 'Tooth extraction'], d: ['Простое и сложное, с анестезией', 'Қарапайым және күрделі, анестезиямен', 'Simple and surgical, anaesthetised'] },
  { id: 'white', cat: 'beauty', p: 45000, min: 90, doc: ['aigerim'], n: ['Отбеливание', 'Ағарту', 'Whitening'], d: ['До 8 тонов за визит', 'Бір келуде 8 тонға дейін', 'Up to 8 shades in one visit'] },
  { id: 'ven', cat: 'beauty', p: 120000, min: 120, doc: ['aigerim'], n: ['Винир', 'Винир', 'Veneer'], d: ['Керамика, цена за зуб', 'Керамика, бір тіске баға', 'Ceramic, price per tooth'] },
  { id: 'align', cat: 'beauty', p: 600000, min: 60, doc: ['saltanat'], n: ['Элайнеры', 'Элайнерлер', 'Aligners'], d: ['Прозрачные капы, весь курс', 'Мөлдір қаппалар, толық курс', 'Clear aligners, full course'] },
  { id: 'kid', cat: 'kids', p: 8000, min: 40, doc: ['aliya'], n: ['Детский приём', 'Балалар қабылдауы', 'Kids visit'], d: ['Знакомство, осмотр, чистка', 'Танысу, тексеру, тазалау', 'Meet, check-up, cleaning'] },
  { id: 'seal', cat: 'kids', p: 6000, min: 30, doc: ['aliya'], n: ['Герметизация фиссур', 'Фиссура герметизациясы', 'Fissure sealing'], d: ['Защита от кариеса, за зуб', 'Тісжегіден қорғау, бір тіске', 'Cavity protection, per tooth'] },
];
export const DOCS = [
  { id: 'aigerim', img: 'consult', n: ['Айгерим', 'Айгерім', 'Aigerim'], s: ['Терапевт, эстетика', 'Терапевт, эстетика', 'General & cosmetic'], h: [9, 18] },
  { id: 'nurlan', img: 'chair', n: ['Нурлан', 'Нұрлан', 'Nurlan'], s: ['Хирург-имплантолог', 'Хирург-имплантолог', 'Implant surgeon'], h: [10, 19] },
  { id: 'saltanat', img: 'aligners', n: ['Салтанат', 'Салтанат', 'Saltanat'], s: ['Ортодонт', 'Ортодонт', 'Orthodontist'], h: [11, 20] },
  { id: 'aliya', img: 'kid', n: ['Алия', 'Әлия', 'Aliya'], s: ['Детский стоматолог', 'Балалар стоматологы', 'Paediatric dentist'], h: [9, 17] },
];
