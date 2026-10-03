import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { rejectCrossOriginMutation } from "@/lib/request-security";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as { role?: string } | undefined)?.role === "admin";
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const categories = await (await getDB()).collection("categories").find({}).sort({ name: 1 }).toArray();
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Admin categories read failed:", error);
    return NextResponse.json({ error: "Could not load categories." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 500) : "";
    const bannerImage = typeof body.bannerImage === "string" ? body.bannerImage.trim() : "";
    if (!name || name.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
      return NextResponse.json({ error: "Enter a category name and a URL-safe slug (letters, numbers, and hyphens)." }, { status: 400 });
    }
    if (bannerImage) {
      try {
        const imageUrl = new URL(bannerImage);
        if (imageUrl.protocol !== "https:" || imageUrl.hostname !== "i.pinimg.com") throw new Error("Invalid image URL");
      } catch {
        return NextResponse.json({ error: "Use a direct Pinterest image URL (https://i.pinimg.com/...) for the category image." }, { status: 400 });
      }
    }
    const collection = (await getDB()).collection("categories");
    if (await collection.findOne({ slug })) return NextResponse.json({ error: "Category slug already exists." }, { status: 409 });
    const result = await collection.insertOne({ name, slug, description, ...(bannerImage ? { bannerImage } : {}), createdAt: new Date(), updatedAt: new Date() });
    return NextResponse.json({ ok: true, id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error("Admin category creation failed:", error);
    return NextResponse.json({ error: "Could not create the category." }, { status: 503 });
  }
}