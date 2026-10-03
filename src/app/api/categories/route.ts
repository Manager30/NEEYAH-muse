import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";

export async function GET() {
  try {
    const categories = await (await getDB())
      .collection("categories")
      .find({}, { projection: { _id: 0, name: 1, slug: 1 } })
      .sort({ name: 1 })
      .toArray();

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Public category list failed:", error);
    return NextResponse.json({ error: "Could not load collections." }, { status: 503 });
  }
}