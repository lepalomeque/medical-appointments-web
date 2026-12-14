import { useEffect, useState, type FormEvent } from 'react';
import type { Api } from '../api';
import { addDays, formatTime, toDateInput, toIsoWithOffset } from '../dates';
import type { Appointment, AppointmentStatus, Doctor, Patient } from '../types';

interface Props {
  api: Api;
  canSchedule: boolean;
}

const statusLabel: Record<AppointmentStatus, string> = {
  scheduled: 'Agendada',
  completed: 'Atendida',
  cancelled: 'Cancelada',
};

/** Citas del día local completo, de medianoche a medianoche, con la zona horaria del navegador. */
function fetchDay(api: Api, day: string) {
  return api.listAppointments(toIsoWithOffset(day, '00:00'), toIsoWithOffset(addDays(day, 1), '00:00'));
}

export function AgendaPage({ api, canSchedule }: Props) {
  const [day, setDay] = useState(() => toDateInput(new Date()));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [form, setForm] = useState({ patientId: '', doctorId: '', time: '09:00', durationMinutes: '30', reason: '' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDay(api, day).then(setAppointments, (err: Error) => setError(err.message));
  }, [api, day]);

  useEffect(() => {
    if (!canSchedule) return;
    Promise.all([api.listPatients(), api.listDoctors()]).then(
      ([p, d]) => {
        setPatients(p);
        setDoctors(d);
      },
      (err: Error) => setError(err.message),
    );
  }, [api, canSchedule]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.createAppointment({
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        startsAt: toIsoWithOffset(day, form.time),
        durationMinutes: Number(form.durationMinutes),
        reason: form.reason,
      });
      setForm({ ...form, reason: '' });
      setAppointments(await fetchDay(api, day));
    } catch (err) {
      // La API responde 409 si el médico ya tiene una cita en ese horario y 422 si es en el pasado
      setError(err instanceof Error ? err.message : 'No se pudo agendar la cita');
    }
  }

  async function changeStatus(id: number, status: 'completed' | 'cancelled') {
    setError(null);
    try {
      const updated = await api.setAppointmentStatus(id, status);
      setAppointments((list) => list.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar la cita');
    }
  }

  return (
    <section>
      <h2>Agenda</h2>
      <div className="toolbar">
        <button type="button" onClick={() => setDay(addDays(day, -1))} aria-label="Día anterior">
          ◀
        </button>
        <input type="date" aria-label="Día" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
        <button type="button" onClick={() => setDay(addDays(day, 1))} aria-label="Día siguiente">
          ▶
        </button>
        <button type="button" className="secondary" onClick={() => setDay(toDateInput(new Date()))}>
          Hoy
        </button>
      </div>

      {error && <p role="alert" className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Hora</th>
            <th>Paciente</th>
            <th>Médico</th>
            <th>Motivo</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {appointments.length === 0 && (
            <tr>
              <td colSpan={6} className="muted">Sin citas para este día.</td>
            </tr>
          )}
          {appointments.map((a) => (
            <tr key={a.id}>
              <td>
                {formatTime(a.startsAt)} <span className="muted">({a.durationMinutes} min)</span>
              </td>
              <td>{a.patientName}</td>
              <td>{a.doctorName}</td>
              <td>{a.reason}</td>
              <td>
                <span className={`badge ${a.status}`}>{statusLabel[a.status]}</span>
              </td>
              <td className="actions">
                {a.status === 'scheduled' && (
                  <>
                    <button type="button" onClick={() => changeStatus(a.id, 'completed')}>
                      Atendida
                    </button>
                    <button type="button" className="danger" onClick={() => changeStatus(a.id, 'cancelled')}>
                      Cancelar
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {canSchedule && (
        <form className="card grid" onSubmit={handleCreate}>
          <h3>Nueva cita para el {day}</h3>
          <label>
            Paciente
            <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
              <option value="">Selecciona…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.lastName}, {p.firstName} ({p.documentId})
                </option>
              ))}
            </select>
          </label>
          <label>
            Médico
            <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} required>
              <option value="">Selecciona…</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} · {d.specialty}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hora
            <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          </label>
          <label>
            Duración (min)
            <input
              type="number"
              min={10}
              max={120}
              step={5}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              required
            />
          </label>
          <label className="wide">
            Motivo
            <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required minLength={3} />
          </label>
          <button type="submit">Agendar cita</button>
        </form>
      )}
    </section>
  );
}
