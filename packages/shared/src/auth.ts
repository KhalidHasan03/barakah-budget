import { z } from 'zod';

/** Trimmed, lowercased email (max 254 chars, RFC 5321). */
export const EmailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

/** Passwords are kept exactly as typed; length limits only (NIST 800-63B). */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const PasswordSchema = z.string().min(PASSWORD_MIN).max(PASSWORD_MAX);

export const RegisterRequestSchema = z.object({
  email: EmailSchema,
  name: z.string().trim().min(1).max(100),
  password: PasswordSchema,
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  // No length rules at login: wrong passwords get the same generic 401.
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

/** The user as the API returns it. Never includes the password hash. */
export const AuthUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  name: z.string(),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;
