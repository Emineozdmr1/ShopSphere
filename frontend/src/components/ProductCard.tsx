
"use client";

import { useState } from "react";
import Link from "next/link";

type ProductCardProps = {
  id: number;
  slug: string;
  title: string;
  category: string;
  price: number;
  emoji: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCart: () => void;
};

export default function ProductCard({
  id,
  slug,
  title,
  category,
  price,
  emoji,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <article className="min-w-0 group">
      {/* ÜRÜN GÖRSELİ */}
      <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#eee9e1] transition group-hover:bg-[#e8dfd3]">

        <Link
          href={`/products/${slug}`}
          className="flex h-full w-full items-center justify-center"
          aria-label={`${title} ürün detaylarını incele`}
        >
          <span className="text-8xl transition duration-500 group-hover:scale-110">
            {emoji}
          </span>
        </Link>

        {/* FAVORİ BUTONU */}
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-110"
        >
          <span className={isFavorite ? "text-red-500" : "text-gray-500"}>
            {isFavorite ? "♥" : "♡"}
          </span>
        </button>
      </div>

      {/* ÜRÜN BİLGİLERİ */}
      <p className="mt-5 text-sm text-gray-500">
        {category}
      </p>

      <Link
        href={`/products/${slug}`}
        className="mt-2 block font-medium transition hover:text-amber-600"
      >
        {title}
      </Link>

      <p className="mt-3 font-semibold">
        {price.toLocaleString("tr-TR", {
          style: "currency",
          currency: "TRY",
        })}
      </p>

      {/* SEPETE EKLE */}
      <button
        type="button"
        onClick={onAddToCart}
        className="mt-4 w-full rounded-full bg-[#252525] px-4 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
      >
        Sepete Ekle
      </button>
    </article>
  );
}
