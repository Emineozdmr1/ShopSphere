
import ProductList from "@/components/ProductList";
import CartCount from "@/components/CartCount";
import Link from "next/link";
import type { Product } from "@/data/products";

type ApiProduct = {
  id: number;
  slug: string;
  title: string;
  description: string;
  price: string | number;
  stock: number;
  emoji: string;
  colors: string[];
  sizes: string[];
  shoeSizes: number[];
  category: {
    name: string;
  };
};

async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch("http://localhost:4000/api/products", {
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
      price: Number(product.price),
      emoji: product.emoji,
      description: product.description,
      stock: product.stock,
      colors: product.colors ?? [],
      sizes: product.sizes ?? [],
      shoeSizes: product.shoeSizes ?? [],
    }));
  } catch (error) {
    console.error("ShopSphere ürün API hatası:", error);
    return [];
  }
}

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#252525]">
      {/* ÜST MENÜ */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          {/* Logo */}
          <a href="/" className="text-2xl font-bold tracking-tight">
            Shop<span className="text-amber-600">Sphere</span>
          </a>

          {/* Menü */}
          <nav className="hidden items-center gap-8 text-sm text-gray-600 md:flex">
            <a href="/" className="transition hover:text-amber-600">
              Ana Sayfa
            </a>

            <a href="#categories" className="transition hover:text-amber-600">
              Kategoriler
            </a>

            <a href="#products" className="transition hover:text-amber-600">
              Ürünler
            </a>
          </nav>

          {/* Kullanıcı İşlemleri */}
          <div className="flex items-center gap-5 text-sm">
            <a
              href="/login"
              className="hidden transition hover:text-amber-600 sm:block"
            >
              Giriş Yap
            </a>

            <Link
              href="/cart"
              className="rounded-full bg-[#252525] px-5 py-2.5 text-white transition hover:bg-amber-600"
            >
              <span className="flex items-center">
                Sepetim
                <CartCount />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* ANA KARŞILAMA ALANI */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
        {/* Sol Taraf */}
        <div>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">
            Yeni Sezon • Yeni Keşifler
          </p>

          <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Alışverişin
            <br />
            yeni dünyasını
            <br />
            <span className="text-amber-600">keşfet.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-gray-500">
            Tarzını yansıtan ürünleri keşfet.
            Günlük hayatına değer katan seçimlerle
            alışverişin keyfini çıkar.
          </p>

          <a
            href="#products"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#252525] px-7 py-4 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Ürünleri Keşfet
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* Sağ Taraf - Görsel Alanı */}
        <div className="flex min-h-[350px] items-center justify-center rounded-3xl bg-[#eee9e1] p-10 md:min-h-[480px]">
          <div className="text-center">
            <p className="text-7xl">✦</p>
            <p className="mt-5 text-xl font-medium">ShopSphere</p>
            <p className="mt-2 text-sm text-gray-500">
              Yeni favorilerini keşfet
            </p>
          </div>
        </div>
      </section>

      {/* KATEGORİLER */}
      <section id="categories" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium uppercase tracking-widest text-amber-600">
            Koleksiyonlarımız
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            Tarzını keşfet.
          </h2>

          <p className="mt-3 max-w-lg text-gray-500">
            Günlük hayatına eşlik edecek modern ve zamansız ürünleri keşfet.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
            <a
              href="#products"
              className="group rounded-2xl bg-[#f5f1eb] p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-5xl">👕</span>
              <h3 className="mt-8 text-lg font-semibold">Moda</h3>
              <p className="mt-2 text-sm text-gray-500">
                Tarzını yansıtan parçalar
              </p>
            </a>

            <a
              href="#products"
              className="group rounded-2xl bg-[#f5f1eb] p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-5xl">⌚</span>
              <h3 className="mt-8 text-lg font-semibold">Aksesuar</h3>
              <p className="mt-2 text-sm text-gray-500">
                Detaylarda saklı şıklık
              </p>
            </a>

            <a
              href="#products"
              className="group rounded-2xl bg-[#f5f1eb] p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-5xl">🏠</span>
              <h3 className="mt-8 text-lg font-semibold">Yaşam</h3>
              <p className="mt-2 text-sm text-gray-500">
                Evin için özel seçimler
              </p>
            </a>

            <a
              href="#products"
              className="group rounded-2xl bg-[#f5f1eb] p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-5xl">🎧</span>
              <h3 className="mt-8 text-lg font-semibold">Teknoloji</h3>
              <p className="mt-2 text-sm text-gray-500">
                Günlük hayatın için yenilikler
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* ÖNE ÇIKAN ÜRÜNLER */}
      <section id="products" className="bg-[#faf9f6] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-medium uppercase tracking-widest text-amber-600">
            Senin için seçtik
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            Öne çıkan ürünler.
          </h2>

          {products.length > 0 ? (
            <ProductList products={products} />
          ) : (
            <div className="mt-10 rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <p className="text-lg font-medium">
                Ürünler şu anda yüklenemiyor.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Lütfen backend sunucusunun çalıştığından emin olup tekrar deneyin.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white px-6 py-12">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <a href="/" className="text-2xl font-bold">
              Shop<span className="text-amber-600">Sphere</span>
            </a>

            <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500">
              Alışveriş deneyimini daha kolay ve keyifli hale getiriyoruz.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">Keşfet</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
              <a href="#categories" className="hover:text-amber-600">
                Kategoriler
              </a>

              <a href="#products" className="hover:text-amber-600">
                Ürünler
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold">Yardım</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
              <a
                href="mailto:info@shopsphere.com"
                className="hover:text-amber-600"
              >
                İletişim
              </a>

              <a href="#" className="hover:text-amber-600">
                Gizlilik Politikası
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-gray-200 pt-6 text-sm text-gray-400">
          © 2026 ShopSphere. Tüm hakları saklıdır.
        </div>
      </footer>
    </main>
  );
}
