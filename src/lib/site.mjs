// Єдине джерело правди про компанію (усі дані — з оригінального сайту ukravtoimport.ua)
export const SITE = {
  name: 'УкрАвтоІмпорт',
  legal: 'ТОВ «УкрАвтоІмпорт»',
  domain: 'https://ukravtoimport.ua',
  phone: '+380960010016',
  phoneHuman: '+38 096 001 00 16',
  email: 'ukravtoimport@gmail.com',
  hours: 'Пн–Нд 10:00–19:00',
  hoursLong: 'Пн–Нд 10:00–19:00, без вихідних',
  telegram: 'https://t.me/UkrAvtoImportUA',
  instagram: 'https://www.instagram.com/ukravtoimport.ua/',
  tiktok: 'https://www.tiktok.com/@ukravtoimport.ua',
  facebook: 'https://www.facebook.com/ukraut0import/',
  googleReviews: 'https://www.google.com/search?q=%D0%A3%D0%BA%D1%80%D0%B0%D0%B2%D1%82%D0%BE%D1%96%D0%BC%D0%BF%D0%BE%D1%80%D1%82+%D0%9A%D0%B8%D1%97%D0%B2#lrd=0x40d4cf4b0dea5ae5:0xc503c70f710c7403,1',
  rating: '4.8',
  reviews: 87,
  founded: 2014,
  locations: [
    {
      key: 'dnipro',
      city: 'Дніпро',
      role: 'Офіс і автомайданчик',
      address: 'вул. Набережна Перемоги, 2Д, Дніпро, 49000',
      map: 'https://www.google.com.ua/maps/place/%D1%83%D0%BB.+%D0%BD%D0%B0%D0%B1.+%D0%9F%D0%BE%D0%B1%D0%B5%D0%B4%D1%8B,+2%D0%94,+%D0%94%D0%BD%D0%B5%D0%BF%D1%80/@48.4604293,35.0741416,17z',
      embed: 'https://www.google.com/maps?q=48.4604258,35.0767219&z=16&output=embed',
    },
    {
      key: 'kyiv',
      city: 'Київ',
      role: 'Офіс і партнерське СТО для прийому та видачі авто',
      address: 'вул. Миколи Грінченка, 4, Київ, 02000',
      map: 'https://www.google.com/maps/search/?api=1&query=%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F+%D0%9C%D0%B8%D0%BA%D0%BE%D0%BB%D0%B8+%D0%93%D1%80%D1%96%D0%BD%D1%87%D0%B5%D0%BD%D0%BA%D0%B0,+4,+%D0%9A%D0%B8%D1%97%D0%B2',
      embed: 'https://www.google.com/maps?q=%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F%20%D0%9C%D0%B8%D0%BA%D0%BE%D0%BB%D0%B8%20%D0%93%D1%80%D1%96%D0%BD%D1%87%D0%B5%D0%BD%D0%BA%D0%B0%2C%204%2C%20%D0%9A%D0%B8%D1%97%D0%B2&z=16&output=embed',
    },
  ],
};

export const STATUS = {
  stock: { label: 'В наявності', short: 'В наявності', eta: 'Можна оглянути й забрати вже зараз' },
  transit: { label: 'В дорозі', short: 'В дорозі', eta: 'Авто вже викуплене та прямує до України — близько 30 днів до передачі' },
  order: { label: 'Під замовлення', short: 'Під замовлення', eta: 'Викуп у Китаї після погодження — строк поставки за договором до 105 днів' },
  promo: { label: 'Акція', short: 'Акція', eta: 'Акційна пропозиція — уточнюйте умови та наявність у менеджера' },
};

export const ENGINE = { ev: 'Електро', hybrid: 'Гібрид', petrol: 'Бензин', diesel: 'Дизель' };
