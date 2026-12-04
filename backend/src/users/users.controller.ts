import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { toPublicUser, UsersService } from './users.service';
import type { CreateUserInput } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map(toPublicUser);
  }

  // Creación de cuentas internas (empleados) desde el panel de administración.
  @Post()
  async create(@Body() body: CreateUserInput) {
    return this.usersService.create({
      ...body,
      role: body.role === 'admin' ? 'admin' : 'empleado',
    });
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.usersService.remove(id);
    return { ok: true };
  }
}
