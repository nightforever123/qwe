import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST || "";
const smtpPort = parseInt(process.env.SMTP_PORT || "587");
const smtpUser = process.env.SMTP_USER || "";
const smtpPass = process.env.SMTP_PASS || "";
const smtpFrom = process.env.SMTP_FROM || "noreply@notesapp.dev";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;
  if (smtpHost && smtpUser) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }
  return transporter;
}

export async function sendVerificationEmail(
  email: string,
  code: string,
  nickname: string
): Promise<{ success: boolean; message?: string }> {
  const transport = getTransporter();

  if (!transport) {
    console.log(`[DEV MODE] Verification code for ${email}: ${code}`);
    return { success: true, message: "Code generated (dev mode - check console/page)" };
  }

  try {
    await transport.sendMail({
      from: smtpFrom,
      to: email,
      subject: "🔐 Код подтверждения — NotesApp",
      html: getEmailHtml(code, nickname),
    });
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, message: "Failed to send email" };
  }
}

function getEmailHtml(code: string, nickname: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0f0a1a;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
          <!-- Header -->
          <tr>
            <td style="text-align:center;padding-bottom:32px;">
              <div style="font-size:48px;margin-bottom:8px;">📝</div>
              <h1 style="color:#a78bfa;font-size:28px;font-weight:700;margin:0;letter-spacing:-0.5px;">NotesApp</h1>
              <p style="color:#6b7280;font-size:14px;margin:8px 0 0;">Ваш код подтверждения</p>
            </td>
          </tr>
          <!-- Code Card -->
          <tr>
            <td>
              <div style="background:linear-gradient(135deg,rgba(139,92,246,0.15),rgba(59,130,246,0.1));border:1px solid rgba(139,92,246,0.3);border-radius:20px;padding:40px 32px;text-align:center;backdrop-filter:blur(10px);">
                <p style="color:#d1d5db;font-size:16px;margin:0 0 8px;">Привет, <span style="color:#a78bfa;font-weight:600;">${nickname}</span>! 👋</p>
                <p style="color:#9ca3af;font-size:14px;margin:0 0 28px;">Используйте этот код для подтверждения email:</p>
                <div style="background:rgba(0,0,0,0.4);border:2px dashed rgba(139,92,246,0.5);border-radius:12px;padding:20px;margin:0 auto;max-width:220px;">
                  <span style="color:#a78bfa;font-size:40px;font-weight:800;letter-spacing:12px;font-family:'Courier New',monospace;">${code}</span>
                </div>
                <p style="color:#6b7280;font-size:12px;margin:24px 0 0;">⏱ Код действителен 5 минут</p>
              </div>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="text-align:center;padding-top:28px;">
              <p style="color:#4b5563;font-size:12px;margin:0;">Если вы не регистрировались на NotesApp, проигнорируйте это письмо.</p>
              <p style="color:#374151;font-size:11px;margin:12px 0 0;">© 2024 NotesApp. Все права защищены.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
