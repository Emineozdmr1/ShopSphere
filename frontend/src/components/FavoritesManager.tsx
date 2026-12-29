
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { API_BASE_URL } from "@/lib/api";

type FavoriteProduct = {
  id: number;
  slug: string;
  title: string;
  description: string;
  price: string | number;
  emoji: string;
  imageUrl?: string | null;
  category: {
    name: string;
  };
};

type FavoriteItem = {
  id: number;
  productId: number;
  product: FavoriteProduct;
};

export default function FavoritesManager() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function fetchFavorites() {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/favorites`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Favorileriniz yüklenemedi.");
      }

      const data = await response.json();
      setFavorites(data.favorites);
    } catch (err) {
      console.error("Favoriler yüklenirken hata:", err);
      setError("Favorileriniz yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchFavorites();
  }, []);

  async function removeFavorite(productId: number) {
    try {
      setRemovingId(productId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/favorites/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Favori kaldırma işlemi başarısız.");
      }

      setFavorites((current) =>
        current.filter((favorite) => favorite.productId !== productId)
      );

      setMessage("Ürün favorilerinizden kaldırıldı.");
    } catch (err) {
      console.error("Favori kaldırma hatası:", err);
      setError("Ürün favorilerinizden kaldırılamadı.");
    } finally {
      setRemovingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Favorileriniz yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">Favorilerim</h3>
          <p className="mt-2 text-sm text-gray-500">
            Beğendiğiniz ürünleri burada görüntüleyebilirsiniz.
          </p>
        </div>

        <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
          {favorites.length} ürün
        </span>
      </div>

      {message && (
        <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            type="button"
            onClick={fetchFavorites}
            className="ml-2 font-medium underline"
          >
            Tekrar dene
          </button>
        </div>
      )}

      {favorites.length === 0 && !error ? (
        <div className="rounded-2xl bg-[#faf9f6] px-6 py-12 text-center">
          <div className="text-5xl text-gray-300">♡</div>

          <h4 className="mt-5 font-semibold">
            Henüz favori ürününüz yok
          </h4>

          <p className="mt-2 text-sm text-gray-500">
            Beğendiğiniz ürünleri kalp simgesine tıklayarak favorilerinize ekleyebilirsiniz.
          </p>

          <a
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Ürünleri Keşfet
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((favorite) => {
            const product = favorite.product;

            return (
              <article
                key={favorite.id}
                className="overflow-hidden rounded-2xl border border-gray-100 transition hover:shadow-md"
              >
                <a
                  href={`/products/${product.slug}`}
                  className="relative flex h-48 items-center justify-center bg-[#eee9e1] transition hover:bg-[#e8dfd3]"
                >
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-contain p-4"
                      unoptimized
                    />
                  ) : (
                    <span className="text-7xl">{product.emoji}</span>
                  )}
                </a>

                <div className="p-5">
                  <p className="text-xs text-gray-500">
                    {product.category.name}
                  </p>

                  <a
                    href={`/products/${product.slug}`}
                    className="mt-2 block font-medium transition hover:text-amber-600"
                  >
                    {product.title}
                  </a>

                  <p className="mt-3 font-semibold">
                    {Number(product.price).toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFavorite(product.id)}
                    disabled={removingId === product.id}
                    className="mt-5 w-full rounded-full border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    {removingId === product.id
                      ? "Kaldırılıyor..."
                      : "♥ Favorilerden Kaldır"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
