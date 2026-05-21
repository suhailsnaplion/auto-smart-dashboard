/**
 * GET    /api/admin/campaign-targets          — list all targets
 * POST   /api/admin/campaign-targets          — create new target
 * PATCH  /api/admin/campaign-targets?id=:id   — update target
 * DELETE /api/admin/campaign-targets?id=:id   — delete target
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { CAMPAIGN_TARGETS, CONFIG_VERSION } from "@/lib/campaign-targets";

const COL = "campaign_targets";
const META_COL = "campaign_targets_meta";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session;
}

// ── GET — list all targets ────────────────────────────────────────────────────
export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();

  // Force re-seed if version is stale (e.g. after slug pattern changes)
  const meta = await db.collection(META_COL).findOne({ _id: "version" } as Record<string, unknown>);
  const storedVersion = (meta as { value?: number } | null)?.value ?? 0;

  if (storedVersion < CONFIG_VERSION) {
    await db.collection(COL).deleteMany({});
    await db.collection(META_COL).deleteMany({});
    await db.collection(COL).insertMany(
      CAMPAIGN_TARGETS.map((t) => ({ ...t, createdAt: new Date(), updatedAt: new Date() }))
    );
    await db.collection(META_COL).insertOne({ _id: "version", value: CONFIG_VERSION } as Record<string, unknown>);
  } else {
    const count = await db.collection(COL).countDocuments();
    if (count === 0) {
      await db.collection(COL).insertMany(
        CAMPAIGN_TARGETS.map((t) => ({ ...t, createdAt: new Date(), updatedAt: new Date() }))
      );
      await db.collection(META_COL).insertOne({ _id: "version", value: CONFIG_VERSION } as Record<string, unknown>);
    }
  }

  const targets = await db
    .collection(COL)
    .find({})
    .sort({ vehicleType: 1, label: 1 })
    .toArray();

  return NextResponse.json(targets);
}

// ── POST — create target ──────────────────────────────────────────────────────
export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json() as Record<string, unknown>;
  const { label, slugPatterns, target, vehicleType } = body;

  if (!label || !slugPatterns || target === undefined || !vehicleType) {
    return NextResponse.json({ error: "Missing required fields: label, slugPatterns, target, vehicleType" }, { status: 400 });
  }
  if (!Array.isArray(slugPatterns) || slugPatterns.some((p) => typeof p !== "string")) {
    return NextResponse.json({ error: "slugPatterns must be an array of strings" }, { status: 400 });
  }
  if (typeof target !== "number" || target < 0) {
    return NextResponse.json({ error: "target must be a non-negative number" }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection(COL).insertOne({
    label,
    slugPatterns,
    target,
    vehicleType,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return NextResponse.json({ _id: result.insertedId, label, slugPatterns, target, vehicleType }, { status: 201 });
}

// ── PATCH — update target ─────────────────────────────────────────────────────
export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Valid id query param required" }, { status: 400 });
  }

  const body = await request.json() as Record<string, unknown>;
  const { label, slugPatterns, target, vehicleType } = body;

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (label !== undefined) update.label = label;
  if (slugPatterns !== undefined) {
    if (!Array.isArray(slugPatterns)) return NextResponse.json({ error: "slugPatterns must be an array" }, { status: 400 });
    update.slugPatterns = slugPatterns;
  }
  if (target !== undefined) {
    if (typeof target !== "number" || target < 0) return NextResponse.json({ error: "target must be a non-negative number" }, { status: 400 });
    update.target = target;
  }
  if (vehicleType !== undefined) update.vehicleType = vehicleType;

  const db = await getDb();
  const result = await db.collection(COL).findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: update },
    { returnDocument: "after" }
  );

  if (!result) return NextResponse.json({ error: "Target not found" }, { status: 404 });
  return NextResponse.json(result);
}

// ── DELETE — remove target ────────────────────────────────────────────────────
export async function DELETE(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Valid id query param required" }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection(COL).deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) return NextResponse.json({ error: "Target not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
