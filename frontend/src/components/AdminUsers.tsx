import React, { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { createEmployee, deleteUser, listUsers } from '../services/auth';
import {
  PASSWORD_RULE_MESSAGE,
  PASSWORD_RULES,
  isPasswordAllowed,
  passwordChecks,
  passwordStrength,
} from '../services/passwordStrength';
import type { SessionUser } from '../types/user';

interface AdminUsersProps {
  currentUserId: number;
}

interface FormState {
  username: string;
  email: string;
  password: string;
  confirm: string;
}

const STRENGTH_LABEL = {
  debil: 'Débil',
  intermedio: 'Intermedia',
  fuerte: 'Fuerte',
} as const;

const EMPTY_FORM: FormState = {
  username: '',
  email: '',
  password: '',
  confirm: '',
};

export const AdminUsers: React.FC<AdminUsersProps> = ({ currentUserId }) => {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const refreshUsers = useCallback(async () => {
    try {
      const data = await listUsers();
      // Este panel gestiona cuentas internas; los clientes se registran solos.
      setUsers(data.filter((user) => user.role !== 'cliente'));
      setError('');
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const data = await listUsers();
        if (cancelled) return;
        setUsers(data.filter((user) => user.role !== 'cliente'));
        setError('');
      } catch (error) {
        if (cancelled) return;
        setError(getApiErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!isPasswordAllowed(form.password)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    const result = await createEmployee({
      username: form.username,
      email: form.email,
      password: form.password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setForm(EMPTY_FORM);
    setNotice(`Empleado "${result.user.username}" creado correctamente.`);
    await refreshUsers();
  };

  const handleDelete = async (user: SessionUser) => {
    if (!window.confirm(`¿Eliminar la cuenta de "${user.username}"?`)) return;

    setError('');
    setNotice('');
    const result = await deleteUser(user.id, currentUserId);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setNotice(`Cuenta "${user.username}" eliminada.`);
    await refreshUsers();
  };

  const checks = passwordChecks(form.password);
  const strength = passwordStrength(form.password);

  return (
    <div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>Nueva cuenta de empleado</h2>
        <p className="text-sm text-gray-500">
          Crea cuentas internas para vendedores. Los empleados pueden gestionar pedidos, pero no
          editar inventario ni cuentas.
        </p>

        <div className="admin-form-grid">
          <label>
            Usuario
            <input
              type="text"
              value={form.username}
              onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
              placeholder="vendedor1"
              autoComplete="off"
              required
            />
          </label>

          <label>
            Correo electrónico
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="vendedor@carnicospro.com"
              autoComplete="off"
              required
            />
          </label>

          <label>
            Contraseña
            <input
              type="password"
              minLength={8}
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              placeholder="Ventas#2026"
              autoComplete="new-password"
              required
            />
            <span className="auth-hint">Fortaleza: {STRENGTH_LABEL[strength]}</span>
            <ul className="password-rules">
              {PASSWORD_RULES.map((rule) => (
                <li key={rule.id} className={checks[rule.id] ? 'is-met' : undefined}>
                  {checks[rule.id] ? '✓' : '○'} {rule.label}
                </li>
              ))}
            </ul>
          </label>

          <label>
            Confirmar contraseña
            <input
              type="password"
              minLength={8}
              value={form.confirm}
              onChange={(event) => setForm((prev) => ({ ...prev, confirm: event.target.value }))}
              placeholder="Ventas#2026"
              autoComplete="new-password"
              required
            />
          </label>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-success">{notice}</p>}

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn primary" disabled={submitting}>
            {submitting ? 'Creando…' : 'Crear empleado'}
          </button>
        </div>
      </form>

      <div className="admin-products">
        <h2>Cuentas internas ({users.length})</h2>

        {loading && <p className="auth-hint">Cargando cuentas…</p>}

        {!loading && users.length === 0 && (
          <p className="auth-hint">No hay cuentas internas registradas.</p>
        )}

        {users.map((user) => {
          const isCurrent = user.id === currentUserId;
          return (
            <div className="admin-product" key={user.id}>
              <div className="admin-product-info">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{user.username}</strong>
                  <span className={`admin-status ${user.role === 'admin' ? 'admin-status-warn' : 'admin-status-ok'}`}>
                    {user.role === 'admin' ? 'Administrador' : 'Empleado'}
                  </span>
                  {isCurrent && <span className="admin-category !ml-0">Tu cuenta</span>}
                </div>
                <span className="text-sm text-gray-500">{user.email}</span>
              </div>

              <div className="admin-actions">
                <button
                  type="button"
                  className="admin-btn danger"
                  onClick={() => void handleDelete(user)}
                  disabled={isCurrent}
                  title={isCurrent ? 'No puedes eliminar tu propia cuenta' : 'Eliminar cuenta'}
                >
                  Eliminar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
