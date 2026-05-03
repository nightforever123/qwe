import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const userNotes = await db.select()
      .from(notes)
      .where(eq(notes.userId, session.userId))
      .orderBy(desc(notes.updatedAt));

    return NextResponse.json({ notes: userNotes });
  } catch (error) {
    console.error("Get notes error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { title, content, color } = await req.json();

    if (!title || title.trim().length === 0) {
      return NextResponse.json({ error: "Введите название" }, { status: 400 });
    }

    const result = await db.insert(notes).values({
      userId: session.userId,
      title: title.trim(),
      content: content || "",
      color: color || "#8b5cf6",
    }).returning();

    return NextResponse.json({ note: result[0] });
  } catch (error) {
    console.error("Create note error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
