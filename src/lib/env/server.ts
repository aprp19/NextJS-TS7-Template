import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  APP_ENV: z.enum(["DEV", "PROD", "STAG"]).default("DEV"),
  APP_PORT: z.coerce.number().int().positive().default(3000),
  NEXT_PUBLIC_API_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:8080"),
});

export const serverEnv = serverEnvSchema.parse({
  APP_ENV: process.env.APP_ENV,
  APP_PORT: process.env.APP_PORT,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
