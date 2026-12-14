import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const appointment = {
  id: 7,
  patientId: 1,
  patientName: 'María Pérez',
  doctorId: 2,
  doctorName: 'Dr. Luis Romero',
  startsAt: '2026-12-15T14:00:00.000Z',
  durationMinutes: 30,
  reason: 'Control anual',
  status: 'scheduled',
};

/** Simula la API respondiendo según el método y la ruta. */
function mockApi(routes: Record<string, (init?: RequestInit) => [number, unknown]>) {
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url).pathname;
    const key = `${init?.method ?? 'GET'} ${path}`;
    const handler = routes[key];
    if (!handler) throw new Error(`Ruta no simulada: ${key}`);
    const [status, body] = handler(init);
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('App', () => {
  it('muestra el error de la API si las credenciales son incorrectas', async () => {
    mockApi({ 'POST /api/auth/login': () => [401, { error: 'Credenciales incorrectas' }] });
    render(<App />);

    await userEvent.type(screen.getByLabelText('Correo'), 'admin@clinica.test');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales incorrectas');
  });

  it('inicia sesión, muestra la agenda del día y cancela una cita', async () => {
    mockApi({
      'POST /api/auth/login': () => [200, { token: 't0k3n', role: 'receptionist' }],
      'GET /api/appointments': () => [200, [appointment]],
      'GET /api/patients': () => [200, []],
      'GET /api/doctors': () => [200, []],
      'PATCH /api/appointments/7/status': (init) => [200, { ...appointment, ...JSON.parse(String(init?.body)) }],
    });
    render(<App />);

    await userEvent.type(screen.getByLabelText('Correo'), 'recepcion@clinica.test');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Recepcion123');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('María Pérez')).toBeInTheDocument();
    expect(screen.getByText('Agendada')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('citas.session')!)).toMatchObject({ token: 't0k3n', role: 'receptionist' });

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(await screen.findByText('Cancelada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
  });

  it('un médico ve su agenda pero no el formulario para agendar', async () => {
    localStorage.setItem('citas.session', JSON.stringify({ token: 't', role: 'doctor', email: 'medico@clinica.test' }));
    mockApi({ 'GET /api/appointments': () => [200, [appointment]] });
    render(<App />);

    expect(await screen.findByText('María Pérez')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Agendar cita' })).not.toBeInTheDocument();
  });
});
