import { useEffect, useState, type FormEvent } from 'react';
import type { Api } from '../api';
import type { NewPatient, Patient } from '../types';

interface Props {
  api: Api;
  canEdit: boolean;
}

const emptyForm = { documentId: '', firstName: '', lastName: '', birthDate: '', phone: '', email: '' };

export function PatientsPage({ api, canEdit }: Props) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function load(term: string) {
    return api.listPatients(term).then(setPatients, (err: Error) => setError(err.message));
  }

  useEffect(() => {
    api.listPatients('').then(setPatients, (err: Error) => setError(err.message));
  }, [api]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    // Los campos opcionales vacíos no se envían: la API valida el formato del correo
    const data: NewPatient = {
      documentId: form.documentId,
      firstName: form.firstName,
      lastName: form.lastName,
      birthDate: form.birthDate,
      ...(form.phone && { phone: form.phone }),
      ...(form.email && { email: form.email }),
    };
    try {
      const created = await api.createPatient(data);
      setMessage(`Paciente ${created.firstName} ${created.lastName} registrado`);
      setForm(emptyForm);
      await load(search);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el paciente');
    }
  }

  const field = (name: keyof typeof emptyForm) => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }),
  });

  return (
    <section>
      <h2>Pacientes</h2>
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          void load(search);
        }}
      >
        <input
          type="search"
          placeholder="Buscar por nombre o cédula"
          aria-label="Buscar paciente"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Buscar</button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <table>
        <thead>
          <tr>
            <th>Cédula</th>
            <th>Nombre</th>
            <th>Nacimiento</th>
            <th>Teléfono</th>
            <th>Correo</th>
          </tr>
        </thead>
        <tbody>
          {patients.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">No hay pacientes.</td>
            </tr>
          )}
          {patients.map((p) => (
            <tr key={p.id}>
              <td>{p.documentId}</td>
              <td>
                {p.lastName}, {p.firstName}
              </td>
              <td>{p.birthDate}</td>
              <td>{p.phone ?? '—'}</td>
              <td>{p.email ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {canEdit && (
        <form className="card grid" onSubmit={handleCreate}>
          <h3>Nuevo paciente</h3>
          <label>
            Cédula
            <input {...field('documentId')} required pattern="\d{10}" title="10 dígitos" />
          </label>
          <label>
            Nombres
            <input {...field('firstName')} required minLength={2} />
          </label>
          <label>
            Apellidos
            <input {...field('lastName')} required minLength={2} />
          </label>
          <label>
            Fecha de nacimiento
            <input type="date" {...field('birthDate')} required />
          </label>
          <label>
            Teléfono
            <input {...field('phone')} maxLength={20} />
          </label>
          <label>
            Correo
            <input type="email" {...field('email')} />
          </label>
          <button type="submit">Registrar paciente</button>
        </form>
      )}
    </section>
  );
}
