import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, generateVerificationCode, createToken } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { email, nickname, password, confirmPassword } = await req.json();

    if (!email || !nickname || !password || !confirmPassword) {
      return NextResponse.json({ error: "Заполните все поля" }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Пароли не совпадают" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Пароль минимум 6 символов" }, { status: 400 });
    }

    if (nickname.length < 2 || nickname.length > 30) {
      return NextResponse.json({ error: "Никнейм от 2 до 30 символов" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Некорректный email" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (existing.length > 0) {
      return NextResponse.json({ error: "Этот email уже зарегистрирован" }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);
    const code = generateVerificationCode();
    const codeExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const result = await db.insert(users).values({
      email: email.toLowerCase(),
      nickname,
      password: hashedPassword,
      role: "user",
      isVerified: false,
      verificationCode: code,
      verificationCodeExpires: codeExpires,
    }).returning();

    const user = result[0];
    const token = await createToken(user.id, user.role);

    // Try to send email (works in dev mode without SMTP)
    const emailResult = await sendVerificationEmail(email.toLowerCase(), code, nickname);

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, nickname: user.nickname, role: user.role, isVerified: user.isVerified },
      devCode: emailResult.message ? code : undefined,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
