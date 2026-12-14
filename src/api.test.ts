import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, createApi } from './api';

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('cliente de la API', () => {
  it('envía el token y el cuerpo en JSON', async () => {
    const fetchMock = mockFetch(201, { id: 1 });
    const api = createApi(() => 'abc');

    await api.createDoctor({ fullName: 'Dra. Ana Torres', specialty: 'Pediatría' });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:3000/api/doctors');
    expect(init.method).toBe('POST');
    expect(init.headers.get('Authorization')).toBe('Bearer abc');
    expect(init.headers.get('Content-Type')).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ fullName: 'Dra. Ana Torres', specialty: 'Pediatría' });
  });

  it('codifica el rango de la agenda en la URL', async () => {
    const fetchMock = mockFetch(200, []);
    await createApi(() => 'abc').listAppointments('2026-12-15T00:00:00+01:00', '2026-12-16T00:00:00+01:00');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:3000/api/appointments?from=2026-12-15T00%3A00%3A00%2B01%3A00&to=2026-12-16T00%3A00%3A00%2B01%3A00',
    );
  });

  it('convierte las respuestas de error en ApiError con el mensaje de la API', async () => {
    mockFetch(409, { error: 'El médico ya tiene una cita en ese horario' });
    const promise = createApi(() => 'abc').createAppointment({
      patientId: 1,
      doctorId: 1,
      startsAt: '2026-12-15T09:00:00-05:00',
      durationMinutes: 30,
      reason: 'Control',
    });
    await expect(promise).rejects.toBeInstanceOf(ApiError);
    await expect(promise).rejects.toMatchObject({ status: 409, message: 'El médico ya tiene una cita en ese horario' });
  });

  it('cierra la sesión si la API responde 401 con un token', async () => {
    mockFetch(401, { error: 'Token inválido' });
    const onUnauthorized = vi.fn();
    await expect(createApi(() => 'caducado', onUnauthorized).listDoctors()).rejects.toThrow('Token inválido');
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });
});
