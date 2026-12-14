import { describe, expect, it } from 'vitest';
import { addDays, formatTime, toDateInput, toIsoWithOffset } from './dates';

describe('fechas', () => {
  it('formatea una fecha local como YYYY-MM-DD', () => {
    expect(toDateInput(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('suma y resta días cruzando meses y años', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('genera un ISO con la zona horaria local que representa el mismo instante', () => {
    const iso = toIsoWithOffset('2026-12-15', '09:30');
    expect(iso).toMatch(/^2026-12-15T09:30:00[+-]\d{2}:\d{2}$/);
    expect(new Date(iso).getTime()).toBe(new Date(2026, 11, 15, 9, 30).getTime());
  });

  it('muestra la hora local de una fecha ISO', () => {
    expect(formatTime(toIsoWithOffset('2026-12-15', '16:05'))).toBe('16:05');
  });
});
