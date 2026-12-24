"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import ProductOptionsModal from "@/components/ProductOptionsModal";
import { useCart } from "@/components/CartContext";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/data/products";
import Toast from "@/components/Toast";

type ProductListProps = {
  products: Product[];
};

type FavoriteResponse = {
  favorites: {
    productId: number;
  }[];
};

export default function ProductList({ products }: ProductListProps) {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState<number[]>([]);

  const { addToCart } = useCart();
  const { user, isLoading } = useAuth();

  // Kullanıcının favorilerini backend'den yükle
  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      setFavorites([]);
      return;
    }

    async function fetchFavorites() {
      try {
        const response = await fetch(
          "http://localhost:4000/api/favorites",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Favoriler yüklenemedi.");
        }

        const data: FavoriteResponse = await response.json();

        setFavorites(
          data.favorites.map((favorite) => favorite.productId)
        );
      } catch (error) {
        console.error("Favoriler yüklenirken hata:", error);
      }
    }

    fetchFavorites();
  }, [user, isLoading]);

  // Favoriye ekle / favorilerden çıkar
  async function toggleFavorite(productId: number) {
    if (!user) {
      setToastMessage("Favorilerinizi kullanmak için giriş yapmalısınız.");
      return;
    }

    if (favoriteLoadingIds.includes(productId)) return;

    const isFavorite = favorites.includes(productId);

    setFavoriteLoadingIds((current) => [...current, productId]);

    try {
      const response = await fetch(
        `http://localhost:4000/api/favorites/${productId}`,
        {
          method: isFavorite ? "DELETE" : "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Favori işlemi gerçekleştirilemedi.");
      }

      setFavorites((currentFavorites) =>
        isFavorite
          ? currentFavorites.filter((id) => id !== productId)
          : [...currentFavorites, productId]
      );

      setToastMessage(
        isFavorite
          ? "Ürün favorilerinizden çıkarıldı."
          : "Ürün favorilerinize eklendi."
      );
    } catch (error) {
      console.error("Favori işlemi sırasında hata:", error);
      setToastMessage("Favori işlemi başarısız oldu. Lütfen tekrar deneyin.");
    } finally {
      setFavoriteLoadingIds((current) =>
        current.filter((id) => id !== productId)
      );
    }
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
