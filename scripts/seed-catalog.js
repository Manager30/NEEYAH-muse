/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config({ path: ".env.local" });
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;
if (!uri || !dbName) {
  throw new Error("MONGODB_URI and MONGODB_DB must be configured before seeding the catalog.");
}

const categories = [
  { name: "Abaya Edit", slug: "abaya", description: "Curated abayas with editorial sensibility.", bannerImage: "https://i.pinimg.com/1200x/8e/10/53/8e1053f27554f87ff93ac85fad4c4ee7.jpg" },
  { name: "Sneakers", slug: "sneakers", description: "Modern footwear with street-ready attitude.", bannerImage: "https://i.pinimg.com/1200x/dd/61/0b/dd610bafcc55fe883290b51596c84edf.jpg" },
  { name: "Foreign Wears", slug: "foreign", description: "Statement pieces sourced from global designers.", bannerImage: "https://i.pinimg.com/1200x/b1/2d/dd/b12ddd7f5e47d9f735680624c352b0e5.jpg" },
  { name: "Jewelry", slug: "jewelry", description: "Luxurious fine jewelry for modern, elegant styling.", bannerImage: "https://i.pinimg.com/736x/14/48/5e/14485e6eee9fecdfc3911f3c2da69d40.jpg" },
  { name: "New Arrivals", slug: "new", description: "Fresh drops and new-season essentials.", bannerImage: "https://i.pinimg.com/1200x/e7/17/be/e717be19be72d0c26de21eaaa66eb8a6.jpg" },
  { name: "Luxury Lace", slug: "luxury-lace", description: "Delicate lacework for refined occasions.", bannerImage: "https://i.pinimg.com/1200x/be/41/33/be4133f650eeca20bdc8b9e010d9a2ea.jpg" },
  { name: "Bags", slug: "bags", description: "Considered carryalls for everyday and evening.", bannerImage: "https://i.pinimg.com/originals/1e/39/36/1e3936cc5d62e4538be05bbd91c2c17c.png" },
  { name: "Watches", slug: "watches", description: "Timepieces that anchor a polished look.", bannerImage: "https://i.pinimg.com/736x/99/a4/c4/99a4c4728e1629da8fd4149687e17b05.jpg" },
  { name: "Hijab", slug: "hijab", description: "Everyday and occasion hijabs in premium fabrics.", bannerImage: "https://i.pinimg.com/736x/fc/59/a2/fc59a2fa645ed2b01280a5017ae606a8.jpg" },
  { name: "Jersey Scarf", slug: "jersey-scarf", description: "Soft-touch jersey scarves in versatile colorways.", bannerImage: "https://i.pinimg.com/736x/50/25/88/50258806de94ff62936ae9602830ebca.jpg" },
  { name: "Accessories", slug: "accessories", description: "Finishing touches for every outfit.", bannerImage: "https://i.pinimg.com/736x/27/f7/99/27f7994460f4295907b19bd9d27a8e39.jpg" },
  { name: "Kids Wear", slug: "kids-wear", description: "Playful, comfortable styles for little ones.", bannerImage: "https://i.pinimg.com/736x/25/cc/0f/25cc0f3d372f760defe1285ca2854875.jpg" },
  { name: "Unisex Clothing", slug: "unisex-clothing", description: "Easy-to-style pieces designed for everyone.", bannerImage: "https://i.pinimg.com/1200x/e7/17/be/e717be19be72d0c26de21eaaa66eb8a6.jpg" },
  { name: "Shoes", slug: "shoes", description: "Everyday footwear, occasion pairs and statement steps.", bannerImage: "https://i.pinimg.com/1200x/dd/61/0b/dd610bafcc55fe883290b51596c84edf.jpg" },
  { name: "Slides", slug: "slides", description: "Comfort-first slides for relaxed days and easy travel.", bannerImage: "https://i.pinimg.com/1200x/dd/61/0b/dd610bafcc55fe883290b51596c84edf.jpg" },
  { name: "Jalab", slug: "jalab", description: "Traditional jalab styles selected for comfort and elegance.", bannerImage: "https://i.pinimg.com/1200x/b1/2d/dd/b12ddd7f5e47d9f735680624c352b0e5.jpg" },
  { name: "Designer Collections", slug: "designers", description: "Distinctive finds from the designers we love.", bannerImage: "https://i.pinimg.com/1200x/8e/10/53/8e1053f27554f87ff93ac85fad4c4ee7.jpg" },
  { name: "Lace & Occasionwear", slug: "lace", description: "Beautiful lace and occasion pieces for memorable moments.", bannerImage: "https://i.pinimg.com/1200x/be/41/33/be4133f650eeca20bdc8b9e010d9a2ea.jpg" },
];

const products = [
  { name: "Aurora Atelier Abaya", slug: "aurora-atelier-abaya", description: "Luxurious lightweight abaya with tailored drape.", categorySlug: "abaya", price: 220000, currency: "NGN", stock: 12, images: ["https://i.pinimg.com/1200x/8e/10/53/8e1053f27554f87ff93ac85fad4c4ee7.jpg"], brand: "Aurora Atelier", tags: ["abaya", "editorial"], featured: true },
  { name: "Nebula Runner", slug: "nebula-runner", description: "A modern silhouette built for comfort and street style.", categorySlug: "sneakers", price: 140000, compareAtPrice: 165000, currency: "NGN", stock: 14, images: ["https://i.pinimg.com/1200x/dd/61/0b/dd610bafcc55fe883290b51596c84edf.jpg"], brand: "Nebula", tags: ["sneakers", "running", "street"], featured: true },
  { name: "Glide Court Low", slug: "glide-court-low", description: "A sleek court-inspired trainer for everyday city movement.", categorySlug: "sneakers", price: 158000, compareAtPrice: 180000, currency: "NGN", stock: 10, images: ["https://i.pinimg.com/736x/41/cb/d3/41cbd322810824f13709bd661b8f7c22.jpg"], brand: "Glide Studio", tags: ["sneakers", "court", "new"], featured: true },
  { name: "Dune Draper Robe", slug: "dune-draper-robe", description: "Soft tailored robe finished with fine hand stitching.", categorySlug: "foreign", price: 180000, currency: "NGN", stock: 13, images: ["https://i.pinimg.com/1200x/b1/2d/dd/b12ddd7f5e47d9f735680624c352b0e5.jpg"], brand: "Dune Atelier", tags: ["robe", "global", "artisan"], featured: true },
  { name: "Lunar Loom Tee", slug: "lunar-loom-tee", description: "A premium organic cotton tee with minimalist appeal.", categorySlug: "new", price: 65000, compareAtPrice: 78000, currency: "NGN", stock: 40, images: ["https://i.pinimg.com/1200x/e7/17/be/e717be19be72d0c26de21eaaa66eb8a6.jpg"], brand: "Lunar Loom", tags: ["tee", "new", "sustainable"], featured: true },
  { name: "Orion Chain Set", slug: "orion-chain-set", description: "A polished layered chain and ring set built for editorial styling.", categorySlug: "jewelry", price: 85000, compareAtPrice: 98000, currency: "NGN", stock: 21, images: ["https://i.pinimg.com/736x/14/48/5e/14485e6eee9fecdfc3911f3c2da69d40.jpg"], brand: "Orion House", tags: ["jewelry", "chain", "ring", "everyday"], featured: true },
  { name: "Saffron Hoop Set", slug: "saffron-hoop-set", description: "A set of polished hoops and pendants that bring warm luxury to any ensemble.", categorySlug: "jewelry", price: 112000, currency: "NGN", stock: 9, images: ["https://i.pinimg.com/736x/da/91/4a/da914a0aac7ad2a9b7d076a89632b4f1.jpg"], brand: "Saffron Atelier", tags: ["jewelry", "hoops", "gift"], featured: false },
];

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  const categoriesColl = db.collection("categories");
  const productsColl = db.collection("products");

  for (const category of categories) {
    await categoriesColl.updateOne(
      { slug: category.slug },
      {
        $set: { ...category, updatedAt: new Date().toISOString() },
        $setOnInsert: { createdAt: new Date().toISOString() },
      },
      { upsert: true },
    );
  }
  console.log("Seeded " + categories.length + " categories.");

  for (const product of products) {
    await productsColl.updateOne(
      { slug: product.slug },
      {
        $set: { ...product, deleted: false, updatedAt: new Date().toISOString() },
        $setOnInsert: { createdAt: new Date().toISOString() },
      },
      { upsert: true },
    );
  }
  console.log("Seeded " + products.length + " products.");

  await client.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
