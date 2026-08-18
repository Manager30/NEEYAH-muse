import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ObjectId } from "mongodb";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return role === "admin";
}

function toIdFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDB();
  const coll = (db as any).collection("orders");
  const docs = await coll.find({}).toArray();
  docs.sort((a: any, b: any) => {
    const aTime = new Date(a.createdAt || 0).getTime();
    const bTime = new Date(b.createdAt || 0).getTime();
    return bTime - aTime;
  });

  return NextResponse.json(docs);
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status } = body;

  const allowedStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!id || !status || !allowedStatuses.includes(status)) {
    return NextResponse.json({ error: "Missing or invalid id/status" }, { status: 400 });
  }

  const db = await getDB();
  const coll = (db as any).collection("orders");
  const result = await coll.updateOne(toIdFilter(id), {
    $set: { status, updatedAt: new Date().toISOString() },
  });

  if (!result.matchedCount) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
