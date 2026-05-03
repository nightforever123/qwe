import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, notes } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, desc, sql } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "developer") {
      return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
    }

    const allUsers = await db.select({
      id: users.id,
      email: users.email,
      nickname: users.nickname,
      role: users.role,
      isVerified: users.isVerified,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));

    const totalNotes = await db.select({ count: sql<number>`count(*)` }).from(notes);
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);

    return NextResponse.json({
      users: allUsers,
      stats: {
        totalUsers: totalUsers[0].count,
        totalNotes: totalNotes[0].count,
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
