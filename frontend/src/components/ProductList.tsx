
"use client";

import { useEffect, useMemo, useState } from "react";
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

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [subcategoryFilter, setSubcategoryFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");

  const { addToCart } = useCart();
  const { user, isLoading } = useAuth();

  // Ürünlerden kategori seçeneklerini oluştur
  const categories = useMemo(() => {
    const categoryMap = new Map<string, string>();

    products.forEach((product) => {
      const key = product.categoryId
        ? String(product.categoryId)
        : product.category;

      categoryMap.set(key, product.category);
    });

    return Array.from(categoryMap, ([id, name]) => ({ id, name })).sort(
      (a, b) => a.name.localeCompare(b.name, "tr")
    );
  }, [products]);

  // Seçilen kategoriye ait alt kategorileri oluştur
  const subcategories = useMemo(() => {
    const subcategoryMap = new Map<
      string,
      { id: string; name: string }
    >();

    products.forEach((product) => {
      const productCategoryKey = product.categoryId
        ? String(product.categoryId)
        : product.category;

      if (
        categoryFilter !== "ALL" &&
        productCategoryKey !== categoryFilter
      ) {
        return;
      }

      if (!product.subcategory) return;

      subcategoryMap.set(String(product.subcategory.id), {
        id: String(product.subcategory.id),
        name: product.subcategory.name,
      });
    });

    return Array.from(subcategoryMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "tr")
    );
  }, [products, categoryFilter]);

  // Kategori, alt kategori ve arama filtrelerini uygula
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productCategoryKey = product.categoryId
        ? String(product.categoryId)
        : product.category;

      const matchesCategory =
        categoryFilter === "ALL" ||
        productCategoryKey === categoryFilter;

      const matchesSubcategory =
        subcategoryFilter === "ALL" ||
        String(product.subcategoryId ?? product.subcategory?.id) ===
          subcategoryFilter;

      const search = searchTerm.trim().toLocaleLowerCase("tr");

      const matchesSearch =
        search === "" ||
        product.title.toLocaleLowerCase("tr").includes(search) ||
        product.description.toLocaleLowerCase("tr").includes(search) ||
        product.category.toLocaleLowerCase("tr").includes(search) ||
        product.subcategory?.name.toLocaleLowerCase("tr").includes(search);

      return (
        matchesCategory &&
        matchesSubcategory &&
        matchesSearch
      );
    });
  }, [products, categoryFilter, subcategoryFilter, searchTerm]);

  // Filtrelenmiş ürünleri seçilen kritere göre sırala
  const sortedProducts = useMemo(() => {
    const result = [...filteredProducts];

    if (sortOrder === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOrder === "name-asc") {
      result.sort((a, b) => a.title.localeCompare(b.title, "tr"));
    }

    return result;
  }, [filteredProducts, sortOrder]);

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

  function handleCategoryChange(value: string) {
    setCategoryFilter(value);
    setSubcategoryFilter("ALL");
  }

  function resetFilters() {
    setCategoryFilter("ALL");
    setSubcategoryFilter("ALL");
    setSearchTerm("");
    setSortOrder("default");
  }

  return (
    <>
      {/* Ürün filtreleme alanı */}
      <section className="mt-12">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-600">
              ShopSphere Collection
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#252525] sm:text-3xl">
              Ürünleri Keşfet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Tarzına uygun ürünleri kolayca bul.
            </p>
          </div>

          <p className="text-sm text-gray-500">
            <span className="font-semibold text-[#252525]">
              {sortedProducts.length}
            </span>{" "}
            ürün listeleniyor
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {/* Ürün arama */}
            <div>
              <label
                htmlFor="product-search"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Ürün Ara
              </label>

              <input
                id="product-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Ürün adı veya açıklama..."
                className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            {/* Ana kategori */}
            <div>
              <label
                htmlFor="category-filter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Kategori
              </label>

              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(event) =>
                  handleCategoryChange(event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              >
                <option value="ALL">Tüm Kategoriler</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Alt kategori */}
            <div>
              <label
                htmlFor="subcategory-filter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Alt Kategori
              </label>

              <select
                id="subcategory-filter"
                value={subcategoryFilter}
                onChange={(event) =>
                  setSubcategoryFilter(event.target.value)
                }
                disabled={subcategories.length === 0}
                className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="ALL">Tüm Alt Kategoriler</option>

                {subcategories.map((subcategory) => (
                  <option key={subcategory.id} value={subcategory.id}>
                    {subcategory.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sıralama */}
            <div>
              <label
                htmlFor="sort-filter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Sıralama
              </label>

              <select
                id="sort-filter"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              >
                <option value="default">Varsayılan Sıralama</option>
                <option value="price-asc">Fiyat: Artan</option>
                <option value="price-desc">Fiyat: Azalan</option>
                <option value="name-asc">İsim: A'dan Z'ye</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-gray-500 transition hover:text-amber-600"
            >
              Filtreleri Temizle
            </button>
          </div>
        </div>
      </section>

      {/* Ürün listesi */}
      {sortedProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              slug={product.slug}
              title={product.title}
              category={product.category}
              price={product.price}
              emoji={product.emoji}
              imageUrl={product.imageUrl}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={() => toggleFavorite(product.id)}
              onAddToCart={() => setSelectedProduct(product)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-gray-200 bg-[#faf9f6] px-6 py-16 text-center">
          <div className="text-4xl">🔎</div>

          <h3 className="mt-4 text-lg font-semibold text-[#252525]">
            Aradığın ürün bulunamadı
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Farklı bir arama yapabilir veya filtreleri temizleyebilirsin.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-xl bg-[#252525] px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Filtreleri Temizle
          </button>
        </div>
      )}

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
