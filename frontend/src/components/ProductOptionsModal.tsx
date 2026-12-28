
"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/data/products";

type ProductOptionsModalProps = {
  product: Product;
  onClose: () => void;
  onAddToCart: (option: string) => void;
};

export default function ProductOptionsModal({
  product,
  onClose,
  onAddToCart,
}: ProductOptionsModalProps) {
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedShoeSize, setSelectedShoeSize] = useState("");
  const [error, setError] = useState("");

  function handleSubmit() {
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      setError("Lütfen bir renk seçiniz.");
      return;
    }

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      setError("Lütfen bir beden seçiniz.");
      return;
    }

    if (
      product.shoeSizes &&
      product.shoeSizes.length > 0 &&
      !selectedShoeSize
    ) {
      setError("Lütfen ayakkabı numarası seçiniz.");
      return;
    }

    const option = [
      selectedColor,
      selectedSize,
      selectedShoeSize,
    ]
      .filter(Boolean)
      .join(" / ");

    onAddToCart(option || "Standart");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Pencereyi kapat"
          className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-gray-500 shadow-sm transition hover:bg-gray-100 hover:text-black"
        >
          ×
        </button>

        <div className="grid md:grid-cols-2">
          {/* Ürün görsel alanı */}
          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden bg-[#eee9e1] p-6 md:min-h-[500px]">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-6 transition duration-500 hover:scale-105"
                unoptimized
              />
            ) : (
              <span className="text-8xl transition duration-500 hover:scale-110 md:text-9xl">
                {product.emoji}
              </span>
            )}
          </div>

          {/* Ürün detayları */}
          <div className="flex flex-col justify-center p-6 md:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
              {product.category}
            </p>

            <h2
              id="product-modal-title"
              className="mt-3 text-2xl font-semibold leading-snug text-[#252525] md:text-3xl"
            >
              {product.title}
            </h2>

            <p className="mt-4 text-2xl font-semibold text-[#252525]">
              {product.price.toLocaleString("tr-TR", {
                style: "currency",
                currency: "TRY",
              })}
            </p>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              {product.description}
            </p>

            <div className="my-6 border-t border-gray-100" />

            {/* Renk seçimi */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 text-sm font-medium text-[#252525]">
                  Renk
                  <span className="ml-2 font-normal text-gray-500">
                    {selectedColor || "Seçim yapınız"}
                  </span>
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        setError("");
                      }}
                      className={`rounded-full border px-4 py-2 text-sm transition ${
                        selectedColor === color
                          ? "border-[#252525] bg-[#252525] text-white"
                          : "border-gray-200 text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Beden seçimi */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 text-sm font-medium text-[#252525]">
                  Beden
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setError("");
                      }}
                      className={`min-w-12 rounded-lg border px-4 py-3 text-sm transition ${
                        selectedSize === size
                          ? "border-[#252525] bg-[#252525] text-white"
                          : "border-gray-200 text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Ayakkabı numarası */}
            {product.shoeSizes && product.shoeSizes.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 text-sm font-medium text-[#252525]">
                  Numara
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.shoeSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedShoeSize(String(size));
                        setError("");
                      }}
                      className={`min-w-12 rounded-lg border px-3 py-3 text-sm transition ${
                        selectedShoeSize === String(size)
                          ? "border-[#252525] bg-[#252525] text-white"
                          : "border-gray-200 text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <p className="mb-4 text-sm text-red-600">{error}</p>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full rounded-full bg-[#252525] px-6 py-4 text-sm font-medium text-white transition duration-300 hover:bg-amber-600"
            >
              Sepete Ekle
              <span className="ml-2">→</span>
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              ShopSphere · Alışverişin yeni dünyası
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
