
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import type { Product } from "@/data/products";
import { API_BASE_URL } from "@/lib/api";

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
  imageUrl?: string | null;
  colors: string[];
  sizes: string[];
  shoeSizes: number[];
  targetAudience: "WOMEN" | "MEN" | "UNISEX";
isFeatured: boolean;
  category: {
    name: string;
  };
};

export default async function ProductDetailPage({
  params,
}: ProductDetailProps) {
  const { slug } = await params;

  try {
    const response = await fetch(`${API_BASE_URL}/products`,{
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Ürünler API üzerinden alınamadı.");
    }

    const products: ApiProduct[] = await response.json();

    const normalizedSlug = decodeURIComponent(slug).normalize("NFC");

const apiProduct = products.find(
  (item) => item.slug.normalize("NFC") === normalizedSlug
);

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
      imageUrl: apiProduct.imageUrl,
      colors: apiProduct.colors,
      sizes: apiProduct.sizes,
      shoeSizes: apiProduct.shoeSizes,
      category: apiProduct.category.name,
      targetAudience: apiProduct.targetAudience,
      isFeatured: apiProduct.isFeatured,
    };

    return <ProductDetailClient product={product} />;
  } catch (error) {
    console.error("Ürün detay sayfası hatası:", error);
    throw error;
  }
}
