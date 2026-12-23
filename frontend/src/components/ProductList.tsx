
"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import ProductOptionsModal from "@/components/ProductOptionsModal";
import { useCart } from "@/components/CartContext";
import type { Product } from "@/data/products";
import Toast from "@/components/Toast";

type ProductListProps = {
  products: Product[];
};

export default function ProductList({ products }: ProductListProps) {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const { addToCart } = useCart();

  function toggleFavorite(productId: number) {
    setFavorites((currentFavorites) =>
      currentFavorites.includes(productId)
        ? currentFavorites.filter((id) => id !== productId)
        : [...currentFavorites, productId]
    );
  }

  function handleAddToCart(productId: number, option: string) {
  addToCart(productId, option);

  setSelectedProduct(null);
  setToastMessage("Ürün başarıyla sepetinize eklendi.");
}

  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            slug={product.slug}
            title={product.title}
            category={product.category}
            price={product.price}
            emoji={product.emoji}
            isFavorite={favorites.includes(product.id)}
            onToggleFavorite={() => toggleFavorite(product.id)}
            onAddToCart={() => setSelectedProduct(product)}
          />
        ))}
      </div>

      {selectedProduct && (
        <ProductOptionsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(option) =>
            handleAddToCart(selectedProduct.id, option)
          }
        />
      )}
      {toastMessage && (
  <Toast
    message={toastMessage}
    onClose={() => setToastMessage("")}
  />
)}
    </>
  );
}
