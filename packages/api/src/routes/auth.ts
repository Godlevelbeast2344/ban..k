import { Router } from "express";
import argon2 from "argon2";
import { prisma } from "@bank/db";
import { signAccessToken } from "../services/auth";
import { SignupSchema, LoginSchema } from "@bank/shared";
import { createSecureAuditLog } from "../services/audit";
import { sendEmail, getWelcomeEmailHtml } from "../services/email";

const router = Router();

router.post("/signup", async (req, res) => {
  try {
    const validated = SignupSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await argon2.hash(validated.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 2,
    });

    const user = await prisma.user.create({
      data: {
        email: validated.email,
        name: validated.name,
        password: hashedPassword,
        accounts: {
          create: {
            accountNumber: 'SKB-' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0'),
            iban: 'US' + Math.floor(Math.random() * 1000000000000000000).toString().padStart(18, '0'),
            balance: 0,
            availableBalance: 0,
            currency: validated.currency,
          }
        }
      },
    });

    await createSecureAuditLog({
      userId: user.id,
      action: "SIGNUP",
      details: "User registered via API",
    });

    await sendEmail({
      to: user.email,
      subject: "Welcome to Space X. KB Private Bank",
      text: `Welcome, ${user.name}. Your account is active.`,
      html: getWelcomeEmailHtml(user.name || "Client"),
    });

    res.status(201).json({ message: "Registered successfully", userId: user.id });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const validated = LoginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (!user || !(await argon2.verify(user.password, validated.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.status === "FROZEN") {
      return res.status(403).json({ error: "Account frozen" });
    }

    const token = signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      tier: user.tier,
    });

    await createSecureAuditLog({
      userId: user.id,
      action: "LOGIN",
      details: "User logged in",
    });

    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, tier: user.tier } });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
