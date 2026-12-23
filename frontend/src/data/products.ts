export type Product = {
  id: number;
  slug: string;
  title: string;
  category: string;
  price: number;
  emoji: string;
  description: string;
  colors?: string[];
  sizes?: string[];
  shoeSizes?: number[];
  stock: number;
};