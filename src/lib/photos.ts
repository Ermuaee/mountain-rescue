/**
 * Фотографии гор Алматы с Wikimedia Commons (свободные лицензии).
 * Изображения подгружаются с upload.wikimedia.org; автор и лицензия указываются под каждым фото,
 * как требуют лицензии CC BY / CC BY-SA. Перед заменой проверьте лицензию на странице файла.
 */
import type { Tri } from './i18n';

export type Photo = {
  file: string; // имя файла на Commons
  path: string; // хэш-путь thumb-а: "2/27/Name.jpg"
  author: string;
  license: string;
  caption: Tri;
};

const UP = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';

export const photoSrc = (p: Photo, width: 960 | 1280 | 1920 = 1280) => {
  const name = p.path.split('/').pop() as string;
  return `${UP}${p.path}/${width}px-${name}`;
};
export const photoPage = (p: Photo) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file.replace(/ /g, '_'))}`;

export const PHOTOS = {
  bao: {
    file: 'Big Almaty Lake, Almaty, Kazakhstan (Unsplash).jpg',
    path: '2/27/Big_Almaty_Lake%2C_Almaty%2C_Kazakhstan_%28Unsplash%29.jpg',
    author: 'Nessi Gileva',
    license: 'CC0',
    caption: { ru: 'Большое Алматинское озеро', kk: 'Үлкен Алматы көлі', en: 'Big Almaty Lake' },
  },
  medeu: {
    file: 'Medeu- 1.jpg',
    path: '8/81/Medeu-_1.jpg',
    author: 'Vmenkov',
    license: 'CC BY-SA 4.0',
    caption: { ru: 'Медеу', kk: 'Медеу', en: 'Medeu' },
  },
  shymbulak: {
    file: 'Shymbulak, Almaty (P1180209).jpg',
    path: '2/22/Shymbulak%2C_Almaty_%28P1180209%29.jpg',
    author: 'Matti Blume',
    license: 'CC BY-SA 4.0',
    caption: { ru: 'Шымбулак', kk: 'Шымбұлақ', en: 'Shymbulak' },
  },
  kokZhailau: {
    file: 'Kok Jailaoo view from Koom-bell ridge 2.jpg',
    path: '2/23/Kok_Jailaoo_view_from_Koom-bell_ridge_2.jpg',
    author: 'Soorette salike',
    license: 'CC BY-SA 4.0',
    caption: { ru: 'Кок-Жайляу', kk: 'Көкжайлау', en: 'Kok-Zhailau' },
  },
  almaArasan: {
    file: 'Alma-Arasan valley 02.jpg',
    path: '2/22/Alma-Arasan_valley_02.jpg',
    author: 'Екатерина Борисова',
    license: 'CC BY-SA 4.0',
    caption: { ru: 'Ущелье Алма-Арасан', kk: 'Алма-Арасан шатқалы', en: 'Alma-Arasan valley' },
  },
  talgar: {
    file: 'Пик Талгар.JPG',
    path: '8/83/%D0%9F%D0%B8%D0%BA_%D0%A2%D0%B0%D0%BB%D0%B3%D0%B0%D1%80.JPG',
    author: 'Kalabaha1969',
    license: 'CC BY-SA 3.0',
    caption: { ru: 'Пик Талгар', kk: 'Талғар шыңы', en: 'Talgar Peak' },
  },
} satisfies Record<string, Photo>;

/** Фото для маршрута (только там, где снимок действительно сделан в этом месте). */
export const ROUTE_PHOTO: Record<string, Photo> = {
  medeu: PHOTOS.medeu,
  'kok-zhailau': PHOTOS.kokZhailau,
  bao: PHOTOS.bao,
  'alma-arasan': PHOTOS.almaArasan,
  'shymbulak-talgar': PHOTOS.shymbulak,
};
