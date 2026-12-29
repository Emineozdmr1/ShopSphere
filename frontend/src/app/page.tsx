
import Image from "next/image";
import Header from "@/components/Header";
import type { Product } from "@/data/products";
import { API_BASE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

type ApiProduct = {
  id: number;
  slug: string;
  title: string;
  description: string;
  price: string | number;
  stock: number;
  targetAudience: "WOMEN" | "MEN" | "UNISEX";
  isFeatured: boolean;
  emoji: string;
  imageUrl?: string | null;
  colors: string[];
  sizes: string[];
  shoeSizes: number[];
  category: {
    name: string;
  };
  categoryId: number;
  subcategoryId: number | null;
  subcategory: {
    id: number;
    name: string;
    slug: string;
    categoryId: number;
  } | null;
};

type AppearanceSettings = {
  announcementEnabled: boolean;
  announcementText: string | null;
  maintenanceMode: boolean;
  homeHeroTitle: string | null;
  homeHeroDescription: string | null;
};

const defaultAppearanceSettings: AppearanceSettings = {
  announcementEnabled: false,
  announcementText: null,
  maintenanceMode: false,
  homeHeroTitle: null,
  homeHeroDescription: null,
};

async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/products`,{
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Ürünler API üzerinden alınamadı.");
    }

    const apiProducts: ApiProduct[] = await response.json();

    return apiProducts.map((product) => ({
      id: product.id,
      slug: product.slug,
      title: product.title,
      category: product.category.name,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId,
      subcategory: product.subcategory,
      price: Number(product.price),
      emoji: product.emoji,
      imageUrl: product.imageUrl ?? undefined,
      description: product.description,
      stock: product.stock,
      targetAudience: product.targetAudience,
      isFeatured: product.isFeatured,
      colors: product.colors ?? [],
      sizes: product.sizes ?? [],
      shoeSizes: product.shoeSizes ?? [],
    }));
  } catch (error) {
    console.error("ShopSphere ürün API hatası:", error);
    return [];
  }
}

async function getAppearanceSettings(): Promise<AppearanceSettings> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/appearance-settings`,
      {
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error("Görünüm ayarları alınamadı.");
    }

    const data = await response.json();

    return {
      ...defaultAppearanceSettings,
      ...data.settings,
    };
  } catch (error) {
    console.error("ShopSphere görünüm ayarları hatası:", error);
    return defaultAppearanceSettings;
  }
}

const categories = [
  {
    name: "Moda",
    subtitle: "Tarzını yansıtan parçalar",
    href: "/products?category=Moda",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
    number: "01",
  },
  {
    name: "Aksesuar",
    subtitle: "Detaylarda saklı şıklık",
    href: "/products?category=Aksesuar",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    number: "02",
  },
  {
    name: "Yaşam",
    subtitle: "Evin için özel seçimler",
    href: "/products?category=Yaşam",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    number: "03",
  },
  {
    name: "Teknoloji",
    subtitle: "Günlük hayatında yenilik",
    href: "/products?category=Teknoloji",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    number: "04",
  },
];

export default async function Home() {
  const [products, appearance] = await Promise.all([
    getProducts(),
    getAppearanceSettings(),
  ]);

  const heroProduct = products.find((product) => product.imageUrl);

// Yalnızca admin tarafından öne çıkarılan ürünleri göster.
const featuredProducts = products
  .filter((product) => product.isFeatured)
  .slice(0, 4);

  const heroTitle = appearance.homeHeroTitle?.trim() || null;

  const heroDescription =
    appearance.homeHeroDescription?.trim() ||
    "Tarzını yansıtan, yaşamına değer katan özel seçimleri keşfet. Zamansız tasarımlar ve günlük hayatına eşlik edecek ürünler ShopSphere'te.";

  if (appearance.maintenanceMode) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-6 py-16 text-[#252525]">
        <div className="w-full max-w-xl text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-3xl shadow-sm">
            ◈
          </div>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">
            ShopSphere
          </p>

          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Kısa bir mola,
            <br />
            daha güzel bir deneyim.
          </h1>

          <p className="mx-auto mt-6 max-w-md text-base leading-8 text-gray-500">
            Mağazamızı sizin için daha iyi hale getirmek üzere çalışmalarımıza
            devam ediyoruz. Çok yakında yeniden burada olacağız.
          </p>

          <div className="mx-auto mt-9 flex w-fit items-center gap-3 rounded-full border border-[#e8e1d7] bg-white px-5 py-3">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-600" />
            <span className="text-xs font-medium text-gray-600">
              Bakım çalışması devam ediyor
            </span>
          </div>

          <p className="mt-12 text-xs text-gray-400">
            © 2026 ShopSphere. Tüm hakları saklıdır.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#252525]">
      {/* DUYURU BANDI */}
      {appearance.announcementEnabled &&
        appearance.announcementText?.trim() && (
          <div className="relative overflow-hidden border-b border-amber-500/30 bg-[#252525] py-3 text-white">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-600/10 via-transparent to-amber-600/10" />

            <div className="relative mx-auto flex max-w-7xl items-center gap-4 px-4">
              <div className="z-10 flex shrink-0 items-center gap-2 rounded-full border border-amber-500/40 bg-[#252525] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300 shadow-lg sm:text-[11px]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                Özel Fırsat
              </div>

              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="announcement-marquee flex w-max items-center gap-12">
                  <span className="whitespace-nowrap text-xs font-medium tracking-wide text-white sm:text-sm">
                    {appearance.announcementText}
                  </span>

                  <span className="text-amber-400">✦</span>

                  <span className="whitespace-nowrap text-xs font-medium tracking-wide text-white sm:text-sm">
                    {appearance.announcementText}
                  </span>

                  <span className="text-amber-400">✦</span>
                </div>
              </div>
            </div>
          </div>
        )}

      <Header />

      {/* HERO */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 md:pb-24 md:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="relative z-10 py-5 md:py-10">
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#e8e1d7] bg-white/70 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              <span className="text-xs font-medium tracking-wide text-gray-600">
                ShopSphere • Yeni Sezon
              </span>
            </div>

            {heroTitle ? (
              <h1 className="max-w-2xl whitespace-pre-line text-5xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                {heroTitle}
              </h1>
            ) : (
              <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                Küçük detaylar,
                <br />
                <span className="font-serif italic text-amber-700">
                  büyük farklar.
                </span>
              </h1>
            )}

            <p className="mt-7 max-w-md text-base leading-8 text-gray-500 sm:text-lg">
              {heroDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="/products"
                className="inline-flex items-center gap-4 rounded-full bg-[#252525] px-7 py-4 text-sm font-medium text-white transition duration-300 hover:bg-amber-700"
              >
                Koleksiyonu keşfet
                <span className="text-lg">↗</span>
              </a>

              <a
                href="#categories"
                className="rounded-full px-5 py-4 text-sm font-medium text-gray-600 transition hover:text-amber-700"
              >
                Kategorilere göz at
              </a>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/products?audience=WOMEN"
                className="rounded-full border border-[#e7e1d8] bg-white px-5 py-3 text-sm font-medium transition hover:border-amber-600 hover:text-amber-700"
              >
                Kadın koleksiyonu <span className="ml-2">↗</span>
              </a>

              <a
                href="/products?audience=MEN"
                className="rounded-full border border-[#e7e1d8] bg-white px-5 py-3 text-sm font-medium transition hover:border-amber-600 hover:text-amber-700"
              >
                Erkek koleksiyonu <span className="ml-2">↗</span>
              </a>
            </div>

            <div className="mt-12 flex items-center gap-8 border-t border-[#e7e1d8] pt-6">
              <div>
                <p className="text-xl font-semibold">4</p>
                <p className="mt-1 text-xs text-gray-500">Özel kategori</p>
              </div>

              <div className="h-10 w-px bg-[#e7e1d8]" />

              <div>
                <p className="text-xl font-semibold">ShopSphere</p>
                <p className="mt-1 text-xs text-gray-500">
                  Yeni keşiflerin adresi
                </p>
              </div>
            </div>
          </div>

          {/* HERO GÖRSELİ */}
          <div className="relative">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#e8d9c5]/50 blur-3xl" />

            <div className="relative min-h-[380px] overflow-hidden rounded-[2rem] bg-[#e9e2d8] sm:min-h-[500px]">
              {heroProduct?.imageUrl ? (
                <Image
                  src={heroProduct.imageUrl}
                  alt={heroProduct.title}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <Image
                  src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80"
                  alt="ShopSphere yeni sezon koleksiyonu"
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/5" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white sm:bottom-9 sm:left-9 sm:right-9">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/80">
                    Yeni favorin burada
                  </p>

                  <p className="mt-2 text-2xl font-medium sm:text-3xl">
                    Sade. Modern. Senin.
                  </p>
                </div>

                <a
                  href="/products"
                  aria-label="Ürünleri keşfet"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[#252525] transition hover:bg-amber-600 hover:text-white"
                >
                  ↗
                </a>
              </div>
            </div>

            <div className="absolute -bottom-5 left-5 rounded-2xl border border-white/70 bg-white/95 px-5 py-4 shadow-xl backdrop-blur sm:-left-5 sm:px-6">
              <p className="text-xs text-gray-500">ShopSphere seçkisi</p>
              <p className="mt-1 text-sm font-semibold">
                Günlük hayatın için özel
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KATEGORİLER */}
      <section id="categories" className="bg-white px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
                Koleksiyonlarımız
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Tarzını keşfet.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-gray-500">
              Her kategoride yaşamına eşlik edecek modern, kullanışlı ve
              zamansız parçalar seni bekliyor.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {categories.map((category) => (
              <a
                key={category.name}
                href={category.href}
                className="group relative overflow-hidden rounded-2xl bg-[#eee9e1]"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  <div className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 text-xs text-white backdrop-blur-sm sm:left-5 sm:top-5">
                    {category.number}
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 sm:right-6">
                    <h3 className="text-xl font-semibold sm:text-2xl">
                      {category.name}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-white/80 sm:text-sm">
                      {category.subtitle}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs font-medium">
                      Keşfet
                      <span className="transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ÖNE ÇIKAN ÜRÜNLER VİTRİNİ */}
      <section className="px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
                ShopSphere seçkisi
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Öne çıkan ürünler
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-gray-500">
                Senin için seçtiğimiz özel parçaları keşfet. Yeni favorin
                burada olabilir.
              </p>
            </div>

            <a
              href="/products"
              className="group inline-flex items-center gap-3 text-sm font-medium text-[#252525] transition hover:text-amber-700"
            >
              Tüm ürünleri keşfet
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </a>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <a
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#eee9e1]">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">
                        {product.emoji || "🛍️"}
                      </div>
                    )}

                    <div className="absolute left-3 top-3 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#252525] backdrop-blur sm:left-4 sm:top-4 sm:text-xs">
                      Öne Çıkan
                    </div>

                    <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg text-[#252525] shadow-sm transition group-hover:bg-amber-600 group-hover:text-white sm:bottom-4 sm:right-4">
                      ↗
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs text-gray-500">
                      {product.category}
                    </p>

                    <h3 className="mt-1.5 line-clamp-2 text-sm font-medium leading-6 text-[#252525] transition group-hover:text-amber-700 sm:text-base">
                      {product.title}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-[#252525] sm:text-base">
                      {product.price.toLocaleString("tr-TR", {
                        style: "currency",
                        currency: "TRY",
                      })}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-[#e8e1d7] bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#faf9f6] text-2xl">
                ✦
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Özel seçkimiz hazırlanıyor
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500">
                Çok yakında burada senin için seçilmiş ürünleri keşfedebilirsin.
              </p>

              <a
                href="/products"
                className="mt-6 inline-flex rounded-full bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-700"
              >
                Tüm ürünleri incele
              </a>
            </div>
          )}
        </div>
      </section>

      {/* MARKA ALANI */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#252525] px-6 py-12 text-white sm:px-12 md:py-16">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-amber-400">
                ShopSphere dünyası
              </p>

              <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Kendine ait bir tarz.
                <br />
                Kendine ait bir keşif.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/60">
                Günlük yaşamından ilham alan koleksiyonlarımızla alışverişini
                keyifli bir keşfe dönüştür.
              </p>
            </div>

            <a
              href="/products"
              className="inline-flex items-center justify-center gap-3 self-center rounded-full bg-white px-7 py-4 text-sm font-medium text-[#252525] transition hover:bg-amber-500"
            >
              Alışverişe başla <span>↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#e7e1d8] bg-white px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <a href="/" className="text-2xl font-semibold tracking-tight">
              Shop<span className="text-amber-700">Sphere</span>
            </a>

            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500">
              Alışveriş deneyimini daha kolay, daha modern ve daha keyifli hale
              getiriyoruz.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Keşfet</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
              <a href="#categories" className="transition hover:text-amber-700">
                Kategoriler
              </a>

              <a href="/products" className="transition hover:text-amber-700">
                Tüm ürünler
              </a>

              <a
                href="/products?audience=WOMEN"
                className="transition hover:text-amber-700"
              >
                Kadın koleksiyonu
              </a>

              <a
                href="/products?audience=MEN"
                className="transition hover:text-amber-700"
              >
                Erkek koleksiyonu
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Yardım</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
              <a
                href="mailto:info@shopsphere.com"
                className="transition hover:text-amber-700"
              >
                İletişim
              </a>

              <a href="#" className="transition hover:text-amber-700">
                Gizlilik Politikası
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-gray-200 pt-6 text-xs text-gray-400">
          © 2026 ShopSphere. Tüm hakları saklıdır.
        </div>
      </footer>
    </main>
  );
}
