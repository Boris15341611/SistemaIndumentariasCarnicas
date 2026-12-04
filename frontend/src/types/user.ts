export type Role = 'admin' | 'empleado' | 'cliente';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
}

// La sesión nunca guarda contraseña; solo datos públicos del usuario.
export type SessionUser = User;

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}
