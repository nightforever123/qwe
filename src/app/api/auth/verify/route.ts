import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "Введите код" }, { status: 400 });
    }

    const result = await db.select().from(users).where(eq(users.id, session.userId));
    const user = result[0];

    if (!user) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ error: "Email уже подтверждён" }, { status: 400 });
    }

    if (!user.verificationCode || user.verificationCode !== code) {
      return NextResponse.json({ error: "Неверный код" }, { status: 400 });
    }

    if (!user.verificationCodeExpires || new Date() > user.verificationCodeExpires) {
      return NextResponse.json({ error: "Код истёк. Запросите новый." }, { status: 400 });
    }

    await db.update(users)
      .set({ isVerified: true, verificationCode: null, verificationCodeExpires: null })
      .where(eq(users.id, user.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
