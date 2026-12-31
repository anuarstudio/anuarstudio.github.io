// Генерирует страницы кейсов cases/<id>.html (статичный HTML — хорошо для SEO).
// Запуск: node tools/gen-cases.mjs. Тексты — только про то, что реально есть на сайтах.
import { writeFileSync, mkdirSync } from 'node:fs';

const WA = '77780095029';
const CASES = [
  { id: 'sportmass', name: 'Sportmass', niche: 'Магазин спортивного питания', city: 'Алматы', proto: true, screens: 2,
    task: 'Интернет-магазин спортпитания, который продаёт сам: клиент выбирает цель, получает подборку и оформляет заказ без звонков.',
    done: ['Каталог с корзиной и оформлением заказа', 'Оплата через Kaspi при оформлении', 'Подбор питания по цели: масса, сушка, сила', 'Квиз: цель, опыт и бюджет → готовая подборка', 'Заставка-загрузчик и бегущие строки в стиле бренда'] },
  { id: 'kilt-realty', name: 'KILT', niche: 'Агентство недвижимости', city: 'Астана',
    task: 'Сайт агентства, где квартиру можно подобрать самому: фильтры, избранное и расчёт ипотеки прямо на странице.',
    done: ['Каталог квартир с фильтрами: район, комнаты, цена, сортировка', 'Избранное — можно отложить понравившиеся варианты', 'Ипотечный калькулятор: взнос, срок, платёж в месяц', 'Быстрый подбор по району и комнатам', 'Форма «Продать квартиру» с заявкой агенту'] },
  { id: 'tobe-burger', name: 'ТӨБЕ Burger', niche: 'Бургерная с доставкой', city: 'Астана', screens: 2,
    task: 'Сайт бургерной, на котором хочется заказать: собрать свой бургер, добавить комбо и сразу увидеть время доставки.',
    done: ['Конструктор бургера с анимацией слоёв', 'Комбо-наборы и корзина-шторка', 'Доставка: адрес, расстояние и примерное время', 'Промокод со скидкой в корзине', 'Заказ уходит в WhatsApp одним сообщением'] },
  { id: 'taraz-sdoba', name: 'Тараз Сдоба', niche: 'Пекарня, заказ онлайн', proto: true,
    task: 'Сайт пекарни для розницы и опта: выпечку можно заказать к нужному времени в ближайший магазин, а кафе — оформить оптовую заявку.',
    done: ['Каталог выпечки по категориям с корзиной', 'Выбор магазина и времени, когда забрать', 'Отдельная форма оптовых заявок для кафе и магазинов', 'Адреса магазинов и галерея', 'Заказ приходит в WhatsApp'] },
  { id: 'rul-auto', name: 'RUL', niche: 'Автошкола', city: 'Караганда',
    task: 'Сайт автошколы, который отвечает на главные вопросы ученика: сколько стоит, когда группа и готов ли он к экзамену.',
    done: ['Калькулятор стоимости обучения по категории', 'Категории прав и ближайшие группы набора', 'Онлайн-тест по билетам ПДД', 'Способы оплаты и рассрочка', 'Запись в группу через WhatsApp'] },
  { id: 'komir-grill', name: 'KÖMIR', niche: 'Шашлык на углях с доставкой',
    task: 'Сайт доставки шашлыка: клиент сам считает, сколько мяса взять на компанию, и оформляет заказ с учётом зоны доставки.',
    done: ['Меню по вкладкам с корзиной', 'Калькулятор «сколько взять на компанию»', 'Зоны доставки и минимальная сумма заказа', 'Выбор времени доставки', 'Заказ уходит в WhatsApp'] },
  { id: 'sila-pro', name: 'Сила PRO', niche: 'Фитнес-клуб', screens: 2,
    task: 'Сайт фитнес-клуба с характером: живой пульс на экране, тренировка дня и подбор плана под человека.',
    done: ['Анимированный пульс и кардиограмма на первом экране', 'Тренировка дня', 'Квиз: сколько дней в неделю → подходящий план', 'График нагрузки по неделям', 'Карта и запись на пробную тренировку'] },
  { id: 'coco-nails', name: 'COCO nails', niche: 'Маникюр, онлайн-запись', proto: true,
    task: 'Сайт студии маникюра, где можно записаться без переписки: выбрать услугу, день и свободное время.',
    done: ['Прайс по вкладкам: маникюр, педикюр, брови', 'Онлайн-запись: услуга → день → время', 'Итоговая сумма перед записью', 'Работы мастеров', 'Запись приходит в WhatsApp'] },
  { id: 'insmile', name: 'In Smile', niche: 'Цифровая стоматология', proto: true, live: true,
    task: 'Сайт стоматологии, который снимает страх цены: калькулятор лечения, понятный прайс и запись к конкретному врачу.',
    done: ['Онлайн-запись: направление, врач, день и время', 'Калькулятор стоимости лечения', 'Прайс по вкладкам и сравнение вариантов', 'Кейсы, команда врачей и частые вопросы', 'Запись приходит в WhatsApp'] },
  { id: 'maraffet', name: 'Maraffet', niche: 'Салон красоты', proto: true,
    task: 'Сайт салона красоты с несколькими филиалами: прайс, акции, команда и подарочные сертификаты онлайн.',
    done: ['Прайс по вкладкам', 'Акции с обратным отсчётом', 'Подарочные сертификаты: выбор и сумма', 'Филиалы, команда мастеров и SPA-ритуалы', 'Запись и заказ сертификата в WhatsApp'] },
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2309090b'/%3E%3Crect x='12' y='26' width='12' height='26' fill='%23e5232f'/%3E%3Crect x='28' y='12' width='12' height='40' fill='%23fff'/%3E%3Crect x='44' y='32' width='8' height='20' fill='%23e5232f'/%3E%3C/svg%3E";

mkdirSync('cases', { recursive: true });
CASES.forEach((c, i) => {
  const next = CASES[(i + 1) % CASES.length];
  const tag = c.live ? 'Сайт клиники' : c.proto ? 'Прототип для реального бизнеса' : 'Концепт';
  const title = `${c.name} — ${c.niche}${c.city ? `, ${c.city}` : ''} · кейс Anuar Studio`;
  const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(c.task)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:image" content="https://anuarstudio.vercel.app/media/works/${c.id}.webp" />
    <meta name="theme-color" content="#09090b" />
    <link rel="icon" href="${ICON}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,600&family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="../src/case.css" />
  </head>
  <body>
    <header class="top">
      <a href="../" class="logo"><span class="lg"><i></i><i></i><i></i></span>Anuar<em>Studio</em></a>
      <a class="back" href="../#works">← Все проекты</a>
    </header>
    <main>
      <section class="hero">
        <div class="hero-txt">
          <p class="tag">${esc(tag)}</p>
          <div class="brand"><span class="logo-plate"><img src="../media/logos/${c.id}.webp" alt="" /></span><div><h1>${esc(c.name)}</h1><p>${esc(c.niche)}${c.city ? ` · ${esc(c.city)}` : ''}</p></div></div>
          <p class="lead">${esc(c.task)}</p>
          <div class="cta">
            <a class="btn" href="../sites/${c.id}/" target="_blank" rel="noopener">Открыть живой сайт ↗</a>
            <a class="btn ghost" href="${wa(`Здравствуйте! Хочу сайт как ${c.name}.`)}" target="_blank" rel="noopener">Хочу такой же</a>
          </div>
        </div>
        <div class="phone-wrap"><span class="bg-word" aria-hidden="true">${esc(c.name)}</span><div class="phone" style="--n:${c.screens || 4}"><div class="scr"><img src="../media/phone/${c.id}.webp" alt="${esc(c.name)} на телефоне" width="546" /></div><i class="isl"></i></div></div>
      </section>

      <section class="block rv">
        <p class="k">Что сделано</p>
        <ol class="done">${c.done.map((d) => `<li>${esc(d)}</li>`).join('')}</ol>
      </section>

      <section class="block rv">
        <p class="k">На компьютере</p>
        <div class="browser"><div class="bar"><i></i><i></i><i></i><span>anuarstudio.vercel.app/sites/${c.id}</span></div><img src="../media/works/${c.id}.webp" alt="${esc(c.name)} на компьютере" loading="lazy" /></div>
      </section>

      <section class="block rv">
        <p class="k">В каждом сайте</p>
        <ul class="base"><li>Сначала под телефон, потом под ПК</li><li>Быстрая загрузка</li><li>Заявки и заказы в WhatsApp</li><li>Базовое SEO</li></ul>
        ${c.live ? '<p class="note">На картинках первый макет, цены в нём могли измениться. Действующий сайт клиники открывается по кнопке выше.</p>' : c.proto ? '<p class="note">Прототип сделан для реального бизнеса по открытым данным, чтобы показать, каким может быть их сайт. Это не заказ клиента.</p>' : '<p class="note">Концепт: сайт сделан как пример для ниши, не по заказу.</p>'}
      </section>

      <a class="next rv" href="./${next.id}.html"><span>Следующий проект</span><b>${esc(next.name)} →</b><small>${esc(next.niche)}</small></a>
    </main>
    <a class="sticky-cta" href="${wa(`Здравствуйте! Хочу сайт как ${c.name}.`)}" target="_blank" rel="noopener">Хочу такой же сайт →</a>
    <footer class="foot">© 2025–2026 Ахметов Ануар · Anuar Studio · <a href="${wa(`Здравствуйте! Хочу обсудить сайт.`)}" target="_blank" rel="noopener">WhatsApp</a></footer>
    <script>const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.12});document.querySelectorAll(".rv").forEach(el=>io.observe(el));</script>
  </body>
</html>
`;
  writeFileSync(`cases/${c.id}.html`, html);
});
console.log('ok', CASES.length);
