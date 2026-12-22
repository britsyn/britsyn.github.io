import type { LandmarkDef, PlaceDef, Vec2 } from '../types';

const D = Math.PI / 180;

/** Curated landmark positions. Geometry is an original stylised model (inferred), placed at measured coordinates. */
export const LANDMARKS: LandmarkDef[] = [
  { id: 'st-basil', kind: 'saintBasil', ru: 'Собор Василия Блаженного', en: "Saint Basil's Cathedral", lat: 55.75253, lon: 37.62314, heading: -0.2787, seed: 1, blurb: 'Пряничные купола и шатёр над Красной площадью, 1561 год.', era: '1555–1561' },
  { id: 'kremlin', kind: 'kremlin', ru: 'Московский Кремль', en: 'Moscow Kremlin', lat: 55.75162, lon: 37.61812, heading: 0, seed: 2, blurb: 'Красные стены, башни и соборы на Боровицком холме.', era: 'XV–XIX века' },
  { id: 'gum', kind: 'gum', ru: 'ГУМ', en: 'GUM', lat: 55.754515, lon: 37.621088, heading: -42 * D, seed: 3, blurb: 'Главный универсальный магазин с длинной стеклянной галереей.', era: '1893' },
  { id: 'history-museum', kind: 'historicalMuseum', ru: 'Исторический музей', en: 'State Historical Museum', lat: 55.75526, lon: 37.61794, heading: 0.628, seed: 4, blurb: 'Псевдорусский дворец у северного въезда на Красную площадь.', era: '1883' },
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
  const [cx, cz] = latLonToWorld(55.75526, 37.61794);
  const h = 0.628, hw = 34.4, hd = 42.6;
  const local: [number, number][] = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  return local.map(([lx, lz]) => [cx + lx * Math.cos(h) + lz * Math.sin(h), cz - lx * Math.sin(h) + lz * Math.cos(h)] as Vec2);
})();

export function isLandmarkExcluded(x: number, z: number): boolean {
  for (const b of EXCLUSION_BOXES) if (pointInExclusionBox(x, z, b)) return true;
  for (const c of EXCLUSION_CIRCLES_WORLD) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return true; }
  return pointInPoly2D(x, z, KREMLIN_HULL_WORLD);
}
/** Excluded OSM footprints that must not keep an invisible collider (replaced by nothing or by a landmark with its own collider). */
export function isLandmarkExcludedNoCollision(x: number, z: number): boolean {
  for (const b of EXCLUSION_BOXES) if (b.noCollision && pointInExclusionBox(x, z, b)) return true;
  return false;
}

export const LANDMARK_HEADING_DEG = 0;
export const DEG = D;