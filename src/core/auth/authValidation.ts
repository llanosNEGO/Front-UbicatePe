export type AuthTabRole = 'estudiante' | 'visitante';
export type UserAccountType = 'estudiante' | 'docente' | 'visitante';

export interface UserAccount {
  id: string;
  nombre: string;
  correo: string;
  password: string;
  tipo: UserAccountType;
}

// Estudiante UPN: N + 8 dígitos + @upn.pe (ej. N00000000@upn.pe)
const STUDENT_EMAIL_REGEX = /^n\d{8}@upn\.pe$/i;

// Docente UPN: nombre.apellido@upn.edu.pe
const TEACHER_EMAIL_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+\.[a-zA-ZáéíóúÁÉÍÓÚñÑ]+@upn\.edu\.pe$/i;

// Visitante / Externo: cualquier correo válido
const GENERIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmailByRole(
  email: string,
  role: AuthTabRole
): { valid: boolean; tipo?: UserAccountType; error?: string } {
  const normalized = normalizeEmail(email);

  if (!normalized) {
    return { valid: false, error: 'Ingresa tu correo electrónico.' };
  }

  if (role === 'estudiante') {
    if (STUDENT_EMAIL_REGEX.test(normalized)) {
      return { valid: true, tipo: 'estudiante' };
    }
    if (TEACHER_EMAIL_REGEX.test(normalized)) {
      return { valid: true, tipo: 'docente' };
    }
    return {
      valid: false,
      error:
        'Usa correo de estudiante (N00000000@upn.pe) o docente (nombre.apellido@upn.edu.pe).',
    };
  }

  if (!GENERIC_EMAIL_REGEX.test(normalized)) {
    return { valid: false, error: 'Ingresa un correo electrónico válido.' };
  }

  return { valid: true, tipo: 'visitante' };
}
