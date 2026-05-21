import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-guard";

// GET /api/admin/users — list all users
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const db = await getDb();
  const users = await db
    .collection("users")
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json(users.map((u) => ({ ...u, _id: u._id.toString() })));
}

// POST /api/admin/users — create a new user
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const body = await req.json();
  const { name, email, password, role } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "name, email, and password are required." }, { status: 400 });
  }

  if (!["admin", "analyst"].includes(role ?? "analyst")) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const db = await getDb();

  const existing = await db.collection("users").findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return NextResponse.json({ error: "A user with that email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await db.collection("users").insertOne({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
    role: role ?? "analyst",
    active: true,
    createdBy: guard.session.user.email,
    createdAt: new Date(),
  });

  return NextResponse.json({ message: "User created.", id: result.insertedId.toString() }, { status: 201 });
}
