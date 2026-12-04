import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Roles del sistema: admin y empleado son internos; cliente es público.
export type UserRole = 'admin' | 'empleado' | 'cliente';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  // Contraseña temporal en texto plano (solo desarrollo). Se migrará a hash.
  @Column()
  password: string;

  @Column({ type: 'enum', enum: ['admin', 'empleado', 'cliente'], default: 'cliente' })
  role: UserRole;

  // Eliminación lógica: las cuentas no se borran físicamente.
  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
