import { z } from "zod";

/* REGISTER */
export const registerSchema = z.object({
  name: z.string().min(1).trim(),
  email: z.string().email().trim(),
  password: z.string().min(8),
});

/* LOGIN */
export const loginSchema = z.object({
  email: z.string().email().trim(),
  password: z.string().min(1),
});