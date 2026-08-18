import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const db = await getDB();
  const coll = (db as any).collection("categories");
  const docs = await coll.find({}).toArray();
  return NextResponse.json(docs);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, slug } = body;
  if (!name || !slug) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const db = await getDB();
  const coll = (db as any).collection("categories");
  const exists = await coll.findOne({ slug });
  if (exists) {
    return NextResponse.json({ error: "Category already exists" }, { status: 409 });
  }

  await coll.insertOne({ name, slug, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}
