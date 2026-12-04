import { api, getApiErrorMessage } from './api';
import type { Role, SessionUser } from '../types/user';

const SESSION_KEY = 'carnicospro.session';

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string };

const isRole = (value: unknown): value is Role =>
  value === 'admin' || value === 'empleado' || value === 'cliente';

export const login = async (
  identifier: string,
  password: string,
): Promise<AuthResult> => {
  try {
    const user = await api.post<SessionUser>('/auth/login', { identifier, password });
    return { ok: true, user };
  } catch (error) {
    return { ok: false, error: getApiErrorMessage(error) };
  }
};

// La recuperación real se implementará en la sección de seguridad.
export const requestReset = (email: string): string => {
  console.info(`[DEMO] Recuperación de contraseña solicitada para ${email}`);
  return 'La recuperación de contraseña estará disponible próximamente.';
};

export const resetPassword = (
  email: string,
  code: string,
  newPassword: string,
): AuthResult => {
  if (!email.trim() || !code.trim() || !newPassword.trim()) {
    return { ok: false, error: 'Completa todos los campos para cambiar la contraseña.' };
  }

  return {
    ok: false,
    error: 'La recuperación de contraseña estará disponible próximamente.',
  };
};

export const listUsers = (): Promise<SessionUser[]> => api.get<SessionUser[]>('/users');

export interface EmployeeInput {
  username: string;
  email: string;
  password: string;
}

export const createEmployee = async (input: EmployeeInput): Promise<AuthResult> => {
  try {
    const user = await api.post<SessionUser>('/users', input);
    return { ok: true, user };
  } catch (error) {
    return { ok: false, error: getApiErrorMessage(error) };
  }
};

export const deleteUser = async (
  id: number,
  currentUserId: number,
): Promise<AuthResult | { ok: true }> => {
  if (id === currentUserId) {
    return { ok: false, error: 'No puedes eliminar tu propia cuenta activa.' };
  }

  try {
    await api.delete<{ ok: boolean }>(`/users/${id}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: getApiErrorMessage(error) };
  }
};

export const saveSession = (user: SessionUser): void => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

export const loadSession = (): SessionUser | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw) as Partial<SessionUser>;
    if (
      typeof data.id !== 'number' ||
      typeof data.username !== 'string' ||
      typeof data.email !== 'string' ||
      !isRole(data.role)
    ) {
      clearSession();
      return null;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      role: data.role,
    };
  } catch {
    return null;
  }
};

export const clearSession = (): void => {
  localStorage.removeItem(SESSION_KEY);
};
