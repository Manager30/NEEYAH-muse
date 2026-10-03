import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDB } from "@/lib/db";
import { sendAdminAccessAlert, sendWelcomeEmail } from "@/lib/email";
import { isAdminRegistrationEnabled, verifyAdminRegistrationKey } from "@/lib/admin-registration";
import { allowRateLimit, getTrustedClientIdentifier } from "@/lib/rate-limit";
import { rejectCrossOriginMutation } from "@/lib/request-security";

export async function POST(request: NextRequest) {
  try {
    const originError = rejectCrossOriginMutation(request);
    if (originError) return originError;
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const accountType = body.accountType === "admin" ? "admin" : "customer";

    if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
    }
    if (password.length < 12 || password.length > 128) {
      return NextResponse.json({ error: "Password must be between 12 and 128 characters." }, { status: 400 });
    }

    const client = getTrustedClientIdentifier(request.headers);
    const signupAllowed = await allowRateLimit({ scope: "signup", identifier: `${client}:${email}`, limit: 5, windowMs: 15 * 60 * 1000 });
    if (!signupAllowed) return NextResponse.json({ error: "Too many signup attempts. Please try again later." }, { status: 429 });

    const db = await getDB();
    const admins = db.collection("admins");
    const customers = db.collection("customers");
    await Promise.all([
      admins.createIndex({ email: 1 }, { unique: true }),
      customers.createIndex({ email: 1 }, { unique: true }),
    ]);
    if (await admins.findOne({ email }) || await customers.findOne({ email })) {
      return NextResponse.json({ error: "Unable to create this account. Check the details or contact support." }, { status: 409 });
    }
    if (accountType === "admin") {
      const configuredSecret = process.env.ADMIN_SECRET_KEY;
      if (!isAdminRegistrationEnabled()) {
        return NextResponse.json({ error: "Administrator registration is currently closed. Contact the store owner." }, { status: 403 });
      }
      const enrollmentAllowed = await allowRateLimit({ scope: "admin-enrollment", identifier: getTrustedClientIdentifier(request.headers), limit: 5, windowMs: 15 * 60 * 1000 });
      if (!enrollmentAllowed) {
        return NextResponse.json({ error: "Too many Control Room registration attempts. Try again in 15 minutes." }, { status: 429 });
      }
      const submittedSecret = typeof body.adminSecretKey === "string" ? body.adminSecretKey : "";
      if (!verifyAdminRegistrationKey(submittedSecret, configuredSecret)) {
        return NextResponse.json({ error: "The administrator registration key is invalid." }, { status: 403 });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      try {
        await admins.insertOne({
        email,
        password: passwordHash,
        name,
        phone,
        role: "admin",
        createdAt: new Date(),
        });
      } catch (insertError) {
        if (insertError && typeof insertError === "object" && "code" in insertError && insertError.code === 11000) {
          return NextResponse.json({ error: "Unable to create this account. Check the details or contact support." }, { status: 409 });
        }
        throw insertError;
      }
      await sendAdminAccessAlert({ email, name });
      return NextResponse.json({ success: true, role: "admin" }, { status: 201 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    try {
      await customers.insertOne({
      email,
      password: passwordHash,
      name,
      phone,
      role: "customer",
      createdAt: new Date(),
      });
    } catch (insertError) {
      if (insertError && typeof insertError === "object" && "code" in insertError && insertError.code === 11000) {
        return NextResponse.json({ error: "Unable to create this account. Check the details or contact support." }, { status: 409 });
      }
      throw insertError;
    }
    await sendWelcomeEmail({ to: email, name });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Customer registration failed:", error);
    return NextResponse.json({ error: "Account creation is temporarily unavailable." }, { status: 503 });
  }
}