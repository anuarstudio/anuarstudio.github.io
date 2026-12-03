// ===== ТВОИ КОНТАКТЫ — заполни перед публикацией =====
// whatsapp: номер только цифрами, с 7 в начале, без + и пробелов (пример: 77071234567)
export const CONTACT = {
  name: 'Ануар',
  whatsapp: '77780095029',
  telegram: '', // TODO: ник без @, например anuar_web
  instagram: '', // TODO: ник без @
};

export const wa = (phone, text = '') =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// ===== Цены уровней сайтов (число в тенге, на сайте выводится «от …»). 0 — «цена после прототипа». =====
export const PRICES = { start: 60000, business: 150000, premium: 300000 }; // тенге, «от»
