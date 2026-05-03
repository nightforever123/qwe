import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { id } = await params;
    const noteId = parseInt(id);
    const { title, content, color } = await req.json();

    if (!title || title.trim().length === 0) {
      return NextResponse.json({ error: "Введите название" }, { status: 400 });
    }

    // Check ownership
    const existing = await db.select().from(notes).where(
      and(eq(notes.id, noteId), eq(notes.userId, session.userId))
    );

    if (existing.length === 0) {
      return NextResponse.json({ error: "Заметка не найдена" }, { status: 404 });
    }

    const result = await db.update(notes)
      .set({
        title: title.trim(),
        content: content || "",
        color: color || existing[0].color,
        updatedAt: new Date(),
      })
      .where(eq(notes.id, noteId))
      .returning();

    return NextResponse.json({ note: result[0] });
  } catch (error) {
    console.error("Update note error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { id } = await params;
    const noteId = parseInt(id);

    const existing = await db.select().from(notes).where(
      and(eq(notes.id, noteId), eq(notes.userId, session.userId))
    );

    if (existing.length === 0) {
      return NextResponse.json({ error: "Заметка не найдена" }, { status: 404 });
    }

    await db.delete(notes).where(eq(notes.id, noteId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete note error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
