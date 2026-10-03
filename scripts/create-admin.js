/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config({ path: ".env.local" });
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

async function run() {
  const { MONGODB_URI, MONGODB_DB, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD, BOOTSTRAP_ADMIN_NAME } = process.env;
  if (!MONGODB_URI || !MONGODB_DB || !BOOTSTRAP_ADMIN_EMAIL || !BOOTSTRAP_ADMIN_PASSWORD) {
    throw new Error("Set MONGODB_URI, MONGODB_DB, BOOTSTRAP_ADMIN_EMAIL, and BOOTSTRAP_ADMIN_PASSWORD before running this script.");
  }
  if (BOOTSTRAP_ADMIN_PASSWORD.length < 16) {
    throw new Error("The bootstrap admin password must be at least 16 characters.");
  }

  const email = BOOTSTRAP_ADMIN_EMAIL.trim().toLowerCase();
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const existingAdmin = await db.collection("admins").findOne({ email });
    const existingCustomer = await db.collection("customers").findOne({ email });
    if (existingAdmin || existingCustomer) {
      throw new Error("An account with this email already exists; refusing to overwrite it.");
    }

    const password = await bcrypt.hash(BOOTSTRAP_ADMIN_PASSWORD, 12);
    await db.collection("admins").insertOne({
      email,
      name: BOOTSTRAP_ADMIN_NAME?.trim() || "Store Administrator",
      password,
      role: "admin",
      createdAt: new Date(),
    });
    console.log(`Administrator account created for ${email}. Remove the bootstrap environment variables now.`);
  } finally {
    await client.close();
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : "Admin provisioning failed.");
  process.exitCode = 1;
});