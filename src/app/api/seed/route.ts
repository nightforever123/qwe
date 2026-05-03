import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    const existing = await db.select().from(users).where(eq(users.email, "dev@notesapp.dev"));
    if (existing.length > 0) {
      return NextResponse.json({ message: "Developer account already exists", userId: existing[0].id });
    }

    const hashedPassword = await hashPassword("developer123");

    const result = await db.insert(users).values({
      email: "dev@notesapp.dev",
      nickname: "⚡ Developer",
      password: hashedPassword,
      role: "developer",
      isVerified: true,
    }).returning();

    return NextResponse.json({ message: "Developer account created", userId: result[0].id });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
