import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDB } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { email, password, adminKey } = body;

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const db = await getDB();
  const adminCollection = db.collection("admins");
  const customerCollection = db.collection("customers");
  const ADMIN_KEY = process.env.ADMIN_KEY;
  const wantsAdmin = !!adminKey;
  const isAdmin = wantsAdmin && ADMIN_KEY && adminKey === ADMIN_KEY;

  if (wantsAdmin && !isAdmin) {
    const message = ADMIN_KEY
      ? "Invalid admin key provided."
      : "Admin key is not configured on the server. Set ADMIN_KEY in your .env.local.";
    return NextResponse.json({ error: message }, { status: 403 });
  }

  const existingCustomer = await customerCollection.findOne({ email });
  const existingAdmin = await adminCollection.findOne({ email });

  if (existingCustomer || existingAdmin) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const collection = isAdmin ? adminCollection : customerCollection;
  await collection.insertOne({
    email,
    password: hashedPassword,
    name: email.split("@")[0],
    role: isAdmin ? "admin" : "customer",
    createdAt: new Date(),
  });

  return NextResponse.json({ success: true });
}
