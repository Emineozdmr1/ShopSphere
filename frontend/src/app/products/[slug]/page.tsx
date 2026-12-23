
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import type { Product } from "@/data/products";

type ProductDetailProps = {
  params: Promise<{ slug: string }>;
};

type ApiProduct = {
  id: number;
  slug: string;
  title: string;
  description: string;
  price: number | string;
  stock: number;
  emoji: string;
  colors: string[];
  sizes: string[];
  shoeSizes: number[];
  category: {
    name: string;
  };
};

export default async function ProductDetailPage({
  params,
}: ProductDetailProps) {
  const { slug } = await params;

  try {
    const response = await fetch("http://localhost:4000/api/products", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Ürünler API üzerinden alınamadı.");
    }

    const products: ApiProduct[] = await response.json();

    const apiProduct = products.find((item) => item.slug === slug);

    if (!apiProduct) {
      notFound();
    }

    const product: Product = {
      id: apiProduct.id,
      slug: apiProduct.slug,
      title: apiProduct.title,
      description: apiProduct.description,
      price: Number(apiProduct.price),
      stock: apiProduct.stock,
      emoji: apiProduct.emoji,
      colors: apiProduct.colors,
      sizes: apiProduct.sizes,
      shoeSizes: apiProduct.shoeSizes,
      category: apiProduct.category.name,
    };

    return <ProductDetailClient product={product} />;
  } catch (error) {
    console.error("Ürün detay sayfası hatası:", error);
    throw error;
  }
}
