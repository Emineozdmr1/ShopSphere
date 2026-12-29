"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/lib/api";

const API_URL = API_BASE_URL;

type Subcategory = {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
};

type Category = {
  id: number;
  name: string;
  slug: string;
  subcategories: Subcategory[];
};

type Product = {
  id: number;
  slug: string;
  title: string;
  description: string;
  price: number | string;
  stock: number;
  imageUrl: string | null;
  emoji: string;
  colors: string[];
  sizes: string[];
  shoeSizes: number[];
  isActive: boolean;
  isFeatured: boolean;
  categoryId: number;
  category: Category;
  subcategoryId: number | null;
  subcategory: Subcategory | null;
  createdAt: string;
  updatedAt: string;
};

type ProductForm = {
  title: string;
  description: string;
  price: string;
  stock: string;
  imageUrl: string;
  emoji: string;
  colors: string;
  sizes: string;
  shoeSizes: string;
  categoryId: string;
  subcategoryId: string;
  isActive: boolean;
  isFeatured: boolean;
};

const emptyForm: ProductForm = {
  title: "",
  description: "",
  price: "",
  stock: "0",
  imageUrl: "",
  emoji: "🛍️",
  colors: "",
  sizes: "",
  shoeSizes: "",
  categoryId: "",
  subcategoryId: "",
  isActive: true,
  isFeatured: false,
};

const formatPrice = (price: number | string) =>
  Number(price).toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY",
  });

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("tr-TR");

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Beklenmeyen bir hata oluştu.";
}

export default function AdminProductsPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [subcategoryFilter, setSubcategoryFilter] = useState("ALL");

  const pageSize = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [imageError, setImageError] = useState(false);

  const selectedCategory = categories.find(
    (category) => String(category.id) === form.categoryId
  );

  const availableSubcategories = selectedCategory?.subcategories ?? [];

  const filterSubcategories =
    categoryFilter === "ALL"
      ? categories.flatMap((category) => category.subcategories)
      : categories.find(
          (category) => String(category.id) === categoryFilter
        )?.subcategories ?? [];

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [productResponse, categoryResponse] = await Promise.all([
        fetch(`${API_URL}/admin/products`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API_URL}/admin/categories`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const productData = await productResponse.json();
      const categoryData = await categoryResponse.json();

      if (!productResponse.ok) {
        throw new Error(productData.message || "Ürünler alınamadı.");
      }

      if (!categoryResponse.ok) {
        throw new Error(categoryData.message || "Kategoriler alınamadı.");
      }

      setProducts(productData.products ?? []);
      setCategories(categoryData.categories ?? []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    fetchData();
  }, [user, authLoading, fetchData]);

  const stats = useMemo(() => {
    const active = products.filter((p) => p.isActive);
    const inactive = products.filter((p) => !p.isActive);
    const lowStock = products.filter(
      (p) => p.isActive && p.stock <= 5
    );
    const featured = products.filter((p) => p.isFeatured);

    return {
      total: products.length,
      active: active.length,
      inactive: inactive.length,
      lowStock: lowStock.length,
      featured: featured.length,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (query) {
      result = result.filter(
        (product) =>
          product.title.toLocaleLowerCase("tr-TR").includes(query) ||
          product.slug.toLocaleLowerCase("tr-TR").includes(query) ||
          String(product.id).includes(query) ||
          product.category?.name
            .toLocaleLowerCase("tr-TR")
            .includes(query) ||
          product.subcategory?.name
            .toLocaleLowerCase("tr-TR")
            .includes(query)
      );
    }

    if (categoryFilter !== "ALL") {
      result = result.filter(
        (product) => String(product.categoryId) === categoryFilter
      );
    }

    if (subcategoryFilter !== "ALL") {
      result = result.filter(
        (product) => String(product.subcategoryId) === subcategoryFilter
      );
    }

    if (statusFilter === "ACTIVE") {
      result = result.filter((product) => product.isActive);
    } else if (statusFilter === "INACTIVE") {
      result = result.filter((product) => !product.isActive);
    } else if (statusFilter === "LOW_STOCK") {
      result = result.filter(
        (product) => product.isActive && product.stock <= 5
      );
    } else if (statusFilter === "OUT_OF_STOCK") {
      result = result.filter(
        (product) => product.isActive && product.stock === 0
      );
    }

    switch (sortBy) {
      case "oldest":
        result.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
        );
        break;

      case "price-low":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case "price-high":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case "stock-low":
        result.sort((a, b) => a.stock - b.stock);
        break;

      case "name":
        result.sort((a, b) =>
          a.title.localeCompare(b.title, "tr")
        );
        break;

      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
    }

    return result;
  }, [
    products,
    search,
    categoryFilter,
    subcategoryFilter,
    statusFilter,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, subcategoryFilter, statusFilter, sortBy]);

  function openCreateModal() {
    setEditingProduct(null);
    setForm(emptyForm);
    setFormError("");
    setImageError(false);
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);

    setForm({
      title: product.title,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? "",
      emoji: product.emoji || "🛍️",
      colors: product.colors.join(", "),
      sizes: product.sizes.join(", "),
      shoeSizes: product.shoeSizes.join(", "),
      categoryId: String(product.categoryId),
      subcategoryId: product.subcategoryId
        ? String(product.subcategoryId)
        : "",
      isActive: product.isActive,
      isFeatured: product.isFeatured ?? false,
    });

    setFormError("");
    setImageError(false);
    setModalOpen(true);
  }

  function updateForm<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function parseStringList(value: string) {
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  function parseShoeSizes(value: string) {
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => Number(item.trim()))
          .filter((item) => Number.isInteger(item) && item > 0)
      ),
    ];
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const price = Number(form.price.replace(",", "."));
    const stock = Number(form.stock);
    const categoryId = Number(form.categoryId);

    if (!form.title.trim() || !form.description.trim()) {
      setFormError("Ürün adı ve açıklaması zorunludur.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Geçerli bir ürün fiyatı girin.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Stok miktarı sıfır veya daha büyük bir tam sayı olmalıdır.");
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      setFormError("Lütfen bir kategori seçin.");
      return;
    }

    if (
      form.imageUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(form.imageUrl.trim())
    ) {
      setFormError("Görsel adresi http:// veya https:// ile başlamalıdır.");
      return;
    }

    const shoeSizes = parseShoeSizes(form.shoeSizes);

    const rawShoeSizes = form.shoeSizes
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (
      rawShoeSizes.some(
        (item) => !Number.isInteger(Number(item)) || Number(item) <= 0
      )
    ) {
      setFormError(
        "Ayakkabı numaralarını virgülle ayrılmış pozitif tam sayılar olarak girin."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price,
      stock,
      categoryId,
      subcategoryId: form.subcategoryId
        ? Number(form.subcategoryId)
        : null,
      imageUrl: form.imageUrl.trim() || null,
      emoji: form.emoji.trim() || "🛍️",
      colors: parseStringList(form.colors),
      sizes: parseStringList(form.sizes),
      shoeSizes,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
    };

    try {
      setSaving(true);

      const url = editingProduct
        ? `${API_URL}/admin/products/${editingProduct.id}`
        : `${API_URL}/admin/products`;

      const response = await fetch(url, {
        method: editingProduct ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ürün kaydedilemedi.");
      }

      setSuccess(
        editingProduct
          ? "Ürün başarıyla güncellendi."
          : "Yeni ürün başarıyla oluşturuldu."
      );

      setModalOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);

      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleProductStatus(product: Product) {
    const nextStatus = !product.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `"${product.title}" ürününü yeniden aktif etmek istiyor musunuz?`
        : `"${product.title}" ürününü pasife almak istiyor musunuz?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(product.id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/products/${product.id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ürün durumu değiştirilemedi.");
      }

      setSuccess(
        nextStatus
          ? "Ürün yeniden aktif edildi."
          : "Ürün pasife alındı."
      );

      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-11 h-11 border-[3px] border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            Ürün yönetimi hazırlanıyor...
          </p>
          <div className="flex gap-2 justify-center mt-5">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" />
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:150ms]" />
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#252525]">
      <section className="w-full min-w-0">
        <div className="p-5 md:p-10 max-w-[1600px] mx-auto">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 mb-9">
            <div>
              <p className="text-xs font-semibold tracking-[2px] text-amber-600 mb-3">
                SHOPSPHERE YÖNETİM MERKEZİ
              </p>
              <h1 className="text-3xl md:text-[34px] font-bold tracking-tight">
                Ürün Yönetimi
              </h1>
              <p className="text-gray-500 mt-2">
                Ürün kataloğunuzu yönetin, yeni ürünler ekleyin ve stok durumunu takip edin.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setLoading(true);
                  fetchData();
                }}
                className="px-5 py-3 rounded-xl bg-white border border-gray-200 text-sm font-medium hover:border-amber-400 hover:text-amber-700 transition-all duration-200 hover:-translate-y-0.5"
              >
                ↻ &nbsp; Yenile
              </button>

              <button
                onClick={openCreateModal}
                className="px-6 py-3 rounded-xl bg-[#252525] text-white text-sm font-semibold shadow-sm hover:bg-amber-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]"
              >
                <span className="text-lg mr-2">＋</span>
                Yeni Ürün Ekle
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-start gap-3">
              <span className="text-lg">⚠</span>
              <div className="flex-1">{error}</div>
              <button onClick={() => setError("")} className="font-bold">
                ×
              </button>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <span>✓ &nbsp; {success}</span>
              <button onClick={() => setSuccess("")} className="font-bold">
                ×
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            <StatCard title="Toplam Ürün" value={stats.total} icon="◇" color="amber" />
            <StatCard title="Aktif Ürün" value={stats.active} icon="✓" color="green" />
            <StatCard title="Düşük Stok" value={stats.lowStock} icon="!" color="orange" />
            <StatCard title="Öne Çıkan Ürün" value={stats.featured} icon="★" color="purple" />
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 md:p-8 border-b border-gray-100">
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                <div>
                  <h2 className="text-lg font-bold">Ürün Kataloğu</h2>
                  <p className="text-sm text-gray-400 mt-1">
                    {filteredProducts.length} ürün listeleniyor
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
                  <div className="relative sm:col-span-2 xl:col-span-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      ⌕
                    </span>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Ürün ara..."
                      className="w-full bg-[#f7f7f5] border border-gray-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-300 focus:ring-4 focus:ring-amber-50 transition"
                    />
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setSubcategoryFilter("ALL");
                    }}
                    className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                  >
                    <option value="ALL">Tüm Kategoriler</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={subcategoryFilter}
                    onChange={(e) => setSubcategoryFilter(e.target.value)}
                    className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                  >
                    <option value="ALL">Tüm Alt Kategoriler</option>
                    {filterSubcategories.map((subcategory) => (
                      <option key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Pasif</option>
                    <option value="LOW_STOCK">Düşük Stok</option>
                    <option value="OUT_OF_STOCK">Stokta Yok</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                  >
                    <option value="newest">En Yeni</option>
                    <option value="oldest">En Eski</option>
                    <option value="price-low">Fiyat: Artan</option>
                    <option value="price-high">Fiyat: Azalan</option>
                    <option value="stock-low">Stok: En Az</option>
                    <option value="name">Ürün Adı</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-14 md:p-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#faf9f6] flex items-center justify-center text-3xl mx-auto mb-5">
                  📦
                </div>
                <h3 className="font-semibold text-lg mb-2">
                  {products.length === 0
                    ? "Henüz ürün bulunmuyor"
                    : "Aramanızla eşleşen ürün yok"}
                </h3>
                <p className="text-sm text-gray-400 max-w-md mx-auto mb-6">
                  {products.length === 0
                    ? "Mağazanıza ilk ürünü ekleyerek başlayabilirsiniz."
                    : "Arama kelimesini veya filtrelerinizi değiştirmeyi deneyin."}
                </p>
                {products.length === 0 && (
                  <button
                    onClick={openCreateModal}
                    className="bg-[#252525] text-white px-6 py-3 rounded-xl text-sm hover:bg-amber-600 transition"
                  >
                    ＋ İlk Ürünü Ekle
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[1000px]">
                  <thead className="bg-[#faf9f6] text-[11px] uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Ürün</th>
                      <th className="px-6 py-4 font-semibold">Kategori</th>
                      <th className="px-6 py-4 font-semibold">Alt Kategori</th>
                      <th className="px-6 py-4 font-semibold">Fiyat</th>
                      <th className="px-6 py-4 font-semibold">Stok</th>
                      <th className="px-6 py-4 font-semibold">Durum</th>
                      <th className="px-6 py-4 font-semibold">Ana Sayfa</th>
                      <th className="px-6 py-4 font-semibold">Eklenme</th>
                      <th className="px-6 py-4 font-semibold text-right">İşlemler</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-50">
                    {paginatedProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="group hover:bg-[#faf9f6]/80 transition-colors duration-200"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 shrink-0 rounded-xl bg-[#f7f5f0] border border-gray-100 overflow-hidden flex items-center justify-center">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-2xl">{product.emoji}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate max-w-[220px]">
                                {product.title}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                Ürün #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="inline-flex px-3 py-1.5 rounded-lg bg-gray-50 text-gray-600 text-xs">
                            {product.category?.name || "Kategorisiz"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span className="inline-flex px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs whitespace-nowrap">
                            {product.subcategory?.name || "Alt kategorisiz"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold whitespace-nowrap">
                          {formatPrice(product.price)}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">
                              {product.stock}
                            </span>
                            {product.stock === 0 ? (
                              <span className="text-[10px] px-2 py-1 rounded-full bg-red-50 text-red-600">
                                Tükendi
                              </span>
                            ) : product.stock <= 5 ? (
                              <span className="text-[10px] px-2 py-1 rounded-full bg-amber-50 text-amber-700">
                                Az
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
                                Yeterli
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                              product.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                product.isActive
                                  ? "bg-emerald-500"
                                  : "bg-gray-400"
                              }`}
                            />
                            {product.isActive ? "Aktif" : "Pasif"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          {product.isFeatured ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                              <span>★</span>
                              Öne Çıkan
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">
                              Standart
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-5 text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(product.createdAt)}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(product)}
                              title="Ürünü düzenle"
                              className="w-9 h-9 rounded-lg border border-gray-200 text-gray-500 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 transition-all duration-200 hover:-translate-y-0.5"
                            >
                              ✎
                            </button>
                            <button
                              onClick={() => toggleProductStatus(product)}
                              disabled={updatingId === product.id}
                              title={product.isActive ? "Pasife al" : "Aktifleştir"}
                              className="w-9 h-9 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-[#252525] transition-all duration-200 disabled:opacity-40"
                            >
                              {updatingId === product.id
                                ? "…"
                                : product.isActive
                                  ? "◌"
                                  : "✓"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {filteredProducts.length > 0 && (
              <div className="px-6 py-5 bg-[#faf9f6] border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-gray-500">
                  {filteredProducts.length} sonuçtan{" "}
                  {(page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, filteredProducts.length)} arası gösteriliyor
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-xs font-medium hover:border-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    ← Önceki
                  </button>

                  <span className="text-xs text-gray-500 px-2">
                    {page} / {totalPages}
                  </span>

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-xs font-medium hover:border-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    Sonraki →
                  </button>
                </div>
              </div>
            )}
          </div>

          <footer className="flex flex-col sm:flex-row justify-between gap-3 text-xs text-gray-400 mt-8 px-1">
            <p>© 2026 ShopSphere Yönetim Paneli</p>
            <p>Modern E-Commerce Management</p>
          </footer>
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-4xl max-h-[94vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[2px] text-amber-600 font-semibold mb-1">
                  SHOPSPHERE PRODUCT MANAGEMENT
                </p>
                <h2 className="text-xl font-bold">
                  {editingProduct ? "Ürünü Düzenle" : "Yeni Ürün Oluştur"}
                </h2>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-500 text-xl transition disabled:opacity-40"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveProduct} className="overflow-y-auto flex-1">
              <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-7">
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-sm font-bold">
                        1
                      </span>
                      <h3 className="font-semibold">Temel Ürün Bilgileri</h3>
                    </div>

                    <div className="space-y-4">
                      <FormField label="Ürün Adı *">
                        <input
                          required
                          maxLength={120}
                          value={form.title}
                          onChange={(e) => updateForm("title", e.target.value)}
                          placeholder="Örn. Minimal Günlük Çanta"
                          className="form-input"
                        />
                      </FormField>

                      <FormField label="Ürün Açıklaması *">
                        <textarea
                          required
                          rows={4}
                          maxLength={2000}
                          value={form.description}
                          onChange={(e) => updateForm("description", e.target.value)}
                          placeholder="Ürün özelliklerini ve detaylarını açıklayın..."
                          className="form-input resize-y"
                        />
                        <p className="text-[11px] text-gray-400 text-right mt-1">
                          {form.description.length}/2000
                        </p>
                      </FormField>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Satış Fiyatı (TL) *">
                          <input
                            required
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={form.price}
                            onChange={(e) => updateForm("price", e.target.value)}
                            placeholder="1249.90"
                            className="form-input"
                          />
                        </FormField>

                        <FormField label="Stok Adedi *">
                          <input
                            required
                            type="number"
                            min="0"
                            step="1"
                            value={form.stock}
                            onChange={(e) => updateForm("stock", e.target.value)}
                            className="form-input"
                          />
                        </FormField>
                      </div>

                      <FormField label="Kategori *">
                        <select
                          required
                          value={form.categoryId}
                          onChange={(e) => {
                            updateForm("categoryId", e.target.value);
                            updateForm("subcategoryId", "");
                          }}
                          className="form-input"
                        >
                          <option value="">Kategori seçin</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Alt Kategori">
                        <select
                          value={form.subcategoryId}
                          onChange={(e) => updateForm("subcategoryId", e.target.value)}
                          disabled={!form.categoryId || availableSubcategories.length === 0}
                          className="form-input disabled:bg-gray-100 disabled:text-gray-400"
                        >
                          <option value="">Alt kategori seçin (isteğe bağlı)</option>
                          {availableSubcategories.map((subcategory) => (
                            <option key={subcategory.id} value={subcategory.id}>
                              {subcategory.name}
                            </option>
                          ))}
                        </select>

                        <p className="text-[11px] text-gray-400 mt-1">
                          Önce ana kategoriyi seçin. Alt kategoriler buna göre listelenir.
                        </p>
                      </FormField>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-sm font-bold">
                        2
                      </span>
                      <h3 className="font-semibold">Varyant ve Seçenekler</h3>
                    </div>

                    <div className="space-y-4">
                      <FormField label="Renkler">
                        <input
                          value={form.colors}
                          onChange={(e) => updateForm("colors", e.target.value)}
                          placeholder="Bej, Siyah, Kahverengi"
                          className="form-input"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Renkleri virgülle ayırarak yazın.
                        </p>
                      </FormField>

                      <FormField label="Bedenler">
                        <input
                          value={form.sizes}
                          onChange={(e) => updateForm("sizes", e.target.value)}
                          placeholder="S, M, L, XL"
                          className="form-input"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Kıyafet bedenlerini virgülle ayırın.
                        </p>
                      </FormField>

                      <FormField label="Ayakkabı Numaraları">
                        <input
                          value={form.shoeSizes}
                          onChange={(e) => updateForm("shoeSizes", e.target.value)}
                          placeholder="36, 37, 38, 39, 40"
                          className="form-input"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Yalnızca pozitif tam sayılar kullanın.
                        </p>
                      </FormField>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-sm font-bold">
                        3
                      </span>
                      <h3 className="font-semibold">Görsel ve Yayın Durumu</h3>
                    </div>

                    <div className="space-y-4">
                      <FormField label="Ürün Görsel URL'si">
                        <input
                          type="url"
                          value={form.imageUrl}
                          onChange={(e) => {
                            updateForm("imageUrl", e.target.value);
                            setImageError(false);
                          }}
                          placeholder="https://example.com/product.jpg"
                          className="form-input"
                        />
                      </FormField>

                      <FormField label="Görsel bulunmadığında kullanılacak emoji">
                        <input
                          value={form.emoji}
                          onChange={(e) => updateForm("emoji", e.target.value)}
                          maxLength={8}
                          placeholder="🛍️"
                          className="form-input"
                        />
                      </FormField>

                      <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#faf9f6] border border-gray-100 cursor-pointer hover:border-amber-200 transition">
                        <div>
                          <p className="text-sm font-semibold">Ürünü mağazada yayınla</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Pasif ürünler mağaza listesinde gösterilmez.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={form.isActive}
                          onChange={(e) => updateForm("isActive", e.target.checked)}
                          className="w-5 h-5 accent-amber-600"
                        />
                      </label>

                      {/* ÖNE ÇIKARMA AYARI */}
                      <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50 to-[#faf9f6] cursor-pointer hover:border-amber-300 transition">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
                            <span className="text-xl">★</span>
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#252525]">
                              Ana sayfada öne çıkar
                            </p>
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                              Bu ürün ana sayfanın öne çıkan ürünler bölümünde gösterilir.
                            </p>
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          checked={form.isFeatured}
                          onChange={(e) => updateForm("isFeatured", e.target.checked)}
                          className="h-5 w-5 shrink-0 accent-amber-600"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <aside className="lg:sticky lg:top-0 h-fit">
                  <div className="rounded-2xl border border-gray-100 bg-[#faf9f6] p-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                      Ürün Önizlemesi
                    </p>

                    <div className="aspect-square rounded-xl bg-white border border-gray-100 overflow-hidden flex items-center justify-center">
                      {form.imageUrl && !imageError ? (
                        <img
                          src={form.imageUrl}
                          alt="Ürün önizlemesi"
                          onError={() => setImageError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-6xl">{form.emoji || "🛍️"}</div>
                      )}
                    </div>

                    {imageError && (
                      <p className="text-xs text-red-600 mt-2">
                        Görsel yüklenemedi. URL'yi kontrol edin.
                      </p>
                    )}

                    <div className="pt-4 space-y-2">
                      <p className="font-semibold text-sm break-words">
                        {form.title || "Ürün Adı"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {categories.find(
                          (category) => String(category.id) === form.categoryId
                        )?.name || "Kategori"}
                      </p>
                      <p className="text-lg font-bold text-amber-700">
                        {form.price
                          ? formatPrice(form.price.replace(",", "."))
                          : "0,00 ₺"}
                      </p>

                      {form.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                          ★ Ana Sayfada Öne Çıkan
                        </span>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between text-xs text-gray-500">
                      <span>Stok</span>
                      <span className="font-semibold text-[#252525]">
                        {form.stock || "0"} adet
                      </span>
                    </div>

                    <div className="mt-3 flex justify-between text-xs text-gray-500">
                      <span>Durum</span>
                      <span className={form.isActive ? "text-emerald-700" : "text-gray-500"}>
                        {form.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-amber-50 border border-amber-100 p-4">
                    <p className="text-xs font-semibold text-amber-800 mb-1">
                      İpucu
                    </p>
                    <p className="text-xs text-amber-700 leading-5">
                      Net ve kaliteli ürün görselleri, ayrıntılı açıklamalar ve doğru stok bilgileri müşteri deneyimini iyileştirir.
                    </p>
                  </div>
                </aside>
              </div>

              {formError && (
                <div className="mx-6 md:mx-8 mb-5 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm">
                  ⚠ &nbsp; {formError}
                </div>
              )}

              <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 md:px-8 py-5 flex flex-col-reverse sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-6 py-3 rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Vazgeç
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-3 rounded-xl bg-[#252525] text-white text-sm font-semibold hover:bg-amber-600 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      ✓ &nbsp;
                      {editingProduct ? "Değişiklikleri Kaydet" : "Ürünü Oluştur"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: string;
  color: "amber" | "green" | "orange" | "purple";
}) {
  const styles = {
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-sm text-gray-500 mb-3">{title}</p>
          <p className="text-3xl font-bold tracking-tight">
            {value.toLocaleString("tr-TR")}
          </p>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <div className="border-t border-gray-50 pt-4">
        <p className="text-xs text-gray-400">
          <span className="text-amber-600 font-medium">●</span>
          {" "}Güncel veritabanı bilgisi
        </p>
      </div>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}