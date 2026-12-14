export type Role = 'admin' | 'receptionist' | 'doctor';

export interface Session {
  token: string;
  role: Role;
  email: string;
}

export interface Patient {
  id: number;
  documentId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  phone: string | null;
  email: string | null;
}

export type NewPatient = Omit<Patient, 'id' | 'phone' | 'email'> & { phone?: string; email?: string };

export interface Doctor {
  id: number;
  fullName: string;
  specialty: string;
  active: boolean;
}

export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  startsAt: string;
  durationMinutes: number;
  reason: string;
  status: AppointmentStatus;
}

export interface NewAppointment {
  patientId: number;
  doctorId: number;
  startsAt: string;
  durationMinutes: number;
  reason: string;
}
