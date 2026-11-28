import type { Palette } from "./colors";
import type { FontId } from "./fonts";
import type { BgStyle } from "./types";

export type Skin = {
  id: string;
  name: string;
  emoji: string;
  /** texto do selo da data (elementos com role "season") */
  seal: string;
  font: FontId;
  palettes: { name: string; colors: Palette }[];
  /** emojis de decoração: [char, x, y, escala] */
  decor: [string, number, number, number][];
  bg: BgStyle;
  /** próxima ocorrência da data a partir de `from` */
  nextDate: ((from: Date) => Date) | null;
};

const fixed = (month: number, day: number) => (from: Date) => {
  const d = new Date(from.getFullYear(), month - 1, day);
  return d < startOfDay(from, -3) ? new Date(from.getFullYear() + 1, month - 1, day) : d;
};

/** n-ésimo dia da semana (0=domingo) de um mês */
function nthWeekday(year: number, month: number, weekday: number, n: number) {
  const first = new Date(year, month - 1, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return new Date(year, month - 1, 1 + offset + (n - 1) * 7);
}
const nth = (month: number, weekday: number, n: number) => (from: Date) => {
  const d = nthWeekday(from.getFullYear(), month, weekday, n);
  return d < startOfDay(from, -3) ? nthWeekday(from.getFullYear() + 1, month, weekday, n) : d;
};

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher) */
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Black Friday = sexta depois da 4ª quinta de novembro */
function blackFriday(year: number) {
  const thanksgiving = nthWeekday(year, 11, 4, 4);
  return new Date(year, 10, thanksgiving.getDate() + 1);
}

function startOfDay(d: Date, addDays = 0) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + addDays);
}

export const SKINS: Skin[] = [
  {
    id: "padrao",
    name: "Dia a dia",
    emoji: "⭐",
    seal: "OFERTA ESPECIAL",
    font: "sora",
    bg: "gradient",
    nextDate: null,
    decor: [],
    palettes: [
      { name: "Vibrante", colors: { primary: "#FF2D6F", secondary: "#1B1530", accent: "#FFD23F", dark: "#120E1F", light: "#FFFFFF" } },
      { name: "Azul", colors: { primary: "#2563EB", secondary: "#0F172A", accent: "#FACC15", dark: "#0B1220", light: "#FFFFFF" } },
      { name: "Verde", colors: { primary: "#16A34A", secondary: "#052E16", accent: "#FDE047", dark: "#06200F", light: "#FFFFFF" } },
      { name: "Laranja", colors: { primary: "#F97316", secondary: "#1C1917", accent: "#FEF08A", dark: "#1C1917", light: "#FFFFFF" } },
    ],
  },
  {
    id: "black-friday",
    name: "Black Friday",
    emoji: "🖤",
    seal: "BLACK FRIDAY",
    font: "unbounded",
    bg: "dark",
    nextDate: (from) => {
      const d = blackFriday(from.getFullYear());
      return d < startOfDay(from, -4) ? blackFriday(from.getFullYear() + 1) : d;
    },
    decor: [
      ["⚡", 0.12, 0.08, 0.9],
      ["🔥", 0.9, 0.3, 0.8],
    ],
    palettes: [
      { name: "Preto & amarelo", colors: { primary: "#FFD400", secondary: "#000000", accent: "#FFD400", dark: "#000000", light: "#FFFFFF" } },
      { name: "Preto & laranja", colors: { primary: "#FF5F00", secondary: "#0A0A0A", accent: "#FF8A3D", dark: "#000000", light: "#FFFFFF" } },
      { name: "Preto & neon", colors: { primary: "#39FF14", secondary: "#050505", accent: "#39FF14", dark: "#000000", light: "#FFFFFF" } },
      { name: "Preto & vermelho", colors: { primary: "#FF1E3C", secondary: "#000000", accent: "#FF1E3C", dark: "#000000", light: "#FFFFFF" } },
    ],
  },
  {
    id: "natal",
    name: "Natal",
    emoji: "🎄",
    seal: "ESPECIAL DE NATAL",
    font: "playfair",
    bg: "gradient",
    nextDate: fixed(12, 25),
    decor: [
      ["❄️", 0.1, 0.07, 0.8],
      ["✨", 0.9, 0.12, 0.7],
      ["🎁", 0.88, 0.9, 0.9],
    ],
    palettes: [
      { name: "Vermelho & verde", colors: { primary: "#C8102E", secondary: "#0B5D2A", accent: "#FFD166", dark: "#0E2015", light: "#FFFFFF" } },
      { name: "Vermelho & dourado", colors: { primary: "#B3001B", secondary: "#5C0010", accent: "#E6C36A", dark: "#1A0006", light: "#FFFFFF" } },
      { name: "Verde & dourado", colors: { primary: "#0B6E3A", secondary: "#063B20", accent: "#E9C46A", dark: "#03190D", light: "#FFFFFF" } },
      { name: "Natal azul", colors: { primary: "#1E40AF", secondary: "#0B1A45", accent: "#BFDBFE", dark: "#081233", light: "#FFFFFF" } },
    ],
  },
  {
    id: "maes",
    name: "Dia das Mães",
    emoji: "💐",
    seal: "DIA DAS MÃES",
    font: "playfair",
    bg: "gradient",
    nextDate: nth(5, 0, 2),
    decor: [
      ["💐", 0.12, 0.08, 0.9],
      ["🌸", 0.9, 0.14, 0.7],
    ],
    palettes: [
      { name: "Rosa", colors: { primary: "#E11D74", secondary: "#831843", accent: "#FBCFE8", dark: "#3B0A22", light: "#FFFFFF" } },
      { name: "Lilás", colors: { primary: "#7C3AED", secondary: "#4C1D95", accent: "#EDE9FE", dark: "#1E0B3D", light: "#FFFFFF" } },
      { name: "Nude & dourado", colors: { primary: "#B76E79", secondary: "#6B3A42", accent: "#F3D9B1", dark: "#2E1A1D", light: "#FFFFFF" } },
      { name: "Coral", colors: { primary: "#F25C54", secondary: "#9A2A24", accent: "#FFE5D9", dark: "#3A110E", light: "#FFFFFF" } },
    ],
  },
  {
    id: "namorados",
    name: "Dia dos Namorados",
    emoji: "❤️",
    seal: "DIA DOS NAMORADOS",
    font: "playfair",
    bg: "gradient",
    nextDate: fixed(6, 12),
    decor: [
      ["❤️", 0.1, 0.08, 0.8],
      ["💘", 0.9, 0.16, 0.8],
    ],
    palettes: [
      { name: "Paixão", colors: { primary: "#E0115F", secondary: "#7A0A33", accent: "#FFC2D4", dark: "#2B0614", light: "#FFFFFF" } },
      { name: "Vinho", colors: { primary: "#9F1239", secondary: "#4C0519", accent: "#FDA4AF", dark: "#22030B", light: "#FFFFFF" } },
      { name: "Preto & vermelho", colors: { primary: "#E11D48", secondary: "#0A0A0A", accent: "#FB7185", dark: "#000000", light: "#FFFFFF" } },
    ],
  },
  {
    id: "pais",
    name: "Dia dos Pais",
    emoji: "👔",
    seal: "DIA DOS PAIS",
    font: "grotesk",
    bg: "dark",
    nextDate: nth(8, 0, 2),
    decor: [["👔", 0.12, 0.08, 0.8]],
    palettes: [
      { name: "Marinho & dourado", colors: { primary: "#1E3A5F", secondary: "#0D1B2E", accent: "#D4A72C", dark: "#08111E", light: "#FFFFFF" } },
      { name: "Verde musgo", colors: { primary: "#3F5E3A", secondary: "#1F2E1C", accent: "#E0C38C", dark: "#11190F", light: "#FFFFFF" } },
      { name: "Preto & cobre", colors: { primary: "#B4643C", secondary: "#151515", accent: "#E8A87C", dark: "#0C0C0C", light: "#FFFFFF" } },
    ],
  },
  {
    id: "consumidor",
    name: "Dia do Consumidor",
    emoji: "🛍️",
    seal: "SEMANA DO CONSUMIDOR",
    font: "grotesk",
    bg: "gradient",
    nextDate: fixed(3, 15),
    decor: [
      ["🛍️", 0.12, 0.08, 0.8],
      ["💸", 0.9, 0.15, 0.7],
    ],
    palettes: [
      { name: "Azul & amarelo", colors: { primary: "#0047FF", secondary: "#001A66", accent: "#FFD000", dark: "#000F3D", light: "#FFFFFF" } },
      { name: "Roxo & limão", colors: { primary: "#6D28D9", secondary: "#2E1065", accent: "#D9F99D", dark: "#1A0840", light: "#FFFFFF" } },
      { name: "Laranja & azul", colors: { primary: "#FF7A00", secondary: "#0B2A5B", accent: "#FFE08A", dark: "#06183A", light: "#FFFFFF" } },
    ],
  },
  {
    id: "pascoa",
    name: "Páscoa",
    emoji: "🐰",
    seal: "ESPECIAL DE PÁSCOA",
    font: "fredoka",
    bg: "gradient",
    nextDate: (from) => {
      const d = easter(from.getFullYear());
      return d < startOfDay(from, -3) ? easter(from.getFullYear() + 1) : d;
    },
    decor: [
      ["🐰", 0.12, 0.08, 0.9],
      ["🥚", 0.9, 0.14, 0.7],
      ["🍫", 0.88, 0.9, 0.7],
    ],
    palettes: [
      { name: "Chocolate", colors: { primary: "#6B3E26", secondary: "#3B2014", accent: "#F6C28B", dark: "#21120B", light: "#FFFFFF" } },
      { name: "Pastel", colors: { primary: "#8B5CF6", secondary: "#EC4899", accent: "#FDE68A", dark: "#2E1A47", light: "#FFFFFF" } },
      { name: "Amarelo & lilás", colors: { primary: "#F59E0B", secondary: "#7C3AED", accent: "#FEF3C7", dark: "#2A1747", light: "#FFFFFF" } },
    ],
  },
  {
    id: "criancas",
    name: "Dia das Crianças",
    emoji: "🎈",
    seal: "DIA DAS CRIANÇAS",
    font: "fredoka",
    bg: "gradient",
    nextDate: fixed(10, 12),
    decor: [
      ["🎈", 0.1, 0.08, 0.9],
      ["⭐", 0.9, 0.13, 0.7],
      ["🧸", 0.88, 0.9, 0.8],
    ],
    palettes: [
      { name: "Arco-íris", colors: { primary: "#FF3D7F", secondary: "#3A86FF", accent: "#FFBE0B", dark: "#14213D", light: "#FFFFFF" } },
      { name: "Azul & amarelo", colors: { primary: "#1D9BF0", secondary: "#0B3C8C", accent: "#FFD60A", dark: "#0A1F44", light: "#FFFFFF" } },
      { name: "Roxo & laranja", colors: { primary: "#8338EC", secondary: "#FB5607", accent: "#FFBE0B", dark: "#240B4D", light: "#FFFFFF" } },
    ],
  },
];

export const SEASON_SKINS = SKINS.filter((s) => s.id !== "padrao");

export function getSkin(id: string | null | undefined): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}

export function daysUntil(d: Date, from = new Date()) {
  return Math.round((startOfDay(d).getTime() - startOfDay(from).getTime()) / 86400000);
}

/** Skins ordenadas pela proximidade da data (as "da vez" primeiro). */
export function upcomingSkins(from = new Date()) {
  return SEASON_SKINS.map((s) => {
    const date = s.nextDate!(from);
    return { skin: s, date, days: daysUntil(date, from) };
  }).sort((a, b) => a.days - b.days);
}

export function formatDateBR(d: Date) {
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}
