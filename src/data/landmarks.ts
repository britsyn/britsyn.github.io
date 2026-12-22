import type { LandmarkDef, PlaceDef, Vec2 } from '../types';

const D = Math.PI / 180;

/** Curated landmark positions. Geometry is an original stylised model (inferred), placed at measured coordinates. */
export const LANDMARKS: LandmarkDef[] = [
  { id: 'st-basil', kind: 'saintBasil', ru: 'Собор Василия Блаженного', en: "Saint Basil's Cathedral", lat: 55.75253, lon: 37.62314, heading: -0.2787, seed: 1, blurb: 'Пряничные купола и шатёр над Красной площадью, 1561 год.', era: '1555–1561' },
  { id: 'kremlin', kind: 'kremlin', ru: 'Московский Кремль', en: 'Moscow Kremlin', lat: 55.751615, lon: 37.617853, heading: 0, seed: 2, blurb: 'Красные стены, башни и соборы на Боровицком холме.', era: 'XV–XIX века' },
  { id: 'gum', kind: 'gum', ru: 'ГУМ', en: 'GUM', lat: 55.754515, lon: 37.621088, heading: -42 * D, seed: 3, blurb: 'Главный универсальный магазин с длинной стеклянной галереей.', era: '1893' },
  { id: 'history-museum', kind: 'historicalMuseum', ru: 'Исторический музей', en: 'State Historical Museum', lat: 55.755160, lon: 37.617980, heading: 0.628, seed: 4, blurb: 'Псевдорусский дворец у северного въезда на Красную площадь.', era: '1883' },
  { id: 'lenin-mausoleum', kind: 'leninMausoleum', ru: 'Мавзолей В. И. Ленина', en: "Lenin's Mausoleum", lat: 55.75378, lon: 37.61997, heading: 2.476, seed: 31, blurb: 'Чёрный лабрадор и красный гранит у Кремлёвской стены, 1930 год.', era: '1930' },
  { id: 'lobnoye-mesto', kind: 'lobnoyeMesto', ru: 'Лобное место', en: 'Lobnoye Mesto', lat: 55.75323, lon: 37.62250, heading: -0.635, seed: 32, blurb: 'Круглый белокаменный помост у собора Василия Блаженного.', era: 'XVI век' },
  { id: 'minin-pozharsky', kind: 'mininPozharsky', ru: 'Памятник Минину и Пожарскому', en: 'Monument to Minin and Pozharsky', lat: 55.75280, lon: 37.62262, heading: -2.304, seed: 33, blurb: 'Бронзовый монумент народным героям 1612 года, 1818 год.', era: '1818' },
  { id: 'middle-rows', kind: 'middleRows', ru: 'Средние торговые ряды', en: 'Middle Trading Rows', lat: 55.753174, lon: 37.624300, heading: -0.948, seed: 34, blurb: 'Краснокирпичные торговые ряды в русском стиле на восточной стороне Красной площади, 1893 год.', era: '1889–1893' },
  { id: 'hotel-moskva', kind: 'hotelMoskva', ru: 'Гостиница «Москва»', en: 'Hotel Moskva (Four Seasons)', lat: 55.757453, lon: 37.617987, heading: 0, seed: 41, blurb: 'Монументальная сталинская гостиница А. В. Щусева на Манежной площади, 1935 год.', era: '1932–1935' },
  { id: 'okhotny-ryad-dome', kind: 'okhotnyRyad', ru: 'Купол «Охотного Ряда»', en: 'Okhotny Ryad Dome', lat: 55.756214, lon: 37.615142, heading: 0, seed: 42, blurb: 'Стеклянный купол подземного торгового комплекса на Манежной площади.', era: '1997' },
  { id: 'manege', kind: 'manege', ru: 'Московский Манеж', en: 'Moscow Manege', lat: 55.753464, lon: 37.612326, heading: 1.295, seed: 51, blurb: 'Классицистический манеж с восьмиколонным портиком у западной стены Кремля, 1817–1825.', era: '1817; 1825; 2005' },
  { id: 'christ-saviour', kind: 'christSaviour', ru: 'Храм Христа Спасителя', en: 'Cathedral of Christ the Saviour', lat: 55.74452, lon: 37.60551, heading: 0, seed: 5, blurb: 'Белый собор и золотой купол над Москвой-рекой.', era: '1997' },
  { id: 'bolshoi', kind: 'bolshoi', ru: 'Большой театр', en: 'Bolshoi Theatre', lat: 55.76013, lon: 37.61861, heading: 0, seed: 6, blurb: 'Колоннада, квадрига Аполлона и Театральная площадь.', era: '1825' },
  { id: 'msu', kind: 'msu', ru: 'Главное здание МГУ', en: 'Moscow State University', lat: 55.70306, lon: 37.53056, heading: 0, seed: 7, blurb: 'Сталинская высотка на Воробьёвых горах со шпилем в небо.', era: '1953' },
  { id: 'moscow-city', kind: 'moscowCity', ru: 'Москва-Сити', en: 'Moscow City', lat: 55.74950, lon: 37.53899, heading: 0, seed: 8, blurb: 'Стеклянный деловой кластер на Пресненской набережной.', era: '2000–наши дни' },
  { id: 'vdnkh', kind: 'vdnkh', ru: 'ВДНХ, главный вход', en: 'VDNKh Main Entrance', lat: 55.826276, lon: 37.637609, heading: 0.78, seed: 9, blurb: 'Триумфальная арка и сталинские павильоны Выставки достижений.', era: '1939' },
  { id: 'ostankino', kind: 'ostankino', ru: 'Останкинская башня', en: 'Ostankino Tower', lat: 55.81972, lon: 37.61167, heading: 0, seed: 10, blurb: '540-метровая телебашня — самый высокий силуэт города.', era: '1967' },
  { id: 'luzhniki', kind: 'luzhniki', ru: 'Большая спортивная арена «Лужники»', en: 'Luzhniki Stadium', lat: 55.71574, lon: 37.55377, heading: 0, seed: 11, blurb: 'Овальная арена и белое кольцо трибун в излучине реки.', era: '1956' },
  { id: 'seven-ukraina', kind: 'sevenSisters', ru: 'Гостиница «Украина»', en: 'Hotel Ukraina', lat: 55.75164, lon: 37.56615, heading: 0, seed: 21, scale: 0.95, blurb: 'Одна из семи сталинских высоток, на Кутузовском проспекте.', era: '1957' },
  { id: 'seven-kotelnicheskaya', kind: 'sevenSisters', ru: 'Котельническая набережная, 1/15', en: 'Kotelnicheskaya Embankment Building', lat: 55.74722, lon: 37.64278, heading: 0, seed: 22, scale: 0.92, blurb: 'Жилая высотка у стрелки Москвы-реки и Яузы.', era: '1952' },
  { id: 'seven-kudrinskaya', kind: 'sevenSisters', ru: 'Кудринская площадь, 1', en: 'Kudrinskaya Square Building', lat: 55.75889, lon: 37.58056, heading: 0, seed: 23, scale: 0.86, blurb: 'Жилая высотка на Садовом кольце.', era: '1954' },
  { id: 'seven-leningradskaya', kind: 'sevenSisters', ru: 'Гостиница «Ленинградская»', en: 'Hotel Leningradskaya', lat: 55.77389, lon: 37.65111, heading: 0, seed: 24, scale: 0.84, blurb: 'Высотка на Комсомольской площади.', era: '1954' },
  { id: 'seven-mid', kind: 'sevenSisters', ru: 'Здание МИД России', en: 'Ministry of Foreign Affairs', lat: 55.74583, lon: 37.58417, heading: 0, seed: 25, scale: 0.95, blurb: 'Дом-высотка со шпилем на Смоленской-Сенной площади.', era: '1953' },
  { id: 'seven-redgates', kind: 'sevenSisters', ru: 'Высотка на Красных Воротах', en: 'Red Gates Building', lat: 55.769393, lon: 37.649534, heading: 0, seed: 26, scale: 0.86, blurb: 'Административное здание у станции метро «Красные Ворота».', era: '1952' },
  { id: 'kazan-cathedral', kind: 'kazanCathedral', ru: 'Казанский собор', en: 'Kazan Cathedral', lat: 55.755471, lon: 37.619203, heading: -0.846, seed: 31, blurb: 'Воссозданный собор Казанской иконы Божией Матери на углу Красной площади и Никольской улицы.', era: '1630-е; 1993' },
  { id: 'resurrection-gates', kind: 'resurrectionGates', ru: 'Воскресенские ворота', en: 'Resurrection Gates', lat: 55.755646, lon: 37.617997, heading: 0.699, seed: 32, blurb: 'Двухарочные Иверские ворота Китайгородской стены с шатровыми башнями.', era: '1535; 1680; 1995' },
  { id: 'iberian-chapel', kind: 'iberianChapel', ru: 'Иверская часовня', en: 'Iberian Chapel', lat: 55.755721, lon: 37.617903, heading: 3.841, seed: 33, blurb: 'Часовня Иверской иконы Божией Матери у Воскресенских ворот.', era: 'кон. XVII в.; 1995' },
];

/** Real gateways for fly-to / teleport. Headings: 0 north, 90 east, 180 south, 270 west. */
export const START_PLACES: PlaceDef[] = [
  { id: 'red-square', ru: 'Красная площадь', en: 'Red Square', lat: 55.754164, lon: 37.620042, heading: 128, blurb: 'Сердце Москвы: ГУМ слева, Кремль справа, собор Василия Блаженного впереди.' },
  { id: 'zaryadye', ru: 'Зарядье', en: 'Zaryadye Park', lat: 55.75121, lon: 37.62895, heading: 260, blurb: 'Парк с парящим мостом и видом на Кремль.' },
  { id: 'bolshoi', ru: 'Театральная площадь', en: 'Theatre Square', lat: 55.76013, lon: 37.61861, heading: 170, blurb: 'Большой театр и фонтан у колоннады.' },
  { id: 'christ-saviour', ru: 'Храм Христа Спасителя', en: 'Christ the Saviour', lat: 55.74455, lon: 37.60551, heading: 20, blurb: 'Патриарший мост, белые стены и золотой купол.' },
  { id: 'arbat', ru: 'Арбат', en: 'Arbat', lat: 55.74940, lon: 37.59390, heading: 60, blurb: 'Пешеходная улица со старыми домами и фонарями.' },
  { id: 'patriarch', ru: 'Патриаршие пруды', en: "Patriarch's Ponds", lat: 55.76435, lon: 37.59187, heading: 120, blurb: 'Тихий пруд в центре города.' },
  { id: 'gorky', ru: 'Парк Горького', en: 'Gorky Park', lat: 55.72920, lon: 37.60080, heading: 300, blurb: 'Набережная, липы и простор для велосипеда.' },
  { id: 'luzhniki', ru: 'Лужники', en: 'Luzhniki', lat: 55.71574, lon: 37.55377, heading: 20, blurb: 'Стадион в петле Москвы-реки.' },
  { id: 'moscow-city', ru: 'Москва-Сити', en: 'Moscow City', lat: 55.74950, lon: 37.53899, heading: 20, blurb: 'Небоскрёбы над набережной.' },
  { id: 'msu', ru: 'МГУ', en: 'Moscow State University', lat: 55.70668, lon: 37.53880, heading: 232, blurb: 'Главное здание и смотровая площадка над Москвой.' },
  { id: 'vdnkh', ru: 'ВДНХ', en: 'VDNKh', lat: 55.82628, lon: 37.63761, heading: 0, blurb: 'Главная арка, аллеи и фонтаны.' },
  { id: 'ostankino', ru: 'Останкино', en: 'Ostankino', lat: 55.81972, lon: 37.61167, heading: 180, blurb: 'Телебашня и Останкинский парк.' },
  { id: 'sokolniki', ru: 'Сокольники', en: 'Sokolniki Park', lat: 55.79570, lon: 37.67530, heading: 270, blurb: 'Большой лесной парк в восточной части города.' },
];

export interface ExclusionCircle { lat: number; lon: number; r: number }

/**
 * Oriented footprint exclusion boxes in world metres, matching the actual OSM
 * footprint of a curated landmark. Prefer these over circles for long buildings:
 * a circle that covers GUM also erases ~10 neighbouring buildings around it.
 * ang is the rotation of the box's u axis in the x/z plane (radians).
 */
export interface ExclusionBox { cx: number; cz: number; halfU: number; halfV: number; ang: number; noCollision?: boolean }
export const EXCLUSION_BOXES: ExclusionBox[] = [
  // OSM way for GUM: rotated rectangle ~266 x 100 m, long axis 42 deg from +x.
  { cx: 258.5, cz: 121.3, halfU: 134, halfV: 51, ang: 42 * D },
  // OSM State Historical Museum (detailed model replaces it; replaced circle
  // so neighbouring Kazan Cathedral / Resurrection Gate / Iberian Chapel are not erased).
  { cx: 28.5, cz: 53.9, halfU: 60.3, halfV: 28.8, ang: 45 * D, noCollision: true },
  // OSM Lenin Mausoleum (replaced by the planned detailed landmark).
  { cx: 163.0, cz: 228.0, halfU: 22, halfV: 18, ang: 42 * D, noCollision: true },
  // OSM Lobnoye Mesto (small stone platform; detailed landmark planned by south module).
  { cx: 325.3, cz: 286.9, halfU: 8, halfV: 9.5, ang: 34 * D, noCollision: true },
  // Two unlabelled 4 m style-5 OSM boxes hugging the Kremlin wall outside the
  // relation hull: their arched facade strips render as a stray arcade in front
  // of the detailed wall. Their real structures belong to the Kremlin model.
  { cx: 108.9, cz: 188.7, halfU: 8.6, halfV: 42.2, ang: 131 * D, noCollision: true },
  { cx: 212.6, cz: 277.7, halfU: 8.6, halfV: 42.2, ang: 131 * D, noCollision: true },
  // OSM buildings 231 + 232 (Средние торговые ряды) on the east side of Red Square:
  // a 203 x 127 m trapezoid (principal axis ~70 deg from +x). Replaced by the detailed
  // middleRows landmark; OSM colliders stay (no noCollision flag).
  { cx: 415.2, cz: 275.7, halfU: 102, halfV: 64, ang: 70.2 * D },
  // OSM Манеж (tile -1_0 #217, 176 x 54 m, h=24): replaced by the detailed neoclassical Manege.
  { cx: -311.25, cz: 259.725, halfU: 89.5, halfV: 28.5, ang: -74.27 * D },
  // OSM building 198 in tile 0_0: a 144 m x 4.4 m style-0 slab created from the
  // Red Square relation (1577673) boundary; it renders as a bogus cream arcade
  // right in front of the Kremlin wall. Pedestrian square, so no collider.
  { cx: 194.75, cz: 311.25, halfU: 3.4, halfV: 73.5, ang: 136 * D, noCollision: true },
  // OSM Four Seasons Hotel Moscow (tile 0_-1 #235, 86 x 184 m, h=52.2) + its small
  // annex #211: replaced by the detailed hotelMoskva landmark with its own collider.
  { cx: 42.99, cz: -183.78, halfU: 92, halfV: 43, ang: 90 * D, noCollision: true },
  // OSM Торговый комплекс «Охотный ряд» (tile -1_-1 #527 + 3 low surface kiosks):
  // an underground mall that was extruded to a 46 m glass tower; replaced by the
  // low glazed dome pavilion okhotnyRyad (own circular collider in collision.ts).
  { cx: -134.1, cz: -36.5, halfU: 73.1, halfV: 71.7, ang: -57.6 * D, noCollision: true },
  // ---- Moscow City OSM towers outside the old r=270 exclusion circle: replaced by the
  // detailed moscowCity module (own colliders in MOSCOW_CITY_COLLIDERS) so no OSM box
  // remains next to the high-poly tower. Boxes are tight around each OSM footprint.
  { cx: -5186, cz: 640, halfU: 44, halfV: 42, ang: 0, noCollision: true },   // ОКО Северная башня (245 m)
  { cx: -5211, cz: 713, halfU: 28, halfV: 32, ang: 0, noCollision: true },   // ОКО Южная башня (354 m)
  { cx: -5234, cz: 516, halfU: 26, halfV: 36, ang: 0, noCollision: true },   // Neva Towers 1 (302 m)
  { cx: -5213, cz: 439, halfU: 72, halfV: 60, ang: 0, noCollision: true },   // Neva Towers 2 podium (254 m)
  { cx: -5176, cz: 777, halfU: 56, halfV: 48, ang: 0, noCollision: true },   // Евразия (309 m)
  { cx: -5042, cz: 983, halfU: 59, halfV: 41, ang: 0, noCollision: true },   // Башня на набережной (268 m)
  { cx: -5305, cz: 430, halfU: 32, halfV: 97, ang: 0, noCollision: true },   // Северная башня (108 m)
  { cx: -4451, cz: 1056, halfU: 30, halfV: 30, ang: 0, noCollision: true },  // Башня 2000 (105 m)
  { cx: -5179, cz: 286, halfU: 27, halfV: 27, ang: 0, noCollision: true },   // СЗ башня (308 m)
  { cx: -5106, cz: 328, halfU: 20, halfV: 25, ang: 0, noCollision: true },   // СЗ башня (267 m)
];

/**
 * World-metre outer ring of OSM relation 1577673 (Red Square, place=square,
 * highway=pedestrian, surface=sett), as ingested into tile 0_0 green polygon #254.
 * Used to drop the bogus green/grass rendering of the square until the paving
 * module paints it; source of truth remains OSM relation 1577673.
 */
export const RED_SQUARE_PAVING_WORLD: Vec2[] = [
  [31.5,153.7], [122.6,236.5], [138.7,251.6], [139.9,250.3], [141.0,249.1], [148.2,255.7],
  [147.1,256.9], [146.2,257.8], [245.0,360.7], [246.0,361.8], [246.8,360.9], [248.1,359.5],
  [249.4,358.1], [250.7,356.7], [251.8,355.4], [251.5,355.1], [252.7,353.8], [254.1,355.1],
  [253.8,355.4], [254.8,356.2], [255.7,355.2], [256.0,355.6], [256.2,355.3], [256.8,354.7],
  [257.0,354.4], [257.6,353.9], [257.8,353.6], [258.3,353.0], [258.6,352.7], [259.1,352.2],
  [259.4,351.9], [259.9,351.3], [260.2,351.0], [259.9,350.7], [261.1,349.4], [261.5,341.2],
  [254.8,335.4], [253.3,334.1], [251.8,332.8], [236.9,319.9], [235.6,318.8], [234.4,317.7],
  [233.0,316.6], [235.9,313.3], [173.8,259.8], [172.8,258.9], [171.7,258.0], [167.1,254.0],
  [138.7,228.7], [138.3,229.2], [135.1,226.4], [133.9,225.4], [132.5,224.2], [69.7,170.1],
  [68.4,168.9], [67.1,167.8], [63.9,165.1], [66.2,162.5], [51.4,149.5], [50.1,148.3],
  [48.7,147.1], [42.3,141.5], [38.5,145.2], [38.3,145.5], [39.0,146.1], [37.9,147.2],
  [31.5,153.7],
];

/** Circles around curated landmarks: the detailed original model replaces the plain OSM extrusion. */
export const EXCLUSION_CIRCLES: ExclusionCircle[] = [
  { lat: 55.75253, lon: 37.62314, r: 62 }, // Saint Basil's
  { lat: 55.74452, lon: 37.60551, r: 90 }, // Christ the Saviour
  { lat: 55.76013, lon: 37.61861, r: 85 }, // Bolshoi
  { lat: 55.70306, lon: 37.53056, r: 210 }, // MSU
  { lat: 55.74950, lon: 37.53899, r: 270 }, // Moscow City
  { lat: 55.826276, lon: 37.637609, r: 95 }, // VDNKh arch
  { lat: 55.81972, lon: 37.61167, r: 55 }, // Ostankino Tower
  { lat: 55.71574, lon: 37.55377, r: 195 }, // Luzhniki
  { lat: 55.75164, lon: 37.56615, r: 90 },
  { lat: 55.74722, lon: 37.64278, r: 90 },
  { lat: 55.75889, lon: 37.58056, r: 85 },
  { lat: 55.77389, lon: 37.65111, r: 85 },
  { lat: 55.74583, lon: 37.58417, r: 90 },
  { lat: 55.769393, lon: 37.649534, r: 85 },
  // Zaryadye + Varvarka built ensemble (detailed module src/world/zaryadyeVarvarka.ts)
  { lat: 55.751191, lon: 37.631110, r: 70 }, // Концертный зал «Зарядье» (OSM #181)
  { lat: 55.751477, lon: 37.627011, r: 32 }, // Медиацентр «Зарядье» (OSM #141)
  { lat: 55.750145, lon: 37.630891, r: 18 }, // Церковь Зачатия Анны (OSM #147)
  { lat: 55.752287, lon: 37.626851, r: 18 }, // Старый Английский двор (OSM #222)
  { lat: 55.752752, lon: 37.629058, r: 16 }, // Палаты бояр Романовых (OSM #229)
  { lat: 55.752309, lon: 37.625915, r: 15 }, // Храм Варвары Великомученицы (OSM #223)
  { lat: 55.752408, lon: 37.628755, r: 22 }, // Собор Знамения (OSM #224)
  { lat: 55.752656, lon: 37.628630, r: 14 }, // Братский корпус Знаменского монастыря (OSM #227)
  { lat: 55.752494, lon: 37.627267, r: 16 }, // Храм Максима Блаженного (OSM #225)
  { lat: 55.752605, lon: 37.630590, r: 18 }, // Церковь Георгия Победоносца (OSM #226)
  { lat: 55.753233, lon: 37.632253, r: 16 }, // Церковь Рождества Иоанна Предтечи (OSM #228)
  // Kitay-Gorod built fabric (detailed module src/world/kitayGorod.ts)
  { lat: 55.753628, lon: 37.625993, r: 45 }, // Гостиный двор (OSM #34)
  { lat: 55.753770, lon: 37.629241, r: 20 }, // Храм Николы «Красный звон» (OSM #126)
  { lat: 55.754057, lon: 37.631485, r: 22 }, // Церковь Троицы в Никитниках (OSM #21)
  { lat: 55.755471, lon: 37.619203, r: 21 }, // Kazan Cathedral
  { lat: 55.755646, lon: 37.617997, r: 23 }, // Resurrection Gates
  { lat: 55.755721, lon: 37.617903, r: 8 }, // Iberian Chapel
  { lat: 55.753706, lon: 37.614834, r: 12 }, // OSM Romanov Obelisk placeholder (replaced by src/world/alexanderGarden.ts)
];

/** Convex hull of OSM relation 1360641 (Moscow Kremlin), [lat, lon]. Excludes the OSM buildings inside. */
export const KREMLIN_HULL: [number, number][] = [
  [55.748027, 37.613601], [55.748904, 37.612378], [55.752520, 37.614288], [55.755205, 37.616485],
  [55.752591, 37.621603], [55.749727, 37.623267], [55.748027, 37.613601],
];

export function landmarkByKind(kind: string): LandmarkDef | undefined { return LANDMARKS.find(l => l.kind === kind); }

// Pre-projected world exclusion data for fast per-building tests in the tile builder.
import { latLonToWorld } from '../geo/coords';
export const EXCLUSION_CIRCLES_WORLD = EXCLUSION_CIRCLES.map(c => { const [x, z] = latLonToWorld(c.lat, c.lon); return { x, z, r: c.r }; });
export const KREMLIN_HULL_WORLD: Vec2[] = KREMLIN_HULL.map(([lat, lon]) => latLonToWorld(lat, lon));
export function pointInPoly2D(x: number, z: number, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
export function pointInExclusionBox(x: number, z: number, b: ExclusionBox): boolean {
  const dx = x - b.cx, dz = z - b.cz; const c = Math.cos(b.ang), s = Math.sin(b.ang);
  const u = dx * c + dz * s; const v = -dx * s + dz * c;
  return Math.abs(u) <= b.halfU && Math.abs(v) <= b.halfV;
}
/** Oriented footprint of the detailed State Historical Museum model (collision, not just exclusion). */
export const MUSEUM_FOOTPRINT_WORLD: Vec2[] = (() => {
  // Derived from the landmark entry and the model's measured footprint (69.4 x 86.1 m,
  // squeezed 0.75 horizontally in redSquareMuseum.ts to fit the OSM block).
  const hm = LANDMARKS.find(l => l.kind === 'historicalMuseum')!;
  const [cx, cz] = latLonToWorld(hm.lat, hm.lon);
  const h = hm.heading || 0, hw = 34.4 * 0.75, hd = 42.6 * 0.75;
  const local: [number, number][] = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  return local.map(([lx, lz]) => [cx + lx * Math.cos(h) + lz * Math.sin(h), cz - lx * Math.sin(h) + lz * Math.cos(h)] as Vec2);
})();

export function isLandmarkExcluded(x: number, z: number): boolean {
  for (const b of EXCLUSION_BOXES) if (pointInExclusionBox(x, z, b)) return true;
  for (const c of EXCLUSION_CIRCLES_WORLD) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return true; }
  return pointInPoly2D(x, z, KREMLIN_HULL_WORLD);
}
/**
 * True when any vertex of a footprint ring (tile-local coords + tile origin)
 * falls inside the Kremlin hull. Centroid-only tests leak boundary towers whose
 * cleaned-ring centroid sits a metre outside the hull (e.g. OSM Никольская башня
 * building 196, h=70.4, and its 8 m annex 153).
 */
export function isRingTouchingKremlinHull(ring: Vec2[], ox = 0, oz = 0): boolean {
  for (const p of ring) if (pointInPoly2D(ox + p[0], oz + p[1], KREMLIN_HULL_WORLD)) return true;
  return false;
}
/** Excluded OSM footprints that must not keep an invisible collider (replaced by nothing or by a landmark with its own collider). */
export function isLandmarkExcludedNoCollision(x: number, z: number): boolean {
  for (const b of EXCLUSION_BOXES) if (b.noCollision && pointInExclusionBox(x, z, b)) return true;
  return false;
}

function ringArea2D(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return Math.abs(a) * 0.5;
}
/** True if a tile-local green ring (with tile origin) is the mis-ingested Red Square paving polygon. */
export function isRedSquarePavingGreen(localRing: Vec2[], ox: number, oz: number): boolean {
  if (!localRing || localRing.length < 40) return false;
  if (ringArea2D(localRing) < 3000) return false;
  let cx = 0, cz = 0; for (const p of localRing) { cx += p[0]; cz += p[1]; } cx /= localRing.length; cz /= localRing.length;
  return pointInPoly2D(cx + ox, cz + oz, RED_SQUARE_PAVING_WORLD);
}

/**
 * Structured landmark colliders (world coordinates, x east / z south, metres).
 * The OSM footprints of the buildings listed in LANDMARK_COLLIDER_SKIP_NAMES are skipped by
 * CollisionWorld.addTile and replaced by these polygons, so buildings with passable arches
 * (Resurrection Gates) have accurate collision instead of an invisible solid block.
 */
export const LANDMARK_COLLIDER_SKIP_NAMES: ReadonlySet<string> = new Set(['Воскресенские ворота']);

export const LANDMARK_COLLIDERS: Vec2[][] = [
  // Resurrection Gates (anchor at the gatehouse bbox centre, heading 0.699 rad):
  // outer piers, central pier and low side wings. Both arch passages stay open.
  [[30.58, 20.20], [33.72, 17.56], [41.44, 26.75], [38.31, 29.39]],
  [[37.32, 14.54], [42.22, 10.42], [49.94, 19.60], [45.04, 23.72]],
  [[45.82, 7.39], [48.96, 4.76], [56.68, 13.94], [53.54, 16.58]],
  [[28.56, 25.56], [32.39, 22.34], [37.79, 28.77], [33.96, 31.99]],
  [[50.76, 6.90], [54.59, 3.68], [59.99, 10.11], [56.16, 13.33]],
  // Alexander Garden memorials (src/world/alexanderGarden.ts, tile -1_0):
  // Tomb of the Unknown Soldier wall (left/right), eternal-flame slab, Grotto «Ruins», Romanov Obelisk base.
  [[-75.29, 102.7], [-79.7, 112.34], [-80.7, 111.88], [-76.29, 102.24]],
  [[-78.38, 105.13], [-79.88, 108.4], [-83.15, 106.91], [-81.65, 103.63]],
  [[-115.89, 222.08], [-121.38, 234.08], [-126.11, 231.92], [-120.62, 219.92]],
  [[-156.9, 230.2], [-151.5, 230.2], [-151.5, 235.6], [-156.9, 235.6]],
  // Luzhniki Grand Sports Arena outer plinth (ellipse 288 x 244 m).
  [[-3831.20, 4454.50], [-3836.11, 4486.08], [-3850.49, 4515.50], [-3873.38, 4540.77], [-3903.20, 4560.16], [-3937.93, 4572.34], [-3975.20, 4576.50], [-4012.47, 4572.34], [-4047.20, 4560.16], [-4077.02, 4540.77], [-4099.91, 4515.50], [-4114.29, 4486.08], [-4119.20, 4454.50], [-4114.29, 4422.92], [-4099.91, 4393.50], [-4077.02, 4368.23], [-4047.20, 4348.84], [-4012.47, 4336.66], [-3975.20, 4332.50], [-3937.93, 4336.66], [-3903.20, 4348.84], [-3873.38, 4368.23], [-3850.49, 4393.50], [-3836.11, 4422.92]],
  // MSU main building (world centre -5427.48, 5864.43; heading 0): solid central tower,
  // portico/grand stairs, front and rear wings and rear central block as separate convex
  // footprints, so the building is solid while the esplanade and side avenues stay rideable.
  [[-5459.0, 5819.9], [-5395.9, 5819.9], [-5395.9, 5899.0], [-5459.0, 5899.0]], // central tower
  [[-5453.5, 5899.0], [-5401.5, 5899.0], [-5401.5, 5926.0], [-5453.5, 5926.0]], // portico + grand stairs
  [[-5397.0, 5846.4], [-5339.0, 5846.4], [-5339.0, 5981.4], [-5397.0, 5981.4]], // east front wing
  [[-5516.0, 5846.4], [-5458.0, 5846.4], [-5458.0, 5981.4], [-5516.0, 5981.4]], // west front wing
  [[-5396.5, 5739.4], [-5356.5, 5739.4], [-5356.5, 5833.9], [-5396.5, 5833.9]], // east rear wing
  [[-5498.5, 5739.4], [-5458.5, 5739.4], [-5458.5, 5833.9], [-5498.5, 5833.9]], // west rear wing
  [[-5452.0, 5784.4], [-5403.0, 5784.4], [-5403.0, 5819.4], [-5452.0, 5819.4]], // rear central block
  // Alexander Garden memorials (src/world/alexanderGarden.ts, tile -1_0):
  // Tomb of the Unknown Soldier wall (left/right), eternal-flame slab, Grotto «Ruins», Romanov Obelisk base.
  [[-75.29, 102.7], [-79.7, 112.34], [-80.7, 111.88], [-76.29, 102.24]],
  [[-78.38, 105.13], [-79.88, 108.4], [-83.15, 106.91], [-81.65, 103.63]],
  [[-115.89, 222.08], [-121.38, 234.08], [-126.11, 231.92], [-120.62, 219.92]],
  [[-156.9, 230.2], [-151.5, 230.2], [-151.5, 235.6], [-156.9, 235.6]],
];

export const LANDMARK_HEADING_DEG = 0;
export const DEG = D;