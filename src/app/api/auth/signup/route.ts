import { NextResponse } from "next/server";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import { sendEmail, getWelcomeEmailHtml } from "@/lib/email";
import { createSecureAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 2,
    });

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        accounts: {
          create: {
            accountNumber: 'SKB-' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0'),
            iban: 'US' + Math.floor(Math.random() * 1000000000000000000).toString().padStart(18, '0'),
            balance: 0,
            availableBalance: 0,
            cards: {
              create: {
                cardNumber: '4' + Math.floor(Math.random() * 1000000000000000).toString().padStart(15, '0'),
                cardHolder: name.toUpperCase(),
                expiryMonth: 12,
                expiryYear: 2028,
                cvv: Math.floor(Math.random() * 900 + 100).toString(),
                type: 'DEBIT',
              }
            }
          }
        }
      },
    });

    // Create welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to Space X. KB Private Bank",
        message: "Your account has been successfully created. We are honored to have you as our client.",
        type: "SUCCESS",
      },
    });

    // Log the event
    await createSecureAuditLog({
      userId: user.id,
      action: "SIGNUP",
      details: "User registered and account created",
    });

    // Send welcome email
    await sendEmail({
      to: email,
      subject: "Welcome to Space X. KB Private Bank",
      text: `Welcome to Space X. KB Private Bank, ${name}. Your account is now active.`,
      html: getWelcomeEmailHtml(name),
    });

    return NextResponse.json(
      { message: "User registered successfully", userId: user.id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
