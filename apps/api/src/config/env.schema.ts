import { AppEnvSchema, parseEnv } from '@barakah/shared';
import { z } from 'zod';

export const ApiEnvSchema = z.object({
  APP_ENV: AppEnvSchema,
  APP_VERSION: z.string().min(1).default('dev'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.url(),
  DATABASE_URL_TEST: z.url().optional(),
  CORS_ORIGIN: z
    .string()
    .default('')
    .transform((s) =>
      s
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean),
    ),
});
export type ApiEnv = z.infer<typeof ApiEnvSchema>;

export function loadApiEnv(source: Record<string, string | undefined> = process.env): ApiEnv {
  return parseEnv(ApiEnvSchema, source);
}
