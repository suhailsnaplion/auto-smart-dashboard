/**
 * POST /api/admin/seed
 * Creates initial admin user. Disabled after first admin exists.
 * Protected: only runs if no users exist yet.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";

export async function POST(_req: NextRequest) {
  const db = await getDb();
  const existing = await db.collection("users").countDocuments();
  if (existing > 0) {
    return NextResponse.json({ error: "Seed already complete." }, { status: 409 });
  }

  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    return NextResponse.json({ error: "Seed env vars not set." }, { status: 500 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.collection("users").insertOne({
    name: "Admin",
    email: email.toLowerCase(),
    passwordHash,
    role: "admin",
    createdAt: new Date(),
  });

  return NextResponse.json({ message: "Admin user created." });
}
