export type PasswordStrength = 'debil' | 'intermedio' | 'fuerte';

export const PASSWORD_RULE_MESSAGE =
  'La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un símbolo.';

export interface PasswordChecks {
  length: boolean;
  lower: boolean;
  upper: boolean;
  digit: boolean;
  symbol: boolean;
}

export const PASSWORD_RULES: Array<{ id: keyof PasswordChecks; label: string }> = [
  { id: 'length', label: 'Al menos 8 caracteres' },
  { id: 'upper', label: 'Una mayúscula' },
  { id: 'lower', label: 'Una minúscula' },
  { id: 'digit', label: 'Un número' },
  { id: 'symbol', label: 'Un símbolo, como # o !' },
];

export const passwordChecks = (password: string): PasswordChecks => {
  const value = password ?? '';
  return {
    length: value.length >= 8,
    lower: /\p{Ll}/u.test(value),
    upper: /\p{Lu}/u.test(value),
    digit: /\p{Nd}/u.test(value),
    symbol: /[^\p{L}\p{N}\s]/u.test(value),
  };
};

export const passwordStrength = (password: string): PasswordStrength => {
  const checks = passwordChecks(password);
  if (!Object.values(checks).every(Boolean)) return 'debil';
  return password.length >= 12 ? 'fuerte' : 'intermedio';
};

export const isPasswordAllowed = (password: string): boolean => passwordStrength(password) !== 'debil';
