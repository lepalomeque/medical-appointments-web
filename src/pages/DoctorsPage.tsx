import { useEffect, useState, type FormEvent } from 'react';
import type { Api } from '../api';
import type { Doctor } from '../types';

interface Props {
  api: Api;
  isAdmin: boolean;
}

export function DoctorsPage({ api, isAdmin }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listDoctors().then(setDoctors, (err: Error) => setError(err.message));
  }, [api]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const created = await api.createDoctor({ fullName, specialty });
      setDoctors((list) => [...list, created].sort((a, b) => a.fullName.localeCompare(b.fullName)));
      setFullName('');
      setSpecialty('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el médico');
    }
  }

  return (
    <section>
      <h2>Médicos</h2>
      {error && <p role="alert" className="error">{error}</p>}
      <ul className="list">
        {doctors.length === 0 && <li className="muted">No hay médicos registrados.</li>}
        {doctors.map((d) => (
          <li key={d.id}>
            <strong>{d.fullName}</strong> <span className="muted">· {d.specialty}</span>
          </li>
        ))}
      </ul>

      {isAdmin && (
        <form className="card grid" onSubmit={handleCreate}>
          <h3>Nuevo médico</h3>
          <label>
            Nombre completo
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={3} />
          </label>
          <label>
            Especialidad
            <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} required minLength={3} />
          </label>
          <button type="submit">Registrar médico</button>
        </form>
      )}
    </section>
  );
}
