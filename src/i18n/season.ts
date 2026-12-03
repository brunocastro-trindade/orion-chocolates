export type Season = "pascoa" | "halloween" | "natal";

/** Domingo de Páscoa (calendário gregoriano, algoritmo de Meeus/Jones/Butcher). */
function easterSunday(year: number): Date {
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

/**
 * Evento sazonal ativo na data informada, ou null fora dos períodos:
 * - Páscoa: da Quarta-feira de Cinzas (46 dias antes) até o Domingo de Páscoa
 * - Halloween: 1 a 31 de outubro
 * - Natal: 1 de novembro a 25 de dezembro
 */
export function getCurrentSeason(date: Date = new Date()): Season | null {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const year = today.getFullYear();

  const easter = easterSunday(year);
  const lentStart = new Date(year, easter.getMonth(), easter.getDate() - 46);
  if (today >= lentStart && today <= easter) return "pascoa";

  const month = today.getMonth(); // 0 = janeiro
  if (month === 9) return "halloween";
  if (month === 10 || (month === 11 && today.getDate() <= 25)) return "natal";

  return null;
}
