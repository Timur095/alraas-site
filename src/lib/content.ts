import en from '@/content/en.json'
import ru from '@/content/ru.json'
import type { SceneId } from '@/three/scenes'

export type Lang = 'en' | 'ru'
export type Content = typeof ru
export const SITE = 'https://alraas.ae'
export const PHONE = '+971 55 837 8127', PHONE_HREF = 'tel:+971558378127', LINKEDIN = 'https://www.linkedin.com/company/144834991'
export const get = (l: Lang): Content => (l === 'ru' ? ru : (en as unknown as Content))
export type Slug = keyof Content['products']
export const slugs = Object.keys(ru.products) as Slug[]
export const path = (l: Lang, p = '') => (l === 'ru' ? '/ru/' : '/') + p
export const CAT_SCENE: Record<string, SceneId> = { petroleum: 'oil', fertilisers: 'fertilizer', ores: 'ore', steel: 'steel', nonferrous: 'nonferrous', chemicals: 'chemicals' }
export const ADV = ['logistics', 'direct', 'finance', 'compliance', 'support', 'quality', 'flexibility']

export const REGIONS = [
  { id: 'dubai', lat: 25.07, lon: 55.14, hq: true, side: 'r', ru: 'Дубай, головной офис', en: 'Dubai, head office' },
  { id: 'kz', lat: 48.2, lon: 67.5, side: 't', ru: 'Казахстан', en: 'Kazakhstan' },
  { id: 'uz', lat: 41.6, lon: 63.6, side: 'b', ru: 'Узбекистан', en: 'Uzbekistan' },
  { id: 'kg', lat: 41.4, lon: 74.8, side: 'r', ru: 'Кыргызстан', en: 'Kyrgyzstan' },
  { id: 'az', lat: 40.4, lon: 48.4, side: 'b', ru: 'Азербайджан', en: 'Azerbaijan' },
  { id: 'ge', lat: 42.1, lon: 43.6, side: 't', ru: 'Грузия', en: 'Georgia' },
  { id: 'tr', lat: 39.1, lon: 35, side: 'l', ru: 'Турция', en: 'Türkiye' },
  { id: 'gb', lat: 52.8, lon: -1.6, side: 'l', ru: 'Великобритания', en: 'United Kingdom' },
  { id: 'cn', lat: 34.8, lon: 104, side: 'r', ru: 'Китай', en: 'China' },
  { id: 'ae', lat: 23.6, lon: 54.2, side: 'b', ru: 'ОАЭ', en: 'UAE' },
  { id: 'gulf', lat: 24.4, lon: 45.6, side: 'l', ru: 'Страны Персидского залива', en: 'Gulf states' },
  { id: 'tz', lat: -6.3, lon: 34.8, side: 'b', ru: 'Танзания', en: 'Tanzania' },
] as const

const UI = {
  ru: {
    skip: 'К содержанию', home: 'Главная', products: 'Продукция', about: 'О компании', adv: 'Преимущества', geo: 'География', contact: 'Контакты', menu: 'Меню', close: 'Закрыть меню',
    offer: 'Запросить предложение', offerShort: 'Запросить КП', catalog: 'Каталог продукции',
    h1: 'Соединяя ресурсы с\u00a0мировыми рынками', sub: 'Международная торговля промышленным и\u00a0энергетическим сырьём', scroll: 'Листайте', heroAlt: 'Земля над панорамой Дубая, контейнеровоз и грузовой порт ночью',
    more: 'Подробнее', details: 'Характеристики и условия', allProducts: 'Весь каталог', drag: 'Потяните, чтобы повернуть',
    geoTitle: 'Регионы присутствия и партнёрства', geoText: 'Выберите регион в списке или поверните глобус.', geoNote: 'Отмечены регионы присутствия и партнёрства, а не маршруты поставок.', zoomIn: 'Приблизить', zoomOut: 'Отдалить', reset: 'Показать весь глобус',
    office: 'Офис', address: 'Адрес', phone: 'Телефон', addr: 'Unit 3206, JBC4, Plot JLT-PH1-N3A, Jumeirah Lakes Towers, Дубай, Объединённые Арабские Эмираты', openMap: 'Открыть в Google Картах', mapTitle: 'Офис Al Raas на карте', send: 'Отправить запрос', details2: 'Реквизиты',
    facts: 'Ключевые данные', spec: 'Спецификация', sameCat: 'Другие продукты категории', needThis: 'Нужен этот продукт?', needText: 'Напишите сорт, объём и пункт назначения. В течение одного рабочего дня ответим о наличии, спецификации и вариантах доставки.',
    rights: 'Все права защищены.', motionStop: 'Остановить анимацию', motionPlay: 'Включить анимацию', assets: 'Рельеф и ночные огни: NASA. Границы: Natural Earth. Сканы пород и текстуры: Poly Haven, CC0.',
    nf: 'Страница не найдена', nfText: 'Возможно, адрес изменился. Перейдите на главную или в каталог.', partner: 'Предложить сотрудничество',
    f: { title: 'Запрос предложения', type: 'Тип обращения', name: 'Имя', company: 'Компания', email: 'Email', phone: 'Телефон', category: 'Категория продукции', anyCat: 'Все категории', product: 'Требуемая продукция', anyProduct: 'Выберите продукт', volume: 'Объём', volumePh: 'Например, 500 т в месяц', dest: 'Пункт назначения', destPh: 'Порт, станция или город', msg: 'Комментарий', msgPh: 'Сорт, стандарт, сроки, условия поставки', req: 'обязательное поле', submit: 'Отправить запрос', sending: 'Отправляем…', reply: 'Отвечаем в течение одного рабочего дня.', eName: 'Укажите имя.', eEmail: 'Укажите email в формате name@company.com.', ePhone: 'Проверьте номер телефона.', eMsg: 'Напишите, что вам нужно: сорт, сроки или вопрос.', ok: 'Запрос отправлен', okText: 'Ответим в течение одного рабочего дня на указанный email.', again: 'Отправить ещё один запрос', fail: 'Не удалось отправить запрос. Данные формы сохранены: попробуйте ещё раз или позвоните', offline: 'Нет соединения с интернетом. Данные формы сохранены, отправьте запрос ещё раз, когда связь появится.' },
  },
  en: {
    skip: 'Skip to content', home: 'Home', products: 'Products', about: 'About', adv: 'Advantages', geo: 'Geography', contact: 'Contact', menu: 'Menu', close: 'Close menu',
    offer: 'Request an offer', offerShort: 'Request an offer', catalog: 'Product catalogue',
    h1: 'Connecting resources with world markets', sub: 'International trade in industrial and energy commodities', scroll: 'Scroll', heroAlt: 'Earth above the Dubai skyline with a container ship and a cargo port at night',
    more: 'Read more', details: 'Specifications and terms', allProducts: 'Full catalogue', drag: 'Drag to rotate',
    geoTitle: 'Regions of presence and partnership', geoText: 'Pick a region from the list or rotate the globe.', geoNote: 'The map shows regions of presence and partnership, not delivery routes.', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Show the whole globe',
    office: 'Office', address: 'Address', phone: 'Phone', addr: 'Unit 3206, JBC4, Plot JLT-PH1-N3A, Jumeirah Lakes Towers, Dubai, United Arab Emirates', openMap: 'Open in Google Maps', mapTitle: 'Al Raas office on the map', send: 'Send enquiry', details2: 'Company details',
    facts: 'Key facts', spec: 'Specification', sameCat: 'Other products in this category', needThis: 'Need this product?', needText: 'Send the grade, volume and destination. We reply within one business day with availability, specification and delivery options.',
    rights: 'All rights reserved.', motionStop: 'Stop animation', motionPlay: 'Play animation', assets: 'Relief and night lights: NASA. Borders: Natural Earth. Rock scans and textures: Poly Haven, CC0.',
    nf: 'Page not found', nfText: 'The address may have changed. Go to the home page or the catalogue.', partner: 'Propose a partnership',
    f: { title: 'Request an offer', type: 'Enquiry type', name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', category: 'Product category', anyCat: 'All categories', product: 'Product required', anyProduct: 'Choose a product', volume: 'Volume', volumePh: 'For example, 500 t per month', dest: 'Destination', destPh: 'Port, station or city', msg: 'Comment', msgPh: 'Grade, standard, timing, delivery terms', req: 'required', submit: 'Send enquiry', sending: 'Sending…', reply: 'We reply within one business day.', eName: 'Enter your name.', eEmail: 'Enter an email such as name@company.com.', ePhone: 'Check the phone number.', eMsg: 'Tell us what you need: grade, timing or a question.', ok: 'Enquiry sent', okText: 'We will reply to your email within one business day.', again: 'Send another enquiry', fail: 'The enquiry was not sent. Your entries are kept: try again or call', offline: 'You are offline. Your entries are kept; send the enquiry again once you are connected.' },
  },
}
export type Ui = (typeof UI)['ru']
export const ui = (l: Lang): Ui => UI[l]
