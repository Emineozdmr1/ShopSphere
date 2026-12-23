
import { products } from "@/data/products";
import { notFound } from "next/navigation";
import Link from "next/link";

type ProductDetailProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailProps) {
  const { slug } = await params;

  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-16 text-[#252525]">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/"
          className="text-sm text-gray-500 transition hover:text-amber-600"
        >
          ← Alışverişe geri dön
        </Link>

        <div className="mt-10 grid gap-12 lg:grid-cols-2">

          {/* ÜRÜN GÖRSELİ */}
          <div className="flex min-h-[450px] items-center justify-center rounded-3xl bg-[#eee9e1]">
            <span className="text-[160px]">
              {product.emoji}
            </span>
          </div>

          {/* ÜRÜN BİLGİLERİ */}
          <div className="flex flex-col justify-center">

            <p className="text-sm font-medium uppercase tracking-widest text-amber-600">
              {product.category}
            </p>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight">
              {product.title}
            </h1>

            <p className="mt-6 text-2xl font-semibold">
              {product.price.toLocaleString("tr-TR", {
                style: "currency",
                currency: "TRY",
              })}
            </p>

            <p className="mt-8 leading-7 text-gray-600">
              {product.description}
            </p>

            {/* RENKLER */}
            {product.colors && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">
                  Renk seçenekleri
                </h3>

                <div className="mt-3 flex flex-wrap gap-3">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* BEDENLER */}
            {product.sizes && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">
                  Beden seçenekleri
                </h3>

                <div className="mt-3 flex flex-wrap gap-3">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* AYAKKABI NUMARALARI */}
            {product.shoeSizes && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">
                  Numara seçenekleri
                </h3>

                <div className="mt-3 flex flex-wrap gap-3">
                  {product.shoeSizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-8 text-sm text-green-700">
              Stokta {product.stock} adet mevcut
            </p>

            <button
              type="button"
              className="mt-8 rounded-full bg-[#252525] px-8 py-4 font-medium text-white transition hover:bg-amber-600"
            >
              Sepete Ekle
            </button>

          </div>
        </div>
      </div>
    </main>
  );
}
