import { describe, expect, it } from "vitest";
import { getDB } from "./db";

describe("demo database fallback", () => {
  it("stores and retrieves records without a live MongoDB connection", async () => {
    const db = await getDB();
    const orders = db.collection("orders");

    const result = await orders.insertOne({ status: "pending", total: 42 });
    const found = await orders.findOne({ _id: result.insertedId });

    expect(found?.status).toBe("pending");
    expect(found?.total).toBe(42);
  });
});
