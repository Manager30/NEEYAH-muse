/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB || "neeyah-muse";

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  const admins = db.collection("admins");
  const customers = db.collection("customers");

  const adminEmail = "admin@example.com";
  const adminPassword = "password";
  const hashedAdmin = await bcrypt.hash(adminPassword, 10);

  await admins.updateOne(
    { email: adminEmail },
    {
      $set: {
        email: adminEmail,
        name: "Admin User",
        password: hashedAdmin,
        role: "admin",
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  const customerEmail = "jane@example.com";
  const customerPassword = "password";
  const hashedCustomer = await bcrypt.hash(customerPassword, 10);

  await customers.updateOne(
    { email: customerEmail },
    {
      $set: {
        email: customerEmail,
        name: "Jane Buyer",
        password: hashedCustomer,
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  console.log("Seed complete — admin and sample customer created.");
  await client.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
