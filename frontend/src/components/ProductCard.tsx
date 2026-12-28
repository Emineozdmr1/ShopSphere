
"use client";

import Link from "next/link";
import Image from "next/image";

type ProductCardProps = {
  id: number;
  slug: string;
  title: string;
  category: string;
  price: number;
  emoji: string;
  imageUrl?: string | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCart: () => void;
};

export default function ProductCard({
  slug,
  title,
  category,
  price,
  emoji,
  imageUrl,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}: ProductCardProps) {
  return (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-2xl bg-[#f0ede7]">
        <Link
          href={`/products/${slug}`}
          aria-label={`${title} ürün detaylarını incele`}
          className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <span className="text-7xl transition-transform duration-500 group-hover:scale-110">
              {emoji}
            </span>
          )}
        </Link>

        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#555] backdrop-blur-sm">
          {category}
        </span>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl shadow-sm backdrop-blur-sm transition hover:scale-110"
        >
          <span className={isFavorite ? "text-red-500" : "text-gray-600"}>
            {isFavorite ? "♥" : "♡"}
          </span>
        </button>
      </div>

      <div className="px-1 pt-4">
        <Link
          href={`/products/${slug}`}
          className="block truncate text-sm font-medium text-[#252525] transition hover:text-amber-700 sm:text-base"
        >
          {title}
        </Link>

        <p className="mt-2 text-sm font-semibold text-[#252525]">
          {price.toLocaleString("tr-TR", {
            style: "currency",
            currency: "TRY",
          })}
        </p>

        <button
          type="button"
          onClick={onAddToCart}
          className="mt-4 w-full rounded-full border border-[#252525] bg-[#252525] px-3 py-3 text-xs font-medium text-white transition hover:border-amber-600 hover:bg-amber-600 sm:text-sm"
        >
          Sepete Ekle
        </button>
      </div>
    </article>
  );
}
