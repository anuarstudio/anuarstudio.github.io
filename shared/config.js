// ===== ТВОИ КОНТАКТЫ — заполни перед публикацией =====
// whatsapp: номер только цифрами, с 7 в начале, без + и пробелов (пример: 77071234567)
export const CONTACT = {
  name: 'Ануар',
  whatsapp: '77780095029',
  telegram: 'zhanceo',
  phone: '+77780095029', // для tel:, показывается как +7 778 009 50 29
  email: 'akhmetovanuar25@gmail.com',
  instagram: '', // TODO: ник без @
};

export const wa = (phone, text = '') =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// ===== Цены уровней сайтов (число в тенге, на сайте выводится «от …»). 0 — «цена после прототипа». =====
export const PRICES = { start: 50000, business: 80000, premium: 100000 }; // тенге, «от»

// ===== Цены других услуг (тенге). Массив — диапазон «от–до», число — «от …». =====
export const SERVICE_PRICES = { reel: [1000, 1500], video: 3000, anim: 5000, brand: 15000, bot: 30000 };

// ===== Цены на главной (07.12.2026). Число — «от …», массив — «от–до». per: подпись после цены. =====
export const HOME_PRICES = {
  landing: 50000,
  multi: 90000,
  shop: 150000,
  service: 250000,
  aibot: 60000,
  support: 15000, // в месяц
  reel: [1000, 1500], // за ролик
};
