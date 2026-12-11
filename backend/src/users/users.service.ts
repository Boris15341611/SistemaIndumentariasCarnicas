import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { assertPasswordAllowed, hashPassword } from './password';
import { User, UserRole } from './user.entity';

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Nunca devolvemos la contraseña al frontend.
export const toPublicUser = (user: User): PublicUser => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
});

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  findAll(): Promise<User[]> {
    return this.users.find({ where: { active: true }, order: { id: 'ASC' } });
  }

  findByIdentifier(identifier: string): Promise<User | null> {
    const key = (identifier ?? '').trim().toLowerCase();
    if (!key) return Promise.resolve(null);

    return this.users.findOne({ where: [{ username: key }, { email: key }] });
  }

  async create(input: CreateUserInput): Promise<PublicUser> {
    const username = (input.username ?? '').trim().toLowerCase();
    const email = (input.email ?? '').trim().toLowerCase();
    const password = (input.password ?? '').trim();
    const role = input.role ?? 'empleado';

    if (username.length < 3) {
      throw new BadRequestException('El nombre de usuario debe tener al menos 3 caracteres.');
    }
    if (!isValidEmail(email)) {
      throw new BadRequestException('Ingresa un correo electrónico válido.');
    }
    assertPasswordAllowed(password);

    const existing = await this.users.findOne({
      where: [{ username }, { email }],
    });
    if (existing) {
      throw new ConflictException('El nombre de usuario o el correo ya están registrados.');
    }

    const user = this.users.create({
      username,
      email,
      password: await hashPassword(password),
      role,
      active: true,
    });
    const saved = await this.users.save(user);
    return toPublicUser(saved);
  }

  async updatePassword(id: number, password: string): Promise<void> {
    const next = (password ?? '').trim();
    assertPasswordAllowed(next);

    const user = await this.users.findOne({ where: { id, active: true } });
    if (!user) {
      throw new NotFoundException('La cuenta no existe.');
    }

    const result = await this.users.update({ id, active: true }, { password: await hashPassword(next) });
    if (result.affected !== 1) {
      throw new NotFoundException('La cuenta no existe.');
    }
  }

  // Guarda un hash ya calculado, sin volver a clasificar la fortaleza.
  // El login lo usa para pasar a hash las cuentas que todavía están en claro.
  async savePasswordHash(id: number, previousPassword: string, passwordHash: string): Promise<boolean> {
    const result = await this.users.update(
      { id, active: true, password: previousPassword },
      { password: passwordHash },
    );
    return result.affected === 1;
  }

  async remove(id: number): Promise<void> {
    const user = await this.users.findOne({ where: { id, active: true } });
    if (!user) {
      throw new NotFoundException('La cuenta no existe.');
    }

    user.active = false;
    await this.users.save(user);
  }
}
