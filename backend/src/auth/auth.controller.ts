import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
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
    const user = await this.usersService.findByIdentifier(body?.identifier ?? '');

    if (!user || !user.active || user.password !== body?.password) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos.');
    }

    return toPublicUser(user);
  }
}
