export enum Role {
  USER = "USER",
  ADMIN = "ADMIN",
}

export enum AccountStatus {
  ACTIVE = "ACTIVE",
  FROZEN = "FROZEN",
  RESTRICTED = "RESTRICTED",
}

export enum AccountTier {
  STANDARD = "STANDARD",
  PRIVATE = "PRIVATE",
  ELITE = "ELITE",
}

export enum Currency {
  USD = "USD",
  EUR = "EUR",
  GBP = "GBP",
  CHF = "CHF",
  BTC = "BTC",
}

import { z } from "zod";

export const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  phone: z.string().optional(),
  currency: z.nativeEnum(Currency).default(Currency.USD),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
