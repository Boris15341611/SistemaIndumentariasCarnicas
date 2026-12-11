import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import type { Repository } from 'typeorm';
import { databaseOptions } from '../database-options';
import { assertStrongPassword } from '../users/password';
import { User } from '../users/user.entity';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...databaseOptions(config),
        synchronize: false,
        retryAttempts: 1,
      }),
    }),
    UsersModule,
  ],
})
class AdminPasswordModule {}

async function promptPassword(): Promise<string> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Ejecuta este comando en una terminal interactiva.');
  }

  const mutedOutput = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  const input = createInterface({ input: process.stdin, output: mutedOutput, terminal: true });
  const cancellation = new AbortController();
  input.once('close', () => cancellation.abort());
  input.once('SIGINT', () => input.close());

  try {
    process.stdout.write('Nueva contraseña de admin: ');
    const password = (await input.question('', { signal: cancellation.signal })).trim();
    process.stdout.write('\nConfirma la contraseña: ');
    const confirmation = (await input.question('', { signal: cancellation.signal })).trim();
    if (password !== confirmation) {
      throw new Error('Las contraseñas no coinciden.');
    }
    assertStrongPassword(password);
    return password;
  } finally {
    input.close();
    process.stdout.write('\n');
  }
}

async function main(): Promise<void> {
  const password = await promptPassword();
  const app = await NestFactory.createApplicationContext(AdminPasswordModule, {
    logger: false,
    abortOnError: false,
  });
  try {
    const repository = app.get<Repository<User>>(getRepositoryToken(User));
    const admin = await repository.findOneBy({ username: 'admin', role: 'admin', active: true });
    if (!admin || admin.username !== 'admin') {
      throw new Error('No existe una cuenta activa con usuario admin y rol administrador.');
    }
    await app.get(UsersService).updatePassword(admin.id, password);
  } finally {
    await app.close();
  }
  console.log('Contraseña de admin actualizada.');
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'No se pudo actualizar la contraseña.');
  process.exitCode = 1;
});
