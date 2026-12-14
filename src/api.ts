import type { Appointment, AppointmentStatus, Doctor, NewAppointment, NewPatient, Patient, Role } from './types';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Cliente HTTP mínimo: añade el token, serializa JSON y convierte los errores de la API en ApiError. */
export function createApi(getToken: () => string | null, onUnauthorized: () => void = () => {}) {
  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    if (init.body) headers.set('Content-Type', 'application/json');
    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const res = await fetch(`${API_URL}${path}`, { ...init, headers });
    const body = res.status === 204 ? null : await res.json().catch(() => null);

    if (!res.ok) {
      if (res.status === 401 && token) onUnauthorized();
      throw new ApiError(res.status, body?.error ?? `Error ${res.status}`);
    }
    return body as T;
  }

  const post = <T>(path: string, data: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(data) });

  return {
    login: (email: string, password: string) =>
      post<{ token: string; role: Role }>('/api/auth/login', { email, password }),

    listPatients: (search = '') =>
      request<Patient[]>(`/api/patients${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    createPatient: (data: NewPatient) => post<Patient>('/api/patients', data),

    listDoctors: () => request<Doctor[]>('/api/doctors'),
    createDoctor: (data: { fullName: string; specialty: string }) => post<Doctor>('/api/doctors', data),

    /** Citas entre dos instantes ISO con zona horaria (el día local del usuario). */
    listAppointments: (from: string, to: string) =>
      request<Appointment[]>(`/api/appointments?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
    createAppointment: (data: NewAppointment) => post<Appointment>('/api/appointments', data),
    setAppointmentStatus: (id: number, status: Exclude<AppointmentStatus, 'scheduled'>) =>
      request<Appointment>(`/api/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  };
}

export type Api = ReturnType<typeof createApi>;
