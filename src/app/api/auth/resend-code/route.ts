import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession, generateVerificationCode } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const result = await db.select().from(users).where(eq(users.id, session.userId));
    const user = result[0];

    if (!user) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ error: "Email уже подтверждён" }, { status: 400 });
    }

    const code = generateVerificationCode();
    const codeExpires = new Date(Date.now() + 5 * 60 * 1000);

    await db.update(users)
      .set({ verificationCode: code, verificationCodeExpires: codeExpires })
      .where(eq(users.id, user.id));

    const emailResult = await sendVerificationEmail(user.email, code, user.nickname);

    return NextResponse.json({
      success: true,
      devCode: emailResult.message ? code : undefined,
    });
  } catch (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
