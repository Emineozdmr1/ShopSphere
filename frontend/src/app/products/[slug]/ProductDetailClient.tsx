
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/products";
import ProductOptionsModal from "@/components/ProductOptionsModal";
import { useCart } from "@/components/CartContext";
import Toast from "@/components/Toast";

export default function ProductDetailClient({
  product,
}: {
  product: Product;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { addToCart } = useCart();

 function handleAddToCart(option: string) {
  addToCart(product.id, option);
  setIsModalOpen(false);
  setToastMessage("Ürün başarıyla sepetinize eklendi.");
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
          {/* Ürün görseli */}
          <div className="relative min-h-[450px] overflow-hidden rounded-3xl bg-[#eee9e1]">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
                unoptimized
              />
            ) : (
              <div className="flex min-h-[450px] items-center justify-center">
                <span className="text-[160px]">{product.emoji}</span>
              </div>
            )}
          </div>

          {/* Ürün bilgileri */}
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

            {product.colors && product.colors.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">Renk seçenekleri</h3>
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

            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">Beden seçenekleri</h3>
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

            {product.shoeSizes && product.shoeSizes.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-medium">Numara seçenekleri</h3>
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
              onClick={() => setIsModalOpen(true)}
              disabled={product.stock <= 0}
              className="mt-8 rounded-full bg-[#252525] px-8 py-4 font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {product.stock > 0 ? "Sepete Ekle" : "Stokta Yok"}
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <ProductOptionsModal
          product={product}
          onClose={() => setIsModalOpen(false)}
          onAddToCart={handleAddToCart}
        />
      )}
      {toastMessage && (
        <Toast
          message={toastMessage}
          onClose={() => setToastMessage("")}
        />
      )}
    </main>
  );
  
}
