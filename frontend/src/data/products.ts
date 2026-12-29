
export type Product = {
  id: number;
  slug: string;
  title: string;
  category: string;
  categoryId?: number;

  subcategory?: {
    id: number;
    name: string;
    slug: string;
    categoryId: number;
  } | null;

  subcategoryId?: number | null;

  // Kadın, erkek veya unisex ürün
  targetAudience: "WOMEN" | "MEN" | "UNISEX";

  // Ana sayfada öne çıkan ürün olarak gösterilsin mi?
  isFeatured: boolean;

  price: number;
  emoji: string;
  imageUrl?: string | null;
  description: string;
  colors?: string[];
  sizes?: string[];
  shoeSizes?: number[];
  stock: number;
};
