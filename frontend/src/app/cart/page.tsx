
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import type { Product } from "@/data/products";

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

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Ürünleri backend API üzerinden getir
  useEffect(() => {
    async function getProducts() {
      try {
        const response = await fetch(
          "http://localhost:4000/api/products",
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Ürünler yüklenemedi.");
        }

        const apiProducts: ApiProduct[] = await response.json();

        const mappedProducts: Product[] = apiProducts.map((product) => ({
          id: product.id,
          slug: product.slug,
          title: product.title,
          description: product.description,
          price: Number(product.price),
          stock: product.stock,
          emoji: product.emoji,
          colors: product.colors ?? [],
          sizes: product.sizes ?? [],
          shoeSizes: product.shoeSizes ?? [],
          category: product.category.name,
        }));

        setProducts(mappedProducts);
      } catch (err) {
        console.error("Sepet ürünleri yüklenirken hata:", err);
        setError("Ürün bilgileri yüklenemedi. Lütfen tekrar deneyiniz.");
      } finally {
        setIsLoading(false);
      }
    }

    getProducts();
  }, []);

  // Sepetteki ürünleri API'den gelen ürünlerle eşleştir
  const cartItems = cart.map((item) => {
    const product = products.find(
      (product) => product.id === item.productId
    );

    return {
      ...item,
      product,
    };
  });

  // Sepet toplam fiyatı
  const totalPrice = cartItems.reduce((total, item) => {
    if (!item.product) return total;

    return total + item.product.price * item.quantity;
  }, 0);

  // Toplam ürün adedi
  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="transition hover:text-amber-600">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-[#252525]">Sepetim</span>
        </div>

        {/* Page Heading */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
              Alışverişine devam et
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#252525] md:text-5xl">
              Alışveriş Sepetim
            </h1>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Seçimlerini gözden geçir, alışverişini keyifle tamamla.
            </p>
          </div>

          {!isLoading && !error && cart.length > 0 && (
            <p className="text-sm text-gray-500">
              <span className="font-semibold text-[#252525]">
                {totalQuantity} ürün
              </span>{" "}
              sepetinde
            </p>
          )}
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-24 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#eee9e1] border-t-amber-600" />

            <p className="mt-5 text-sm text-gray-500">
              Sepetin hazırlanıyor...
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
              <span className="text-4xl">⚠️</span>
            </div>

            <h2 className="mt-6 text-xl font-semibold text-[#252525]">
              Bir sorun oluştu
            </h2>

            <p className="mt-3 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-8 rounded-full bg-[#252525] px-8 py-4 text-sm font-medium text-white transition hover:bg-amber-600"
            >
              Tekrar Dene
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty Cart */
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-20 text-center md:py-28">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f5f1eb]">
              <span className="text-5xl">🛍️</span>
            </div>

            <h2 className="mt-8 text-2xl font-semibold text-[#252525]">
              Sepetin seni bekliyor
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              Henüz sepetine bir ürün eklemedin. Sana özel seçkileri
              keşfet ve alışveriş keyfine başla.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#252525] px-8 py-4 text-sm font-medium text-white transition duration-300 hover:bg-amber-600"
            >
              Ürünleri Keşfet
              <span>→</span>
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
            {/* Cart Items */}
            <section className="space-y-5">
              <div className="rounded-2xl border border-[#eee9e1] bg-white px-6 py-5">
                <h2 className="font-semibold text-[#252525]">
                  Sepetindeki Ürünler
                </h2>
              </div>

              {cartItems.map((item) => {
                if (!item.product) return null;

                return (
                  <article
                    key={`${item.productId}-${item.option}`}
                    className="rounded-3xl border border-[#eee9e1] bg-white p-5 transition duration-300 hover:shadow-md sm:p-7"
                  >
                    <div className="flex flex-col gap-6 sm:flex-row">
                      {/* Product Visual */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#eee9e1] transition hover:bg-[#e8dfd3] sm:h-40 sm:w-40"
                      >
                        <span className="text-6xl transition duration-500 hover:scale-110">
                          {item.product.emoji}
                        </span>
                      </Link>

                      {/* Product Info */}
                      <div className="flex flex-1 flex-col justify-between gap-5">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-widest text-gray-400">
                            {item.product.category}
                          </p>

                          <Link
                            href={`/products/${item.product.slug}`}
                            className="mt-2 block text-lg font-semibold text-[#252525] transition hover:text-amber-600"
                          >
                            {item.product.title}
                          </Link>

                          <p className="mt-3 text-sm text-gray-500">
                            Seçenek: {item.option}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4">
                          {/* Quantity Control */}
                          <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                            <button
                              type="button"
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.option,
                                  item.quantity - 1
                                )
                              }
                              aria-label="Ürün adedini azalt"
                              className="flex h-10 w-10 items-center justify-center rounded-lg text-xl font-medium text-[#252525] transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:text-gray-300"
                            >
                              −
                            </button>

                            <span className="flex h-10 min-w-12 items-center justify-center text-base font-semibold text-[#252525]">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.option,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Ürün adedini artır"
                              className="flex h-10 w-10 items-center justify-center rounded-lg text-xl font-medium text-[#252525] transition hover:bg-amber-100 hover:text-amber-700 active:scale-95"
                            >
                              +
                            </button>
                          </div>

                          {/* Remove Button */}
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.option)
                            }
                            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-red-500"
                          >
                            <span>×</span>
                            Ürünü kaldır
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="flex shrink-0 flex-row items-center justify-between border-t border-gray-100 pt-5 sm:flex-col sm:items-end sm:justify-start sm:border-t-0 sm:pt-0">
                        <p className="text-xs text-gray-400">
                          Birim fiyat
                        </p>

                        <p className="mt-1 font-medium text-gray-500">
                          {item.product.price.toLocaleString("tr-TR", {
                            style: "currency",
                            currency: "TRY",
                          })}
                        </p>

                        <p className="mt-3 text-lg font-semibold text-[#252525]">
                          {(item.product.price * item.quantity).toLocaleString(
                            "tr-TR",
                            {
                              style: "currency",
                              currency: "TRY",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}

              <Link
                href="/"
                className="inline-flex items-center gap-3 pt-3 text-sm font-medium text-gray-500 transition hover:text-amber-600"
              >
                <span>←</span>
                Alışverişe devam et
              </Link>
            </section>

            {/* Order Summary */}
            <aside className="rounded-3xl border border-[#eee9e1] bg-white p-7 shadow-sm lg:sticky lg:top-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
                Siparişin
              </p>

              <h2 className="mt-3 text-2xl font-semibold text-[#252525]">
                Sipariş Özeti
              </h2>

              <div className="mt-8 space-y-5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Ürün adedi</span>
                  <span className="font-medium text-[#252525]">
                    {totalQuantity}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Ara toplam</span>
                  <span className="font-medium text-[#252525]">
                    {totalPrice.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Kargo</span>
                  <span className="text-xs">Ödeme adımında hesaplanır</span>
                </div>
              </div>

              <div className="my-7 border-t border-dashed border-gray-200" />

              <div className="flex items-center justify-between">
                <span className="font-medium text-[#252525]">
                  Ürünler Toplamı
                </span>

                <span className="text-xl font-bold text-[#252525]">
                  {totalPrice.toLocaleString("tr-TR", {
                    style: "currency",
                    currency: "TRY",
                  })}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-400">
                Kargo ve varsa diğer ücretler ödeme aşamasında hesaplanacaktır.
              </p>

              <button
                type="button"
                disabled
                className="mt-8 w-full cursor-not-allowed rounded-full bg-gray-300 px-6 py-4 text-sm font-medium text-gray-600"
              >
                Siparişi Tamamla
                <span className="ml-2">→</span>
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
                <span>♧</span>
                Güvenli alışveriş deneyimi
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
