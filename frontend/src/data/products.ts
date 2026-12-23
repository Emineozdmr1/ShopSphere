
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

export const products: Product[] = [
  {
    id: 1,
    slug: "minimal-gunluk-canta",
    title: "Minimal Günlük Çanta",
    category: "Aksesuar",
    price: 1249.9,
    emoji: "👜",
    description:
      "Günlük kullanım için tasarlanan, sade çizgileri ve modern görünümüyle stilini tamamlayan minimal çanta.",
    colors: ["Bej", "Siyah", "Kahverengi"],
    stock: 15,
  },
  {
    id: 2,
    slug: "modern-spor-ayakkabi",
    title: "Modern Spor Ayakkabı",
    category: "Moda",
    price: 2499.9,
    emoji: "👟",
    description:
      "Modern tasarımı ve rahat yapısıyla günlük kullanımına eşlik eden sportif ayakkabı.",
    colors: ["Beyaz", "Siyah", "Gri"],
    shoeSizes: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45],
    stock: 24,
  },
  {
    id: 3,
    slug: "modern-akilli-saat",
    title: "Modern Akıllı Saat",
    category: "Teknoloji",
    price: 3199.9,
    emoji: "⌚",
    description:
      "Minimal tasarımıyla günlük yaşamına uyum sağlayan modern akıllı saat.",
    colors: ["Siyah", "Gümüş", "Rose Gold"],
    stock: 12,
  },
  {
    id: 4,
    slug: "minimal-masa-lambasi",
    title: "Minimal Masa Lambası",
    category: "Yaşam",
    price: 899.9,
    emoji: "💡",
    description:
      "Çalışma alanına sıcak ve modern bir atmosfer kazandıran sade tasarımlı masa lambası.",
    colors: ["Krem", "Siyah", "Yeşil"],
    stock: 18,
  },
];
