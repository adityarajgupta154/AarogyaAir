import { z } from 'zod';

const EnvSchema = z.object({
  OPENMETEO_BASE_URL: z
    .string()
    .url()
    .default('https://air-quality-api.open-meteo.com/v1/air-quality'),
  GENAI_API_KEY: z.string().trim().optional().default(''),
  GENAI_MODEL: z.string().trim().min(1).default('gemini-2.0-flash'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  DATABASE_URL: z.string().trim().default('memory'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).max(1000).default(30),
  ALLOWED_ORIGIN: z.string().trim().optional().default('http://localhost:5173'),
});

export type ValidatedEnv = z.infer<typeof EnvSchema>;

export function validateEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): ValidatedEnv {
  return EnvSchema.parse({
    OPENMETEO_BASE_URL: rawEnv.OPENMETEO_BASE_URL || undefined,
    GENAI_API_KEY: rawEnv.GENAI_API_KEY,
    GENAI_MODEL: rawEnv.GENAI_MODEL || undefined,
    PORT: rawEnv.PORT || undefined,
    DATABASE_URL: rawEnv.DATABASE_URL || undefined,
    RATE_LIMIT_WINDOW_MS: rawEnv.RATE_LIMIT_WINDOW_MS || undefined,
    RATE_LIMIT_MAX_REQUESTS: rawEnv.RATE_LIMIT_MAX_REQUESTS || undefined,
    ALLOWED_ORIGIN: rawEnv.ALLOWED_ORIGIN || undefined,
  });
}

export function redactSecrets(
  input: string,
  env?: Partial<ValidatedEnv>,
): string {
  let scrubbed = input
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED]')
    .replace(/(?:api[_-]?key|token|secret)\s*[:=]\s*['"]?[^\s'"]+/gi, '[REDACTED]');

  const key = env?.GENAI_API_KEY ?? process.env.GENAI_API_KEY;
  if (key && key.trim().length > 0) {
    scrubbed = scrubbed.split(key).join('[REDACTED]');
  }

  return scrubbed;
}
