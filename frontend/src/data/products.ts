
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
  price: number;
  emoji: string;
  imageUrl?: string | null;
  description: string;
  colors?: string[];
  sizes?: string[];
  shoeSizes?: number[];
  stock: number;
};
