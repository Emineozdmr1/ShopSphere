
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const API_URL = "http://localhost:4000/api";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "ADMIN" | "USER";
  createdAt: string;
  _count: {
    orders: number;
  };
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Beklenmeyen bir hata oluştu.";
}

export default function AdminUsersPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const pageSize = 8;

  const fetchUsers = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/admin/users`, {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Kullanıcılar alınamadı.");
      }

      setUsers(data.users ?? []);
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

    fetchUsers();
  }, [user, authLoading, fetchUsers]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((item) => item.role === "ADMIN").length,
      customers: users.filter((item) => item.role === "USER").length,
      withOrders: users.filter((item) => item._count.orders > 0).length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    let result = [...users];

    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (query) {
      result = result.filter(
        (item) =>
          item.name.toLocaleLowerCase("tr-TR").includes(query) ||
          item.email.toLocaleLowerCase("tr-TR").includes(query) ||
          String(item.id).includes(query),
      );
    }

    if (roleFilter !== "ALL") {
      result = result.filter((item) => item.role === roleFilter);
    }

    if (sortBy === "oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime(),
      );
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name, "tr"));
    } else if (sortBy === "orders") {
      result.sort((a, b) => b._count.orders - a._count.orders);
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      );
    }

    return result;
  }, [users, search, roleFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize),
  );

  const paginatedUsers = filteredUsers.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, sortBy]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-11 h-11 border-[3px] border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            Kullanıcı yönetimi hazırlanıyor...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#252525]">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="w-[250px] shrink-0 bg-[#202020] text-white hidden lg:flex flex-col px-5 py-7">
          <Link href="/" className="flex items-center gap-3 px-3 mb-12">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-xl">
              🛍️
            </div>
            <span className="text-xl font-bold tracking-tight">
              Shop<span className="text-amber-500">Sphere</span>
            </span>
          </Link>

          <p className="text-[10px] text-gray-500 uppercase tracking-[2px] px-4 mb-4">
            Yönetim Menüsü
          </p>

          <nav className="space-y-2">
            <AdminNav href="/admin" icon="▦" label="Dashboard" />
            <AdminNav href="/admin/products" icon="◇" label="Ürün Yönetimi" />
            <AdminNav href="/admin/orders" icon="🛒" label="Sipariş Yönetimi" />
            <AdminNav href="/admin/users" icon="♙" label="Kullanıcı Yönetimi" active />
          </nav>

          <div className="mt-auto">
            <div className="border border-white/10 rounded-2xl p-5 bg-gradient-to-br from-white/5 to-transparent">
              <div className="text-amber-500 text-2xl mb-3">♛</div>
              <h3 className="font-semibold mb-2">ShopSphere Pro</h3>
              <p className="text-xs text-gray-400 leading-5 mb-4">
                Mağazanızı daha ileriye taşıyın.
              </p>
              <Link
                href="/"
                className="block text-center bg-amber-500 text-black text-xs font-semibold py-3 rounded-lg hover:bg-amber-400 transition"
              >
                Mağazayı Görüntüle →
              </Link>
            </div>

            <div className="border-t border-white/10 mt-6 pt-6">
              <Link
                href="/"
                className="flex items-center gap-3 px-3 text-sm text-gray-400 hover:text-white transition"
              >
                ← Mağazaya Dön
              </Link>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="flex-1 min-w-0">

          {/* TOPBAR */}
          <header className="h-[76px] bg-white border-b border-gray-100 flex items-center justify-between px-5 md:px-10 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden w-10 h-10 rounded-xl hover:bg-gray-100 transition"
                aria-label="Menüyü aç"
              >
                ☰
              </button>

              <p className="text-sm text-gray-400">
                ShopSphere / Admin /
                <span className="text-[#252525] font-medium"> Kullanıcılar</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-semibold">
                {(user?.name || "A").charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user?.name || "Admin"}</p>
                <p className="text-xs text-gray-400">Yönetici</p>
              </div>
            </div>
          </header>

          {/* MOBILE NAV */}
          {showMobileMenu && (
            <div className="lg:hidden bg-[#202020] text-white p-4 space-y-2">
              <MobileNav href="/admin" label="Dashboard" />
              <MobileNav href="/admin/products" label="Ürün Yönetimi" />
              <MobileNav href="/admin/orders" label="Sipariş Yönetimi" />
              <MobileNav href="/admin/users" label="Kullanıcı Yönetimi" />
            </div>
          )}

          <div className="p-5 md:p-10 max-w-[1600px] mx-auto">

            {/* PAGE TITLE */}
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 mb-9">
              <div>
                <p className="text-xs font-semibold tracking-[2px] text-amber-600 mb-3">
                  SHOPSPHERE YÖNETİM MERKEZİ
                </p>
                <h1 className="text-3xl md:text-[34px] font-bold tracking-tight">
                  Kullanıcı Yönetimi
                </h1>
                <p className="text-gray-500 mt-2">
                  Mağazanıza kayıt olan kullanıcıları ve müşteri aktivitelerini görüntüleyin.
                </p>
              </div>

              <button
                onClick={() => {
                  setLoading(true);
                  fetchUsers();
                }}
                className="px-5 py-3 rounded-xl bg-white border border-gray-200 text-sm font-medium hover:border-amber-400 hover:text-amber-700 transition"
              >
                ↻ &nbsp; Kullanıcıları Yenile
              </button>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-start gap-3">
                <span className="text-lg">⚠</span>
                <div className="flex-1">{error}</div>
                <button
                  onClick={() => setError("")}
                  className="font-bold"
                  aria-label="Hata mesajını kapat"
                >
                  ×
                </button>
              </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
              <StatCard title="Toplam Kullanıcı" value={stats.total} icon="♙" color="amber" />
              <StatCard title="Yöneticiler" value={stats.admins} icon="♛" color="purple" />
              <StatCard title="Müşteriler" value={stats.customers} icon="◎" color="green" />
              <StatCard title="Sipariş Verenler" value={stats.withOrders} icon="🛒" color="blue" />
            </div>

            {/* USER TABLE */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              <div className="p-6 md:p-8 border-b border-gray-100">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                  <div>
                    <h2 className="text-lg font-bold">Kayıtlı Kullanıcılar</h2>
                    <p className="text-sm text-gray-400 mt-1">
                      {filteredUsers.length} kullanıcı listeleniyor
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        ⌕
                      </span>
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Ad, e-posta veya ID ara..."
                        className="w-full bg-[#f7f7f5] border border-gray-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-300 focus:ring-4 focus:ring-amber-50 transition"
                      />
                    </div>

                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                    >
                      <option value="ALL">Tüm Roller</option>
                      <option value="ADMIN">Yöneticiler</option>
                      <option value="USER">Müşteriler</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-3 py-3 text-sm outline-none focus:border-amber-300"
                    >
                      <option value="newest">En Yeni Kayıt</option>
                      <option value="oldest">En Eski Kayıt</option>
                      <option value="name">İsme Göre</option>
                      <option value="orders">Sipariş Sayısı</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-14 md:p-20 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#faf9f6] flex items-center justify-center text-3xl mx-auto mb-5">
                    ♙
                  </div>
                  <h3 className="font-semibold text-lg mb-2">
                    {users.length === 0
                      ? "Henüz kullanıcı bulunmuyor"
                      : "Aramanızla eşleşen kullanıcı yok"}
                  </h3>
                  <p className="text-sm text-gray-400 max-w-md mx-auto">
                    Arama kelimesini veya filtrelerinizi değiştirmeyi deneyin.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[850px]">
                    <thead className="bg-[#faf9f6] text-[11px] uppercase tracking-wider text-gray-400">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Kullanıcı</th>
                        <th className="px-6 py-4 font-semibold">Telefon</th>
                        <th className="px-6 py-4 font-semibold">Rol</th>
                        <th className="px-6 py-4 font-semibold">Sipariş</th>
                        <th className="px-6 py-4 font-semibold">Kayıt Tarihi</th>
                        <th className="px-6 py-4 font-semibold">Kullanıcı ID</th>
                        <th className="px-6 py-4 font-semibold text-right">İşlem</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-50">
                      {paginatedUsers.map((item) => (
                        <tr
                          key={item.id}
                          className="group hover:bg-[#faf9f6]/80 transition-colors duration-200"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 shrink-0 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                                {item.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-sm truncate max-w-[200px]">
                                  {item.name}
                                </p>
                                <p className="text-xs text-gray-400 mt-1 truncate max-w-[220px]">
                                  {item.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-500">
                            {item.phone || "Belirtilmemiş"}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                                item.role === "ADMIN"
                                  ? "bg-purple-50 text-purple-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {item.role === "ADMIN" ? "Yönetici" : "Müşteri"}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold">
                              🛒 {item._count.orders}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-xs text-gray-500 whitespace-nowrap">
                            {formatDate(item.createdAt)}
                          </td>

                          <td className="px-6 py-5 text-xs text-gray-400">
                            #{item.id}
                          </td>
                          <td className="px-6 py-5 text-right">
  <Link
    href={`/admin/users/${item.id}`}
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#faf9f6] border border-gray-200 text-xs font-semibold text-[#252525] hover:bg-amber-500 hover:border-amber-500 hover:text-white transition"
  >
    Detayları Gör
    <span>→</span>
  </Link>
</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PAGINATION */}
              {filteredUsers.length > 0 && (
                <div className="px-6 py-5 bg-[#faf9f6] border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-gray-500">
                    {filteredUsers.length} sonuçtan{" "}
                    {(page - 1) * pageSize + 1}–
                    {Math.min(page * pageSize, filteredUsers.length)} arası gösteriliyor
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
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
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
      </div>
    </main>
  );
}

function AdminNav({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm transition ${
        active
          ? "bg-amber-600 text-white shadow-lg shadow-amber-950/20"
          : "text-gray-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <span className="text-lg">{icon}</span>
      {label}
    </Link>
  );
}

function MobileNav({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="block px-4 py-3 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition"
    >
      {label}
    </Link>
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
  color: "amber" | "purple" | "green" | "blue";
}) {
  const colorStyles = {
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-center mb-5">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${colorStyles[color]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold tracking-tight">
        {value.toLocaleString("tr-TR")}
      </p>
      <p className="text-xs text-gray-400 mt-3">
        Veritabanından alınan güncel veri
      </p>
    </div>
  );
}
