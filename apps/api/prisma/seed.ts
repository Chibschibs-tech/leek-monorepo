import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { phone: "+212600000000" },
    update: {},
    create: {
      phone: "+212600000000",
      email: "admin@leek.ma",
      name: "Admin Leek",
      roles: ["admin"],
    },
  });

  const fruitsLegumes = await prisma.category.upsert({
    where: { slug: "fruits-legumes" },
    update: {},
    create: { slug: "fruits-legumes", name: "Fruits & Légumes" },
  });

  const fruits = await prisma.category.upsert({
    where: { slug: "fruits" },
    update: {},
    create: { slug: "fruits", name: "Fruits", parentId: fruitsLegumes.id },
  });

  const legumes = await prisma.category.upsert({
    where: { slug: "legumes" },
    update: {},
    create: { slug: "legumes", name: "Légumes", parentId: fruitsLegumes.id },
  });

  const p1 = await prisma.product.upsert({
    where: { slug: "pommes-golden" },
    update: {},
    create: {
      slug: "pommes-golden",
      title: "Pommes Golden",
      brand: "Local",
      categoryId: fruits.id,
      priceMAD: 2490,
      compareAtMAD: 2990,
      tags: ["bio", "local"],
    },
  });

  const p2 = await prisma.product.upsert({
    where: { slug: "tomates-grappe" },
    update: {},
    create: {
      slug: "tomates-grappe",
      title: "Tomates grappe",
      brand: "Local",
      categoryId: legumes.id,
      priceMAD: 1850,
      tags: ["local"],
    },
  });

  await prisma.inventory.upsert({
    where: { productId: p1.id },
    update: { stock: 120 },
    create: { productId: p1.id, stock: 120, reserved: 0 },
  });

  await prisma.inventory.upsert({
    where: { productId: p2.id },
    update: { stock: 200 },
    create: { productId: p2.id, stock: 200, reserved: 0 },
  });

  await prisma.paymentMethod.upsert({
    where: { code: "cod" },
    update: {},
    create: {
      code: "cod",
      label: "Cash on delivery",
      enabled: true,
      sortOrder: 1,
    },
  });

  await prisma.paymentMethod.upsert({
    where: { code: "cmi" },
    update: {},
    create: {
      code: "cmi",
      label: "Card (CMI)",
      enabled: false,
      sortOrder: 2,
    },
  });

  await prisma.paymentMethod.upsert({
    where: { code: "paypal" },
    update: {},
    create: {
      code: "paypal",
      label: "PayPal",
      enabled: false,
      sortOrder: 3,
    },
  });

  await prisma.landingTemplate.create({
    data: {
      name: "Promo simple",
      description: "Hero + category slider + product grid",
      schema: {
        blocks: [
          { id: "hero-1", type: "hero", props: { title: "Titre campagne", subtitle: "Sous-titre" } },
          { id: "slider-1", type: "category-slider", props: { title: "Catégories en avant" } },
          { id: "grid-1", type: "product-grid", props: { title: "Produits à découvrir" } },
        ],
      } as any,
    },
  });

  await prisma.landingPage.create({
    data: {
      slug: "demo",
      title: "Leek – Démo",
      status: "published",
      seoTitle: "Leek – Epicerie en ligne",
      seoDescription: "Vos courses fraîches à Casablanca.",
      blocks: [
        {
          id: "hero-1",
          type: "hero",
          props: {
            eyebrow: "Leek.ma",
            title: "Vos courses fraîches à Casablanca",
            subtitle: "Livraison rapide sur votre quartier.",
            primaryCta: { label: "Voir le catalogue", href: "/" },
          },
        },
        {
          id: "slider-1",
          type: "category-slider",
          props: { title: "Catégories populaires" },
        },
        {
          id: "grid-1",
          type: "product-grid",
          props: { title: "Nos produits phares", limit: 4 },
        },
      ] as any,
    },
  });

  await prisma.order.create({
    data: {
      userId: admin.id,
      status: "Pending",
      totalMAD: 2490 + 1850,
      items: {
        create: [
          { productId: p1.id, quantity: 1, unitPriceMAD: 2490, totalMAD: 2490 },
          { productId: p2.id, quantity: 1, unitPriceMAD: 1850, totalMAD: 1850 },
        ],
      },
    },
  });

  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
