import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-guard";

// PATCH /api/admin/users/[id] — reset password or toggle active
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const db = await getDb();
  let oid: ObjectId;
  try {
    oid = new ObjectId(params.id);
  } catch {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  const body = await req.json();
  const update: Record<string, unknown> = { updatedAt: new Date() };

  if (body.password) {
    update.passwordHash = await bcrypt.hash(body.password, 12);
  }
  if (typeof body.active === "boolean") {
    update.active = body.active;
  }
  if (body.name) {
    update.name = body.name.trim();
  }
  if (body.role && ["admin", "analyst"].includes(body.role)) {
    update.role = body.role;
  }

  const result = await db.collection("users").updateOne(
    { _id: oid },
    { $set: update }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json({ message: "User updated." });
}

// DELETE /api/admin/users/[id] — permanently delete a user
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const db = await getDb();
  let oid: ObjectId;
  try {
    oid = new ObjectId(params.id);
  } catch {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  // Prevent deleting self
  const userToDelete = await db.collection("users").findOne({ _id: oid });
  if (!userToDelete) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  if (userToDelete.email === guard.session.user.email) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  await db.collection("users").deleteOne({ _id: oid });
  return NextResponse.json({ message: "User deleted." });
}
