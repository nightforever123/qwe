import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const result = await db.select({
      id: users.id,
      email: users.email,
      nickname: users.nickname,
      role: users.role,
      isVerified: users.isVerified,
    }).from(users).where(eq(users.id, session.userId));

    const user = result[0];
    if (!user) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Me error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
