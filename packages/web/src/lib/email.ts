import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendEmail({ to, subject, text, html }: { to: string, subject: string, text: string, html: string }) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    return info;
  } catch (error) {
    // Silent fail in simulation, but in prod we'd use a dedicated queue
  }
}

export function getWelcomeEmailHtml(name: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; background-color: #050505; color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #d4af37; text-transform: uppercase; letter-spacing: 5px;">Space X. KB</h1>
        <p style="color: #666; text-transform: uppercase; letter-spacing: 2px; font-size: 10px;">Private Banking</p>
      </div>
      <p>Dear ${name},</p>
      <p>It is our distinct honor to welcome you to <strong>Space X. KB Private Bank</strong>.</p>
      <p>Your account has been successfully initialized and is now active within our institutional ledger.</p>
      <div style="background-color: #111; padding: 20px; border-radius: 10px; margin: 20px 0; border: 1px solid #222;">
        <p style="margin: 0; font-size: 14px; color: #d4af37;">Membership Status: ELITE PORTAL ACTIVE</p>
      </div>
      <p>You may now access your dashboard to view your balances, manage virtual instruments, and communicate with your private concierge.</p>
      <p>Yours sincerely,</p>
      <p style="color: #d4af37;">The Executive Office<br>Space X. KB Private Bank</p>
    </div>
  `;
}

export function getBalanceUpdateEmailHtml(name: string, amount: string, type: string, reason: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; background-color: #050505; color: #ffffff;">
      <h2 style="color: #d4af37; border-bottom: 1px solid #222; padding-bottom: 10px;">Account Activity Notification</h2>
      <p>Dear ${name},</p>
      <p>This is an automated notification regarding a recent change in your account ledger.</p>
      <div style="background-color: #111; padding: 20px; border-radius: 10px; margin: 20px 0; border: 1px solid #222;">
        <p><strong>Transaction Type:</strong> ${type}</p>
        <p><strong>Amount:</strong> ${amount}</p>
        <p><strong>Description:</strong> ${reason}</p>
      </div>
      <p>If you did not authorize this change, please contact your private concierge immediately.</p>
      <p>Space X. KB Private Bank Security</p>
    </div>
  `;
}
