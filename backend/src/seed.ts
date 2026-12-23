
import { prisma } from "./prisma";

async function main() {
  const accessories = await prisma.category.upsert({
    where: { slug: "aksesuar" },
    update: {},
    create: {
      name: "Aksesuar",
      slug: "aksesuar",
    },
  });

  const fashion = await prisma.category.upsert({
    where: { slug: "moda" },
    update: {},
    create: {
      name: "Moda",
      slug: "moda",
    },
  });

  const technology = await prisma.category.upsert({
    where: { slug: "teknoloji" },
    update: {},
    create: {
      name: "Teknoloji",
      slug: "teknoloji",
    },
  });

  const lifestyle = await prisma.category.upsert({
    where: { slug: "yasam" },
    update: {},
    create: {
      name: "Yaşam",
      slug: "yasam",
    },
  });

  await prisma.product.upsert({
    where: { slug: "minimal-gunluk-canta" },
    update: {
      colors: ["Siyah", "Bej", "Kahverengi"],
      emoji: "👜",
    },
    create: {
      slug: "minimal-gunluk-canta",
      title: "Minimal Günlük Çanta",
      description: "Günlük kullanım için modern ve şık çanta.",
      price: 1249.9,
      stock: 20,
      imageUrl: null,
      emoji: "👜",
      colors: ["Siyah", "Bej", "Kahverengi"],
      category: { connect: { id: accessories.id } },
    },
  });

  await prisma.product.upsert({
    where: { slug: "modern-spor-ayakkabi" },
    update: {
      colors: ["Beyaz", "Siyah", "Gri"],
      shoeSizes: [36, 37, 38, 39, 40, 41, 42, 43, 44],
      emoji: "👟",
    },
    create: {
      slug: "modern-spor-ayakkabi",
      title: "Modern Spor Ayakkabı",
      description: "Konfor ve modern tasarımı bir araya getiren spor ayakkabı.",
      price: 2499.9,
      stock: 15,
      imageUrl: null,
      emoji: "👟",
      colors: ["Beyaz", "Siyah", "Gri"],
      shoeSizes: [36, 37, 38, 39, 40, 41, 42, 43, 44],
      category: { connect: { id: fashion.id } },
    },
  });

  await prisma.product.upsert({
    where: { slug: "modern-akilli-saat" },
    update: {
      colors: ["Siyah", "Gümüş", "Rose Gold"],
      emoji: "⌚",
    },
    create: {
      slug: "modern-akilli-saat",
      title: "Modern Akıllı Saat",
      description: "Günlük yaşam ve teknoloji için modern akıllı saat.",
      price: 3199.9,
      stock: 10,
      imageUrl: null,
      emoji: "⌚",
      colors: ["Siyah", "Gümüş", "Rose Gold"],
      category: { connect: { id: technology.id } },
    },
  });

  await prisma.product.upsert({
    where: { slug: "minimal-masa-lambasi" },
    update: {
      colors: ["Beyaz", "Siyah", "Bej"],
      emoji: "💡",
    },
    create: {
      slug: "minimal-masa-lambasi",
      title: "Minimal Masa Lambası",
      description: "Çalışma alanları için sade ve modern masa lambası.",
      price: 899.9,
      stock: 25,
      imageUrl: null,
      emoji: "💡",
      colors: ["Beyaz", "Siyah", "Bej"],
      category: { connect: { id: lifestyle.id } },
    },
  });

  console.log("ShopSphere başlangıç ürünleri başarıyla eklendi!");
}

main()
  .catch((error) => {
    console.error("Seed işlemi başarısız:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
