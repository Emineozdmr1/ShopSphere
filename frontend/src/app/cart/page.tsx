
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/components/CartContext";
import type { Product } from "@/data/products";
import { API_BASE_URL } from "@/lib/api";

const API_URL = API_BASE_URL;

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

type Address = {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string | null;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
};

export default function CartPage() {
  const router = useRouter();

  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);

  const [error, setError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    async function getProducts() {
      try {
        const response = await fetch(`${API_URL}/products`, {
          cache: "no-store",
        });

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
          imageUrl: product.imageUrl,
          colors: product.colors ?? [],
          sizes: product.sizes ?? [],
          shoeSizes: product.shoeSizes ?? [],
          category: product.category.name,
          targetAudience: product.targetAudience ?? "UNISEX",
          isFeatured: product.isFeatured ?? false,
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

  useEffect(() => {
    loadAddresses();
  }, []);

  async function loadAddresses() {
    setIsAddressLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/addresses`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Sipariş oluşturmak için önce hesabınıza giriş yapmalısınız."
          );
        }

        throw new Error(data.message || "Adresler yüklenemedi.");
      }

      const loadedAddresses: Address[] = data.addresses ?? [];

      setAddresses(loadedAddresses);

      const defaultAddress = loadedAddresses.find(
        (address) => address.isDefault
      );

      setSelectedAddressId(
        String(defaultAddress?.id ?? loadedAddresses[0]?.id ?? "")
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Adresler yüklenirken bir hata oluştu."
      );
    } finally {
      setIsAddressLoading(false);
    }
  }

  const cartItems = cart.map((item) => {
    const product = products.find(
      (product) => product.id === item.productId
    );

    return {
      ...item,
      product,
    };
  });

  const totalPrice = cartItems.reduce((total, item) => {
    if (!item.product) return total;

    return total + item.product.price * item.quantity;
  }, 0);

  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const hasMissingProducts = cartItems.some((item) => !item.product);


async function handleCheckout() {
  if (isOrdering || cart.length === 0) {
    return;
  }

  setError("");

  if (hasMissingProducts) {
    setError(
      "Sepetinizde artık mevcut olmayan bir ürün bulunuyor. Lütfen sepetinizi kontrol edin."
    );
    return;
  }

  if (!selectedAddressId) {
    setError("Lütfen bir teslimat adresi seçiniz.");
    return;
  }

  setIsOrdering(true);

  try {
    const requestBody = {
      addressId: Number(selectedAddressId),
      items: cart.map((item) => ({
        productId: item.productId,
        option: item.option,
        quantity: item.quantity,
      })),
    };

    // Aynı sepet ve adres için önceki anahtarı yeniden kullan
    const storageKey = "shopsphere-pending-order";
    const requestFingerprint = JSON.stringify(requestBody);

    let idempotencyKey: string;

    const savedRequest = sessionStorage.getItem(storageKey);

    if (savedRequest) {
      try {
        const parsedRequest = JSON.parse(savedRequest);

        if (
          parsedRequest.fingerprint === requestFingerprint &&
          typeof parsedRequest.key === "string"
        ) {
          idempotencyKey = parsedRequest.key;
        } else {
          idempotencyKey = crypto.randomUUID();
        }
      } catch {
        idempotencyKey = crypto.randomUUID();
      }
    } else {
      idempotencyKey = crypto.randomUUID();
    }

    // Yeni anahtarı istekten önce sakla
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        key: idempotencyKey,
        fingerprint: requestFingerprint,
      })
    );
    const response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(
          "Sipariş vermek için hesabınıza giriş yapmalısınız."
        );
      }

      throw new Error(
        data.message || "Sipariş oluşturulamadı. Lütfen tekrar deneyiniz."
      );
    }

    const createdOrder = data.order ?? data;

    setOrderNumber(createdOrder.orderNumber ?? "");
    setOrderSuccess(true);

    // Başarılı siparişten sonra bekleyen anahtarı temizle
    sessionStorage.removeItem(storageKey);

    clearCart();
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Sipariş oluşturulurken bir hata oluştu."
    );
  } finally {
    setIsOrdering(false);
  }
}


  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="transition hover:text-amber-600">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-[#252525]">Sepetim</span>
        </div>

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

        {orderSuccess ? (
          <div className="mt-12 rounded-3xl border border-green-100 bg-white px-6 py-20 text-center shadow-sm md:py-28">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-5xl text-green-600">
              ✓
            </div>

            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-green-600">
              Siparişin oluşturuldu
            </p>

            <h2 className="mt-3 text-3xl font-semibold text-[#252525]">
              Teşekkür ederiz!
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              Siparişin başarıyla alındı. Sipariş bilgilerini hesabından takip edebilirsin.
            </p>

            {orderNumber && (
              <div className="mx-auto mt-8 inline-flex rounded-xl bg-[#f5f1eb] px-6 py-4">
                <span className="text-sm text-gray-500">
                  Sipariş numaran:
                </span>
                <span className="ml-2 font-semibold text-[#252525]">
                  {orderNumber}
                </span>
              </div>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/profile"
                className="rounded-full bg-[#252525] px-8 py-4 text-sm font-medium text-white transition hover:bg-amber-600"
              >
                Siparişlerimi Gör
              </Link>

              <Link
                href="/"
                className="rounded-full border border-gray-200 px-8 py-4 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Alışverişe Devam Et
              </Link>
            </div>
          </div>
        ) : isLoading ? (
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-24 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#eee9e1] border-t-amber-600" />

            <p className="mt-5 text-sm text-gray-500">
              Sepetin hazırlanıyor...
            </p>
          </div>
        ) : error && cart.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
              ⚠️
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
          <div className="mt-12 rounded-3xl border border-[#eee9e1] bg-white px-6 py-20 text-center md:py-28">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f5f1eb]">
              <span className="text-5xl">🛍️</span>
            </div>

            <h2 className="mt-8 text-2xl font-semibold text-[#252525]">
              Sepetin seni bekliyor
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              Henüz sepetine bir ürün eklemedin. Sana özel seçkileri keşfet ve alışveriş keyfine başla.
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
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#eee9e1] transition hover:bg-[#e8dfd3] sm:h-40 sm:w-40"
                      >
                        {item.product.imageUrl ? (
                          <Image
                            src={item.product.imageUrl}
                            alt={item.product.title}
                            fill
                            sizes="160px"
                            className="object-contain p-3 transition duration-500 hover:scale-110"
                            unoptimized
                          />
                        ) : (
                          <span className="text-6xl transition duration-500 hover:scale-110">
                            {item.product.emoji}
                          </span>
                        )}
                      </Link>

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
                          <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                            <button
                              type="button"
                              disabled={item.quantity <= 1 || isOrdering}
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
                              disabled={isOrdering || item.quantity >= item.product.stock}
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.option,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Ürün adedini artır"
                              className="flex h-10 w-10 items-center justify-center rounded-lg text-xl font-medium text-[#252525] transition hover:bg-amber-100 hover:text-amber-700 active:scale-95 disabled:cursor-not-allowed disabled:text-gray-300"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={isOrdering}
                            onClick={() =>
                              removeFromCart(item.productId, item.option)
                            }
                            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                          >
                            <span>×</span>
                            Ürünü kaldır
                          </button>
                        </div>

                        {item.quantity > item.product.stock && (
                          <p className="text-xs text-red-500">
                            Stokta yalnızca {item.product.stock} adet bulunuyor.
                          </p>
                        )}
                      </div>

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
                  <span className="font-medium text-green-600">
                    Ücretsiz
                  </span>
                </div>
              </div>

              <div className="my-7 border-t border-dashed border-gray-200" />

              <div className="flex items-center justify-between">
                <span className="font-medium text-[#252525]">
                  Genel Toplam
                </span>

                <span className="text-xl font-bold text-[#252525]">
                  {totalPrice.toLocaleString("tr-TR", {
                    style: "currency",
                    currency: "TRY",
                  })}
                </span>
              </div>

              <div className="mt-8 border-t border-gray-100 pt-7">
                <h3 className="font-semibold text-[#252525]">
                  Teslimat Adresi
                </h3>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Siparişinin gönderileceği kayıtlı adresi seç.
                </p>

                {isAddressLoading ? (
                  <p className="mt-5 text-sm text-gray-500">
                    Adresler yükleniyor...
                  </p>
                ) : addresses.length === 0 ? (
                  <div className="mt-5 rounded-xl bg-amber-50 p-4">
                    <p className="text-sm leading-6 text-gray-600">
                      Teslimat adresin bulunmuyor. Sipariş vermek için önce hesabına giriş yapıp adres eklemelisin.
                    </p>

                    <Link
                      href="/profile"
                      className="mt-4 inline-flex text-sm font-semibold text-amber-700 hover:text-amber-800"
                    >
                      Adreslerimi Yönet →
                    </Link>

                    <button
                      type="button"
                      onClick={loadAddresses}
                      className="mt-3 block text-xs text-gray-500 underline"
                    >
                      Adresleri Tekrar Yükle
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className={`block cursor-pointer rounded-xl border p-4 transition ${
                          selectedAddressId === String(address.id)
                            ? "border-amber-400 bg-amber-50 ring-1 ring-amber-100"
                            : "border-gray-200 hover:border-amber-200"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="deliveryAddress"
                            value={address.id}
                            checked={selectedAddressId === String(address.id)}
                            onChange={(e) =>
                              setSelectedAddressId(e.target.value)
                            }
                            className="mt-1 accent-amber-600"
                          />

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#252525]">
                                {address.label}
                              </span>

                              {address.isDefault && (
                                <span className="rounded-full bg-white px-2 py-1 text-[10px] font-medium text-amber-700">
                                  Varsayılan
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-xs font-medium text-gray-600">
                              {address.recipientName}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {address.phone}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-gray-500">
                              {address.neighborhood &&
                                `${address.neighborhood}, `}
                              {address.addressLine}
                              <br />
                              {address.district} / {address.city}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}

                    <Link
                      href="/profile"
                      className="inline-flex pt-2 text-xs font-medium text-amber-700 transition hover:text-amber-800"
                    >
                      + Yeni adres ekle veya adreslerini yönet
                    </Link>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-6 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-600">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckout}
                disabled={
                  isOrdering ||
                  isAddressLoading ||
                  addresses.length === 0 ||
                  !selectedAddressId ||
                  hasMissingProducts ||
                  cartItems.some(
                    (item) => item.product && item.quantity > item.product.stock
                  )
                }
                className="mt-8 w-full rounded-full bg-[#252525] px-6 py-4 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
              >
                {isOrdering ? (
                  <span className="inline-flex items-center justify-center gap-3">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Sipariş Oluşturuluyor...
                  </span>
                ) : (
                  <>
                    Siparişi Tamamla
                    <span className="ml-2">→</span>
                  </>
                )}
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
