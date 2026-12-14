const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local en formato YYYY-MM-DD (el que usan los <input type="date">). */
export function toDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Une la fecha y la hora elegidas en el formulario en un ISO 8601 con la zona horaria local,
 * por ejemplo "2026-12-15T09:30:00-05:00", que es lo que espera la API.
 */
export function toIsoWithOffset(date: string, time: string): string {
  const local = new Date(`${date}T${time}:00`);
  const offset = -local.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  return `${date}T${time}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** Hora local HH:MM de una fecha ISO. */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Suma días a una fecha YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toDateInput(d);
}
