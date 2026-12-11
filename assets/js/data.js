/* ==========================================================================
   Данные блога. На бою приходят из CMS (WordPress REST API / шаблон).
   Статьи — настоящие с webtronics.ru/blog: заголовок, рубрика, ссылка, дата.
   Авторы проставлены для макета из команды Webtronics (на сайте у статей другие авторы).
   Анонсы (ex) написаны для макета по началу статьи.
   Время чтения и просмотры известны только у части статей (2–4 полностью), остальное — примеры.
   Цифры в BLOG.stats — примеры для макета.
   ========================================================================== */

window.BLOG = {
  stats: { articles: '320+', readers: '45 000', experts: '11', years: '15' },

  cats: {
    seo:       { name: 'SEO' },
    marketing: { name: 'Интернет-маркетинг' },
    business:  { name: 'Бизнес' },
    it:        { name: 'IT' },
    answer:    { name: 'Ответы читателям' }
  },

  // blog: true — автор статей, попадает в блок «Авторы блога».
  authors: {
    chernousov: { name: 'Андрей Черноусов', role: 'Генеральный директор', photo: 'assets/img/team/chernousov.png', blog: true },
    popov:      { name: 'Сергей Попов', role: 'Коммерческий директор', photo: 'assets/img/team/popov.png', blog: true },
    grigoryan:  { name: 'Альбина Григорян', role: 'Менеджер проектов', photo: 'assets/img/team/albina.png', blog: true },
    seo:        { name: 'Отдел SEO', role: 'SEO-специалисты Webtronics', photo: '', blog: true }
  },

  // img — фото-обложка (assets/img/...). Без img показывается временный градиент.
  posts: [
    { id: 1, cat: 'seo', title: 'SEO-стратегия: полное руководство по разработке с примерами и шаблоном на 2026 год',
      ex: 'Пошагово собираем стратегию продвижения с учётом ИИ-ответов поисковиков и последних обновлений алгоритмов. В конце — шаблон, который можно забрать себе.',
      url: 'https://webtronics.ru/blog/seo-strategiya-2026/', date: '2025-12-29', updated: '2026-02-27', read: 31, views: 2700, author: 'chernousov', img: 'assets/img/covers/01-seo-strategy-month.jpg',
      page: 'article.html', // свёрстанная детальная страница макета
      featured: true },
    { id: 2, cat: 'seo', title: 'Как проверить SEO-подрядчика: отчет, Метрика и смена исполнителя',
      ex: '«Наш текущий подрядчик надоел». Разбираем, как по отчёту и Метрике понять, работает ли продвижение, и как сменить исполнителя без потерь.',
      url: 'https://webtronics.ru/blog/kak-proverit-seo-podryadchika-otchet-metrika-i-smena-ispolnitelya/', date: '2026-12-04', read: 13, views: 61, author: 'chernousov', img: 'assets/img/covers/02-seo-contractor.jpg' },
    { id: 3, cat: 'seo', title: 'Как выбрать SEO-агентство: вопросы, КП, договор и рейтинги',
      ex: 'Какие вопросы задать на первой встрече, как сравнить коммерческие предложения и что обязательно должно быть в договоре.',
      url: 'https://webtronics.ru/blog/kak-vybrat-seo-agentstvo-voprosy-kp-dogovor-i-rejtingi/', date: '2026-12-04', read: 14, views: 88, author: 'popov', img: 'assets/img/covers/03-choosing-agency.jpg' },
    { id: 4, cat: 'seo', title: 'Сколько стоит SEO-продвижение сайта в 2026 году: цены и тарифы',
      ex: 'У вас на руках три коммерческих предложения с разницей в цене в несколько раз. Объясняем, из чего складывается бюджет и какой тариф адекватный.',
      url: 'https://webtronics.ru/blog/skolko-stoit-seo-prodvizhenie-sajta-v-2026-godu-czeny-i-tarify/', date: '2026-12-03', read: 17, views: 117, author: 'popov', img: 'assets/img/covers/04-seo-pricing.jpg' },
    { id: 5, cat: 'marketing', title: 'Путь, по которому покупают: как построить воронку, которая действительно работает',
      ex: 'Что происходит с клиентом до момента оплаты и где бизнес теряет заявки на каждом этапе воронки.',
      url: 'https://webtronics.ru/blog/put-po-kotoromu-pokupayut-kak-postroit-voronku-kotoraya-dejstvitelno-rabotaet/', date: '2025-10-13', read: 14, views: 2700, author: 'popov', img: 'assets/img/covers/05-sales-funnel.jpg' },
    { id: 6, cat: 'seo', title: 'Как оптимизировать SEO веб-ресурса для роста в поисковых системах',
      ex: 'Что такое SEO и зачем оно сайту: техническая часть, структура, контент и коммерческие факторы, без которых продвижение не взлетит.',
      url: 'https://webtronics.ru/blog/kak-optimizirovat-seo-veb-resursa-dlya-rosta-v-poiskovykh-sistemakh/', date: '2025-08-18', read: 12, views: 13400, author: 'seo', img: 'assets/img/covers/06-seo-optimization.jpg' },
    { id: 7, cat: 'seo', title: 'Способы снижения размера изображений без потери качества для SEO-продвижения сайта',
      ex: 'Форматы, сжатие и ленивая загрузка: как облегчить картинки, ускорить сайт и не испортить качество.',
      url: 'https://webtronics.ru/blog/optimizacziya-izobrazhenij-dlya-uluchsheniya-seo-sajta/', date: '2025-08-11', read: 9, views: 11600, author: 'seo', img: 'assets/img/covers/07-image-optimization.jpg' },
    { id: 8, cat: 'it', title: 'Выбор и регистрация домена для веб-ресурса',
      ex: 'Доменное имя — цифровая визитка бизнеса. Как выбрать имя и зону, где зарегистрировать и как не потерять домен.',
      url: 'https://webtronics.ru/blog/polnoe-rukovodstvo-po-vyboru-domena-dlya-veb-resursa/', date: '2025-08-04', read: 8, views: 9700, author: 'grigoryan', img: 'assets/img/covers/08-domain.jpg' },
    { id: 9, cat: 'seo', title: 'Что такое мета-теги title и description и как их правильно заполнить',
      ex: 'Почему по одним ссылкам из поиска хочется кликнуть, а по другим нет. Разбираем, как писать title и description.',
      url: 'https://webtronics.ru/blog/chto-takoe-meta-tegi-title-i-description-i-kak-ih-pravilno-zapolnit/', date: '2025-06-30', read: 8, views: 6400, author: 'seo', img: 'assets/img/covers/09-meta-tags.jpg' },
    { id: 10, cat: 'seo', title: 'Как правильно подобрать ключевые слова для сайта',
      ex: 'Сайт без ключевых слов — магазин без вывески в огромном торговом центре. Как собрать запросы, по которым вас найдут.',
      url: 'https://webtronics.ru/blog/kak-pravilno-podobrat-klyuchevye-slova-dlya-sajta/', date: '2025-06-27', read: 10, views: 7200, author: 'seo', img: 'assets/img/covers/10-keywords.jpg' },
    { id: 11, cat: 'business', title: 'Корпоративный тайм-менеджмент',
      ex: 'Время — невосполнимый ресурс. Как выстроить работу команды, чтобы задачи не терялись, а сотрудники не выгорали.',
      url: 'https://webtronics.ru/blog/korporativnyj-tajm-menedzhment/', date: '2024-11-25', read: 7, views: 3100, author: 'grigoryan', img: 'assets/img/covers/11-time-management.jpg' },
    { id: 12, cat: 'it', title: 'Сможет ли искусственный интеллект полностью заменить человека',
      ex: 'Где ИИ уже работает лучше людей, где пока проигрывает и какие профессии изменятся в ближайшие годы.',
      url: 'https://webtronics.ru/blog/smozhet-li-iskusstvennyj-intellekt-polnostyu-zamenit-cheloveka/', date: '2024-11-18', read: 8, views: 4200, author: 'chernousov', img: 'assets/img/covers/12-ai-and-people.jpg' },
    { id: 13, cat: 'marketing', title: 'Email-маркетинг: что такое, виды, как использовать',
      ex: 'Как компании поддерживают связь с аудиторией через рассылки, какие бывают письма и с чего начать.',
      url: 'https://webtronics.ru/blog/emailmarketing-chto-takoe-vidy-kak-ispolzovat/', date: '2024-11-11', read: 9, views: 5600, author: 'popov', img: 'assets/img/covers/13-email-marketing.jpg' },
    { id: 14, cat: 'business', title: 'Почему KPI не всегда работает в России',
      ex: 'Системой KPI пользуются компании по всему миру, но у нас она часто буксует. Разбираем причины и как это исправить.',
      url: 'https://webtronics.ru/blog/pochemu-kpi-ne-vsegda-rabotaet-v-rossii/', date: '2024-11-07', read: 7, views: 3800, author: 'chernousov', img: 'assets/img/covers/14-kpi.jpg' },
    { id: 15, cat: 'answer', title: 'Как закрыть страницы сайта от индексации',
      ex: 'Как сделать так, чтобы служебные страницы не попадали в выдачу: robots.txt, мета-тег noindex и другие способы.',
      url: 'https://webtronics.ru/blog/kak-zakryt-straniczy-sajta-ot-indeksaczii/', date: '2024-04-18', read: 6, views: 8900, author: 'seo', img: 'assets/img/covers/15-noindex.jpg' },
    { id: 16, cat: 'answer', title: 'Что такое SERM и как работает управление репутацией компании в интернете',
      ex: 'Какую роль в продвижении играет репутация в поиске и как работать с отзывами о компании.',
      url: 'https://webtronics.ru/blog/chto-takoe-serm-i-kak-rabotaet-upravlenie-reputaciej-kompanii-v-internete/', date: '2024-01-23', read: 7, views: 5300, author: 'grigoryan', img: 'assets/img/covers/16-reputation.jpg' }
  ],

  routes: [
    { who: 'Я собственник бизнеса', title: 'Как не слить бюджет на продвижение', icon: 'shield', ids: [4, 3, 2, 5], time: 58 },
    { who: 'Я маркетолог', title: 'SEO-стратегия на год: от аудита до отчёта', icon: 'target', ids: [1, 10, 9, 6], time: 54 },
    { who: 'Запускаю новый сайт', title: 'Сайт, который сразу готов к продвижению', icon: 'globe', ids: [8, 7, 15, 16], time: 30 }
  ],

  qa: [
    { who: 'Игорь, интернет-магазин мебели', q: 'Сколько ждать результата, если сайт новый и ему 2 месяца?', a: 'Первые позиции по низкочастотным запросам обычно появляются через 2–3 месяца, стабильный рост трафика — через 4–6. Ускорить можно контекстной рекламой на старте и проработкой коммерческих факторов: они влияют на ранжирование быстрее контента.', author: 'chernousov', url: '#' },
    { who: 'Марина, клиника', q: 'Нужно ли писать статьи в блог, если у нас медицинская тематика?', a: 'Да, но с экспертом: для медицины поисковики строже оценивают авторство и достоверность. Статьи должны быть подписаны врачом с указанием квалификации и ссылками на источники.', author: 'grigoryan', url: '#' },
    { who: 'Алексей, B2B-производство', q: 'Почему трафик растёт, а заявок не становится больше?', a: 'Чаще всего трафик идёт по информационным запросам, а коммерческие страницы не дотягивают. Начните с аналитики: какие страницы приводят заявки, где пользователи уходят, как работает форма.', author: 'popov', url: '#' },
    { who: 'Ольга, онлайн-школа', q: 'Стоит ли переезжать с Тильды ради SEO?', a: 'Не обязательно. На Тильде можно хорошо продвигаться при небольшом числе страниц. Переезд оправдан, когда нужны сотни посадочных страниц, фильтры и гибкая работа с шаблонами.', author: 'seo', url: '#' },
    { who: 'Дмитрий, сервис доставки', q: 'Делаем редизайн сайта. Как не потерять позиции?', a: 'Заранее сохраните список всех адресов и настройте 301-редиректы со старых страниц на новые. Перенесите тексты, заголовки и мета-теги, проверьте новую версию на тестовом домене и после запуска две недели следите за индексацией и позициями.', author: 'seo', url: '#' },
    { who: 'Наталья, салон красоты', q: 'Нужен ли сайт, если клиенты приходят из соцсетей?', a: 'Нужен как опора: соцсети меняют правила показа, а сайт и карточки в Яндекс Картах приводят тех, кто ищет услугу прямо сейчас. Для салона хватит лендинга с ценами, онлайн-записью и отзывами.', author: 'grigoryan', url: '#' },
  ],

  searchHints: ['стоимость SEO', 'SEO-агентство', 'мета-теги', 'воронка продаж'],

  seoTags: ['продвижение сайта', 'SEO-аудит', 'контекстная реклама', 'интернет-маркетинг', 'стоимость продвижения', 'семантическое ядро', 'коммерческие факторы', 'Яндекс', 'Google', 'скорость сайта', 'воронка продаж', 'разработка сайта']
};

window.ICONS = {
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  funnel: '<path d="M3 4h18l-7 8v6l-4 2v-8L3 4z"/>',
  chart:  '<path d="M3 20h18"/><path d="M6 16l4-5 3 3 5-7"/><path d="M15 7h3v3"/>',
  image:  '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  globe:  '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  ruble:  '<path d="M8 21V4h6a4 4 0 010 8H6M6 16h9"/>',
  ai:     '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 15l2-6 2 6M9.7 13h2.6M15.5 9v6M2 10h3M2 14h3M19 10h3M19 14h3M10 2v3M14 2v3M10 19v3M14 19v3"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5"/><circle cx="12" cy="17" r=".8" fill="currentColor"/>',
  cart:   '<path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  speed:  '<path d="M4 18a8 8 0 1116 0"/><path d="M12 18l4-6"/>',
  map:    '<path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'
};
