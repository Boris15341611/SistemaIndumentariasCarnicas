import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { hashPassword, isBcryptHash, passwordsMatch } from '../users/password';
import { toPublicUser, UsersService } from '../users/users.service';

interface LoginBody {
  identifier: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly usersService: UsersService) {}

  @Post('login')
  async login(@Body() body: LoginBody) {
    const password = body?.password ?? '';
    const user = await this.usersService.findByIdentifier(body?.identifier ?? '');
    const matches = user ? await passwordsMatch(password, user.password) : false;

    if (!user || !user.active || !matches) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos.');
    }

    if (!isBcryptHash(user.password)) {
      const migrated = await this.usersService.savePasswordHash(
        user.id,
        user.password,
        await hashPassword(password),
      );
      if (!migrated) {
        const updated = await this.usersService.findByIdentifier(body.identifier);
        if (!updated || updated.id !== user.id || !updated.active ||
          !(await passwordsMatch(password, updated.password))) {
          throw new UnauthorizedException('Usuario o contraseña incorrectos.');
        }
        return toPublicUser(updated);
      }
    }

    return toPublicUser(user);
  }
}
