import type { LandmarkDef, PlaceDef, Vec2 } from '../types';

const D = Math.PI / 180;

/** Curated landmark positions. Geometry is an original stylised model (inferred), placed at measured coordinates. */
export const LANDMARKS: LandmarkDef[] = [
  { id: 'st-basil', kind: 'saintBasil', ru: 'Собор Василия Блаженного', en: "Saint Basil's Cathedral", lat: 55.75247, lon: 37.62316, heading: 0, seed: 1, blurb: 'Пряничные купола и шатёр над Красной площадью, 1561 год.', era: '1555–1561' },
  { id: 'kremlin', kind: 'kremlin', ru: 'Московский Кремль', en: 'Moscow Kremlin', lat: 55.75162, lon: 37.61812, heading: 0, seed: 2, blurb: 'Красные стены, башни и соборы на Боровицком холме.', era: 'XV–XIX века' },
  { id: 'gum', kind: 'gum', ru: 'ГУМ', en: 'GUM', lat: 55.75470, lon: 37.62144, heading: -Math.PI / 2, seed: 3, blurb: 'Главный универсальный магазин с длинной стеклянной галереей.', era: '1893' },
  { id: 'history-museum', kind: 'historicalMuseum', ru: 'Исторический музей', en: 'State Historical Museum', lat: 55.75532, lon: 37.61788, heading: Math.PI, seed: 4, blurb: 'Псевдорусский дворец у северного въезда на Красную площадь.', era: '1883' },
  { id: 'lenin-mausoleum', kind: 'leninMausoleum', ru: 'Мавзолей В. И. Ленина', en: "Lenin's Mausoleum", lat: 55.75378, lon: 37.61997, heading: 2.476, seed: 31, blurb: 'Чёрный лабрадор и красный гранит у Кремлёвской стены, 1930 год.', era: '1930' },
  { id: 'lobnoye-mesto', kind: 'lobnoyeMesto', ru: 'Лобное место', en: 'Lobnoye Mesto', lat: 55.75323, lon: 37.62250, heading: -0.635, seed: 32, blurb: 'Круглый белокаменный помост у собора Василия Блаженного.', era: 'XVI век' },
  { id: 'minin-pozharsky', kind: 'mininPozharsky', ru: 'Памятник Минину и Пожарскому', en: 'Monument to Minin and Pozharsky', lat: 55.75280, lon: 37.62262, heading: -2.304, seed: 33, blurb: 'Бронзовый монумент народным героям 1612 года, 1818 год.', era: '1818' },
  { id: 'christ-saviour', kind: 'christSaviour', ru: 'Храм Христа Спасителя', en: 'Cathedral of Christ the Saviour', lat: 55.74452, lon: 37.60551, heading: 0, seed: 5, blurb: 'Белый собор и золотой купол над Москвой-рекой.', era: '1997' },
  { id: 'bolshoi', kind: 'bolshoi', ru: 'Большой театр', en: 'Bolshoi Theatre', lat: 55.76013, lon: 37.61861, heading: 0, seed: 6, blurb: 'Колоннада, квадрига Аполлона и Театральная площадь.', era: '1825' },
  { id: 'msu', kind: 'msu', ru: 'Главное здание МГУ', en: 'Moscow State University', lat: 55.70306, lon: 37.53056, heading: 0, seed: 7, blurb: 'Сталинская высотка на Воробьёвых горах со шпилем в небо.', era: '1953' },
  { id: 'moscow-city', kind: 'moscowCity', ru: 'Москва-Сити', en: 'Moscow City', lat: 55.74950, lon: 37.53899, heading: 0, seed: 8, blurb: 'Стеклянный деловой кластер на Пресненской набережной.', era: '2000–наши дни' },
  { id: 'vdnkh', kind: 'vdnkh', ru: 'ВДНХ, главный вход', en: 'VDNKh Main Entrance', lat: 55.826276, lon: 37.637609, heading: 0, seed: 9, blurb: 'Триумфальная арка и сталинские павильоны Выставки достижений.', era: '1939' },
  { id: 'ostankino', kind: 'ostankino', ru: 'Останкинская башня', en: 'Ostankino Tower', lat: 55.81972, lon: 37.61167, heading: 0, seed: 10, blurb: '540-метровая телебашня — самый высокий силуэт города.', era: '1967' },
  { id: 'luzhniki', kind: 'luzhniki', ru: 'Большая спортивная арена «Лужники»', en: 'Luzhniki Stadium', lat: 55.71574, lon: 37.55377, heading: 0, seed: 11, blurb: 'Овальная арена и белое кольцо трибун в излучине реки.', era: '1956' },
  { id: 'seven-ukraina', kind: 'sevenSisters', ru: 'Гостиница «Украина»', en: 'Hotel Ukraina', lat: 55.75164, lon: 37.56615, heading: 0, seed: 21, scale: 0.95, blurb: 'Одна из семи сталинских высоток, на Кутузовском проспекте.', era: '1957' },
  { id: 'seven-kotelnicheskaya', kind: 'sevenSisters', ru: 'Котельническая набережная, 1/15', en: 'Kotelnicheskaya Embankment Building', lat: 55.74722, lon: 37.64278, heading: 0, seed: 22, scale: 0.92, blurb: 'Жилая высотка у стрелки Москвы-реки и Яузы.', era: '1952' },
  { id: 'seven-kudrinskaya', kind: 'sevenSisters', ru: 'Кудринская площадь, 1', en: 'Kudrinskaya Square Building', lat: 55.75889, lon: 37.58056, heading: 0, seed: 23, scale: 0.86, blurb: 'Жилая высотка на Садовом кольце.', era: '1954' },
  { id: 'seven-leningradskaya', kind: 'sevenSisters', ru: 'Гостиница «Ленинградская»', en: 'Hotel Leningradskaya', lat: 55.77389, lon: 37.65111, heading: 0, seed: 24, scale: 0.84, blurb: 'Высотка на Комсомольской площади.', era: '1954' },
  { id: 'seven-mid', kind: 'sevenSisters', ru: 'Здание МИД России', en: 'Ministry of Foreign Affairs', lat: 55.74583, lon: 37.58417, heading: 0, seed: 25, scale: 0.95, blurb: 'Дом-высотка со шпилем на Смоленской-Сенной площади.', era: '1953' },
  { id: 'seven-redgates', kind: 'sevenSisters', ru: 'Высотка на Красных Воротах', en: 'Red Gates Building', lat: 55.769393, lon: 37.649534, heading: 0, seed: 26, scale: 0.86, blurb: 'Административное здание у станции метро «Красные Ворота».', era: '1952' },
  { id: 'kazan-cathedral', kind: 'kazanCathedral', ru: 'Казанский собор', en: 'Kazan Cathedral', lat: 55.755471, lon: 37.619203, heading: -0.846, seed: 31, blurb: 'Воссозданный собор Казанской иконы Божией Матери на углу Красной площади и Никольской улицы.', era: '1630-е; 1993' },
  { id: 'resurrection-gates', kind: 'resurrectionGates', ru: 'Воскресенские ворота', en: 'Resurrection Gates', lat: 55.755666, lon: 37.618038, heading: 0.699, seed: 32, blurb: 'Двухарочные Иверские ворота Китайгородской стены с шатровыми башнями.', era: '1535; 1680; 1995' },
  { id: 'iberian-chapel', kind: 'iberianChapel', ru: 'Иверская часовня', en: 'Iberian Chapel', lat: 55.755721, lon: 37.617903, heading: 3.841, seed: 33, blurb: 'Часовня Иверской иконы Божией Матери у Воскресенских ворот.', era: 'кон. XVII в.; 1995' },
];

/** Real gateways for fly-to / teleport. Headings: 0 north, 90 east, 180 south, 270 west. */
export const START_PLACES: PlaceDef[] = [
  { id: 'red-square', ru: 'Красная площадь', en: 'Red Square', lat: 55.75373, lon: 37.62076, heading: 140, blurb: 'Сердце Москвы: Кремль слева, ГУМ справа, собор впереди.' },
  { id: 'zaryadye', ru: 'Зарядье', en: 'Zaryadye Park', lat: 55.75121, lon: 37.62895, heading: 260, blurb: 'Парк с парящим мостом и видом на Кремль.' },
  { id: 'bolshoi', ru: 'Театральная площадь', en: 'Theatre Square', lat: 55.76013, lon: 37.61861, heading: 170, blurb: 'Большой театр и фонтан у колоннады.' },
  { id: 'christ-saviour', ru: 'Храм Христа Спасителя', en: 'Christ the Saviour', lat: 55.74455, lon: 37.60551, heading: 20, blurb: 'Патриарший мост, белые стены и золотой купол.' },
  { id: 'arbat', ru: 'Арбат', en: 'Arbat', lat: 55.74940, lon: 37.59390, heading: 60, blurb: 'Пешеходная улица со старыми домами и фонарями.' },
  { id: 'patriarch', ru: 'Патриаршие пруды', en: "Patriarch's Ponds", lat: 55.76435, lon: 37.59187, heading: 120, blurb: 'Тихий пруд в центре города.' },
  { id: 'gorky', ru: 'Парк Горького', en: 'Gorky Park', lat: 55.72920, lon: 37.60080, heading: 300, blurb: 'Набережная, липы и простор для велосипеда.' },
  { id: 'luzhniki', ru: 'Лужники', en: 'Luzhniki', lat: 55.71574, lon: 37.55377, heading: 20, blurb: 'Стадион в петле Москвы-реки.' },
  { id: 'moscow-city', ru: 'Москва-Сити', en: 'Moscow City', lat: 55.74950, lon: 37.53899, heading: 20, blurb: 'Небоскрёбы над набережной.' },
  { id: 'msu', ru: 'МГУ', en: 'Moscow State University', lat: 55.70306, lon: 37.53056, heading: 20, blurb: 'Главное здание и смотровая площадка над Москвой.' },
  { id: 'vdnkh', ru: 'ВДНХ', en: 'VDNKh', lat: 55.82628, lon: 37.63761, heading: 0, blurb: 'Главная арка, аллеи и фонтаны.' },
  { id: 'ostankino', ru: 'Останкино', en: 'Ostankino', lat: 55.81972, lon: 37.61167, heading: 180, blurb: 'Телебашня и Останкинский парк.' },
  { id: 'sokolniki', ru: 'Сокольники', en: 'Sokolniki Park', lat: 55.79570, lon: 37.67530, heading: 270, blurb: 'Большой лесной парк в восточной части города.' },
];

export interface ExclusionCircle { lat: number; lon: number; r: number }

/** Circles around curated landmarks: the detailed original model replaces the plain OSM extrusion. */
export const EXCLUSION_CIRCLES: ExclusionCircle[] = [
  { lat: 55.75247, lon: 37.62316, r: 62 }, // Saint Basil's
  { lat: 55.75378, lon: 37.61997, r: 26 }, // Lenin's Mausoleum (replaces OSM extrusion)
  { lat: 55.75323, lon: 37.62250, r: 12 }, // Lobnoye Mesto (replaces OSM extrusion)
  { lat: 55.75470, lon: 37.62144, r: 155 }, // GUM
  { lat: 55.75532, lon: 37.61788, r: 88 }, // Historical Museum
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
  { lat: 55.755471, lon: 37.619203, r: 21 }, // Kazan Cathedral
  { lat: 55.755666, lon: 37.618038, r: 20 }, // Resurrection Gates
  { lat: 55.755721, lon: 37.617903, r: 8 }, // Iberian Chapel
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
export function isLandmarkExcluded(x: number, z: number): boolean {
  for (const c of EXCLUSION_CIRCLES_WORLD) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return true; }
  return pointInPoly2D(x, z, KREMLIN_HULL_WORLD);
}

/**
 * Structured landmark colliders (world coordinates, x east / z south, metres).
 * The OSM footprints of the buildings listed in LANDMARK_COLLIDER_SKIP_NAMES are skipped by
 * CollisionWorld.addTile and replaced by these polygons, so buildings with passable arches
 * (Resurrection Gates) have accurate collision instead of an invisible solid block.
 */
export const LANDMARK_COLLIDER_SKIP_NAMES: ReadonlySet<string> = new Set(['Воскресенские ворота']);

export const LANDMARK_COLLIDERS: Vec2[][] = [
  // Resurrection Gates: outer piers, central pier, low side wings (arch passages stay open)
  [[33.11, 18.08], [36.25, 15.44], [43.97, 24.63], [40.83, 27.26]],
  [[39.85, 12.42], [44.75, 8.30], [52.47, 17.48], [47.57, 21.60]],
  [[48.35, 5.27], [51.48, 2.63], [59.21, 11.82], [56.07, 14.46]],
  [[31.09, 23.44], [34.91, 20.22], [40.32, 26.65], [36.49, 29.87]],
  [[53.29, 4.78], [57.11, 1.56], [62.52, 7.99], [58.69, 11.21]],
];

export const LANDMARK_HEADING_DEG = 0;
export const DEG = D;