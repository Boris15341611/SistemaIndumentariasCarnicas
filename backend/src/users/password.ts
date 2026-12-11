import { BadRequestException } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';

export type PasswordStrength = 'debil' | 'intermedio' | 'fuerte';

const BCRYPT_ROUNDS = 10;
const MIN_LENGTH = 8;

export const WEAK_PASSWORD_MESSAGE =
  'La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un símbolo.';

export interface PasswordChecks {
  length: boolean;
  lower: boolean;
  upper: boolean;
  digit: boolean;
  symbol: boolean;
}

export const passwordChecks = (password: string): PasswordChecks => {
  const value = password ?? '';
  return {
    length: value.length >= MIN_LENGTH,
    lower: /\p{Ll}/u.test(value),
    upper: /\p{Lu}/u.test(value),
    digit: /\p{Nd}/u.test(value),
    symbol: /[^\p{L}\p{N}\s]/u.test(value),
  };
};

const meetsSecurePolicy = (password: string): boolean =>
  Object.values(passwordChecks(password)).every(Boolean);

// Débil: le falta longitud, mayúscula, minúscula, número o símbolo.
// Intermedio: cumple las cinco y tiene entre 8 y 11 caracteres.
// Fuerte: cumple las cinco y tiene 12 o más.
export const passwordStrength = (password: string): PasswordStrength => {
  if (!meetsSecurePolicy(password)) return 'debil';
  return (password ?? '').length >= 12 ? 'fuerte' : 'intermedio';
};

export const assertPasswordAllowed = (password: string): void => {
  if (passwordStrength(password) === 'debil') {
    throw new BadRequestException(WEAK_PASSWORD_MESSAGE);
  }
};

export function assertStrongPassword(password: string): void {
  if (passwordStrength(password) !== 'fuerte' || Buffer.byteLength(password, 'utf8') > 72) {
    throw new BadRequestException(
      'Usa al menos 12 caracteres, con mayúscula, minúscula, número y símbolo, y un máximo de 72 bytes.',
    );
  }
}

export const hashPassword = (password: string): Promise<string> => hash(password, BCRYPT_ROUNDS);

export const isBcryptHash = (stored: string): boolean => (stored ?? '').startsWith('$2');

// Un hash bcrypt no se compara en claro. El texto plano solo existe en bases ya creadas.
export const passwordsMatch = async (password: string, stored: string): Promise<boolean> => {
  const value = password ?? '';
  const saved = stored ?? '';

  if (isBcryptHash(saved)) {
    return compare(value, saved);
  }

  return value === saved;
};
