
import ProductList from "@/components/ProductList";
import Header from "@/components/Header";
import type { Product } from "@/data/products";
import { API_BASE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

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
    id: number;
    name: string;
  };
  subcategory?: {
    id: number;
    name: string;
    slug: string;
    categoryId: number;
  } | null;
};

type ProductsPageProps = {
  searchParams: Promise<{
    audience?: string;
    category?: string;
    subcategory?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const audience =
    params.audience === "WOMEN" ||
    params.audience === "MEN" ||
    params.audience === "UNISEX"
      ? params.audience
      : "ALL";

  const requestedCategory = params.category ?? "ALL";
  const requestedSubcategory = params.subcategory ?? "ALL";

  let products: Product[] = [];

  try {
    const response = await fetch(`${API_BASE_URL}/products`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Ürünler yüklenemedi.");
    }

    const apiProducts: ApiProduct[] = await response.json();

    products = apiProducts.map((product) => ({
      id: product.id,
      slug: product.slug,
      title: product.title,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      emoji: product.emoji,
      imageUrl: product.imageUrl,
      colors: product.colors ?? [],
      sizes: product.sizes ?? [],
      shoeSizes: product.shoeSizes ?? [],
      category: product.category.name,
      categoryId: product.category.id,
      subcategory: product.subcategory ?? null,
      subcategoryId: product.subcategory?.id ?? null,
      targetAudience: product.targetAudience,
      isFeatured: product.isFeatured,
    }));
  } catch (error) {
    console.error("Ürün kataloğu yüklenirken hata:", error);
  }

  const selectedCategory = products.find(
    (product) =>
      product.category.toLocaleLowerCase("tr") ===
      requestedCategory.toLocaleLowerCase("tr")
  );

  const initialCategory =
    requestedCategory === "ALL"
      ? "ALL"
      : selectedCategory
        ? String(selectedCategory.categoryId)
        : "ALL";

  const selectedSubcategory = products.find((product) => {
    const subcategory = product.subcategory;

    if (!subcategory) return false;

    return (
      String(subcategory.id) === requestedSubcategory ||
      subcategory.slug.toLocaleLowerCase("tr") ===
        requestedSubcategory.toLocaleLowerCase("tr") ||
      subcategory.name.toLocaleLowerCase("tr") ===
        requestedSubcategory.toLocaleLowerCase("tr")
    );
  });

  const initialSubcategory = selectedSubcategory?.subcategory
    ? String(selectedSubcategory.subcategory.id)
    : "ALL";

  const pageTitle =
    audience === "WOMEN"
      ? "Kadın Koleksiyonu"
      : audience === "MEN"
        ? "Erkek Koleksiyonu"
        : audience === "UNISEX"
          ? "Unisex Koleksiyonu"
          : requestedCategory !== "ALL"
            ? selectedCategory?.category ?? requestedCategory
            : "Tüm Ürünler";

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <Header />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
            ShopSphere Collection
          </p>

          <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#252525] sm:text-2xl md:text-3xl">
            {pageTitle}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
            ShopSphere koleksiyonunu keşfet, tarzına uygun ürünleri bul.
          </p>
        </div>

        <ProductList
          key={`${audience}-${initialCategory}-${initialSubcategory}`}
          products={products}
          initialAudience={audience}
          initialCategory={initialCategory}
          initialSubcategory={initialSubcategory}
        />
      </section>
    </main>
  );
}
