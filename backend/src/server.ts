import cors from "cors";
import express from "express";
import { prisma } from "./prisma";

const app = express();
const PORT = 4000;

app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);

app.use(express.json());

// Backend sağlık kontrolü
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "ShopSphere backend is running!",
  });
});

// Veritabanından ürünleri getir
app.get("/api/products", async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(products);
  } catch (error) {
    console.error("Ürünler getirilirken hata oluştu:", error);

    res.status(500).json({
      message: "Ürünler getirilirken bir hata oluştu.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`ShopSphere backend is running on http://localhost:${PORT}`);
});
