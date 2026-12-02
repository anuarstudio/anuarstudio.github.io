// Здания-ниши Мегаполиса (квартал «Сайты»).
// public: false — в портфолио видна только ниша, без названия и ссылки.
// Поставь true, когда владелец согласится, что его сайт будет в портфолио.
// Для себя: открой портфолио с ?all=1 — увидишь всё со ссылками.
// soon: true — участок под будущий сайт (стройка с краном). Когда сайт готов:
// убери soon, добавь path, brand и при желании ig/followers.
export const PROJECTS = [
  {
    id: 'tseh',
    path: 'sites/tseh/',
    brand: 'Tseh Bakery & Coffee',
    ig: 'tseh_bakery_and_coffee',
    followers: '19K',
    color: '#ffb05c',
    public: false,
    niche: { ru: 'Пекарня и кофейня', kz: 'Наубайхана және кофехана', en: 'Bakery & coffee' },
    desc: {
      ru: 'Сеть из 5 пекарен-кофеен, пироги на заказ. На сайте 3D-пирог «разрезается» скроллом, меню и заказ в WhatsApp.',
      kz: '5 наубайхана-кофехана, тапсырыспен бәліш. Сайтта 3D-бәліш скроллмен «кесіледі», мәзір және WhatsApp арқылы тапсырыс.',
      en: 'A chain of 5 bakery-cafés with pies to order. A 3D pie slices itself as you scroll; menu and WhatsApp ordering.',
    },
  },
  {
    id: 'nur',
    path: 'sites/nur-clean/',
    brand: 'Nur Cleaning',
    ig: 'nur_cleaning_astana',
    followers: '24K',
    color: '#5ef2d0',
    public: false,
    niche: { ru: 'Клининг и химчистка', kz: 'Клининг және химтазалау', en: 'Cleaning & upholstery' },
    desc: {
      ru: 'Клининг 24/7. Экран отмывается пальцем, слайдер «до/после» и расчёт заказа сразу в WhatsApp.',
      kz: 'Тәулік бойы клининг. Экран саусақпен тазарады, «дейін/кейін» слайдері және тапсырысты WhatsApp-та есептеу.',
      en: '24/7 cleaning. The screen wipes clean under your finger, before/after slider and instant WhatsApp quotes.',
    },
  },
  {
    id: 'moms',
    path: 'sites/moms-beauty/',
    brand: "Mom's Beauty",
    ig: 'moms_beauty_astana',
    followers: '22K',
    color: '#ff8fb8',
    public: false,
    niche: { ru: 'Салон красоты для мам', kz: 'Аналарға арналған сұлулық салоны', en: 'Beauty salon for moms' },
    desc: {
      ru: 'Мастера в 4/6/8 рук и детская зона с няней. Стеклянный цветок раскрывается скроллом, запись в пару касаний.',
      kz: '4/6/8 қолмен жұмыс және бала күтушісі бар ойын аймағы. Шыны гүл скроллмен ашылады, жазылу екі басуда.',
      en: 'Stylists working 4/6/8 hands at once and a kids’ zone with a nanny. A glass flower blooms as you scroll.',
    },
  },
  {
    id: 'wow',
    path: 'sites/wowland/',
    brand: 'Wow Land',
    ig: 'wowland_astana',
    followers: '8K',
    color: '#ffd23f',
    public: false,
    niche: { ru: 'Детские праздники', kz: 'Балалар мерекелері', en: 'Kids’ parties' },
    desc: {
      ru: 'Праздники под ключ для детей 3–12 лет. Шары лопаются с конфетти, дата праздника выбирается прямо на сайте.',
      kz: '3–12 жастағы балаларға арналған мерекелер. Шарлар конфеттимен жарылады, мереке күнін сайтта таңдауға болады.',
      en: 'Turn-key parties for kids aged 3–12. Balloons pop into confetti and you pick the party date right on the site.',
    },
  },
  {
    id: 'dent',
    path: 'sites/jasmin-dent/',
    brand: 'Jasmin Clinic',
    ig: 'jasmin_clinic_astana',
    followers: '25K',
    color: '#8fe3ff',
    public: false,
    niche: { ru: 'Стоматология', kz: 'Стоматология', en: 'Dental clinic' },
    desc: {
      ru: 'Цифровая стоматология для взрослых и детей. Вращающийся 3D-зуб со сканером и ползунок оттенка, запись на приём в WhatsApp.',
      kz: 'Ересектер мен балаларға арналған цифрлық стоматология. Сканері бар айналатын 3D-тіс және реңк жүгірткісі, қабылдауға WhatsApp арқылы жазылу.',
      en: 'Digital dentistry for adults and kids. A rotating 3D tooth with a scanner and a shade slider, booking via WhatsApp.',
    },
  },
  {
    id: 'auto',
    path: 'sites/dacar/',
    brand: 'Dacar Detailing',
    ig: 'detailing_dacar',
    followers: '8K',
    color: '#ff7a3d',
    public: false,
    niche: { ru: 'Автосервис и детейлинг', kz: 'Автосервис және детейлинг', en: 'Car service & detailing' },
    desc: {
      ru: 'Детейлинг-центр: бронепленка, полировка, тонировка. Машину в 3D можно перекрасить, сменить покрытие и «пустить дождь» под защитным куполом.',
      kz: 'Детейлинг-орталық: бронепленка, жылтырату, тонировка. 3D көлікті қайта бояуға, жабынды ауыстыруға және қорғаныс күмбезінің астында «жаңбыр жаудыруға» болады.',
      en: 'A detailing centre: protective film, polishing, tint. Repaint the 3D car, switch the finish and “make it rain” under a protective dome.',
    },
  },
  {
    id: 'fit',
    path: 'sites/lore-fit/',
    brand: 'lore evolution',
    ig: 'lore_evolution',
    followers: '22K',
    color: '#b6ff3d',
    public: false,
    niche: { ru: 'Фитнес-студия', kz: 'Фитнес-студия', en: 'Fitness studio' },
    desc: {
      ru: 'Женская фитнес-студия: пилатес и стретчинг. Живой 3D-шар дышит вместе с посетителем, запись на тренировку в WhatsApp.',
      kz: 'Әйелдер фитнес-студиясы: пилатес және стретчинг. Тірі 3D-шар келушімен бірге тыныс алады, жаттығуға WhatsApp арқылы жазылу.',
      en: 'A women’s fitness studio: pilates and stretching. A living 3D orb breathes with the visitor, class booking via WhatsApp.',
    },
  },
  {
    id: 'food',
    path: 'sites/iftar/',
    brand: 'Iftar',
    ig: 'iftar_kafe',
    followers: '14K',
    color: '#ff4f6d',
    public: false,
    niche: { ru: 'Ресторан и доставка', kz: 'Мейрамхана және жеткізу', en: 'Restaurant & delivery' },
    desc: {
      ru: 'Халяль кафе с доставкой. Плов, лагман, шашлык и манты в 3D на вращающемся столе, корзина и заказ в WhatsApp.',
      kz: 'Жеткізуі бар халал кафе. Айналатын үстелдегі 3D палау, лағман, шашлық және мәнті, себет және WhatsApp арқылы тапсырыс.',
      en: 'A halal cafe with delivery. 3D plov, lagman, shashlik and manty on a rotating table, a cart and WhatsApp ordering.',
    },
  },

  // ---- Участки «строится»: ниши, которые хотим привлечь. Команда new-lead сама занимает первый такой участок. ----
  { id: 'soon-repair', soon: true, color: '#ffa53d', niche: { ru: 'Ремонт квартир', kz: 'Пәтер жөндеу', en: 'Home renovation' } },
  { id: 'soon-edu', soon: true, color: '#7c9bff', niche: { ru: 'Курсы и обучение', kz: 'Курстар және оқыту', en: 'Courses & tutoring' } },
  { id: 'soon-barber', soon: true, color: '#c9a36a', niche: { ru: 'Барбершоп', kz: 'Барбершоп', en: 'Barbershop' } },
  { id: 'soon-flowers', soon: true, color: '#ff7fae', niche: { ru: 'Цветы и подарки', kz: 'Гүлдер мен сыйлықтар', en: 'Flowers & gifts' } },
];