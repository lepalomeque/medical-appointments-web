import { useMemo, useState } from 'react';
import { createApi } from './api';
import { AgendaPage } from './pages/AgendaPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { LoginPage } from './pages/LoginPage';
import { PatientsPage } from './pages/PatientsPage';
import type { Session } from './types';

const STORAGE_KEY = 'citas.session';
type Tab = 'agenda' | 'patients' | 'doctors';

const roleLabel = { admin: 'Administrador', receptionist: 'Recepción', doctor: 'Médico' } as const;

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [tab, setTab] = useState<Tab>('agenda');

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  // El cliente lee el token guardado en cada petición, así no hay que recrearlo al iniciar o cerrar sesión
  const api = useMemo(() => createApi(() => loadSession()?.token ?? null, logout), []);

  function login(s: Session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    setSession(s);
    setTab('agenda');
  }

  if (!session) return <LoginPage api={api} onLogin={login} />;

  const canManage = session.role === 'admin' || session.role === 'receptionist';
  const tabs: [Tab, string][] = [
    ['agenda', 'Agenda'],
    ['patients', 'Pacientes'],
    ['doctors', 'Médicos'],
  ];

  return (
    <div className="layout">
      <header>
        <strong>Citas médicas</strong>
        <nav>
          {tabs.map(([id, label]) => (
            <button key={id} type="button" className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
        <span className="muted">
          {session.email} · {roleLabel[session.role]}
        </span>
        <button type="button" className="secondary" onClick={logout}>
          Salir
        </button>
      </header>
      <main>
        {tab === 'agenda' && <AgendaPage api={api} canSchedule={canManage} />}
        {tab === 'patients' && <PatientsPage api={api} canEdit={canManage} />}
        {tab === 'doctors' && <DoctorsPage api={api} isAdmin={session.role === 'admin'} />}
      </main>
    </div>
  );
}
