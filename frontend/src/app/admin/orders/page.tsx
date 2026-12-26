
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type Order = {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  total: number | string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  items: {
    id: number;
    title: string;
    quantity: number;
  }[];
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Beklemede",
  PROCESSING: "Hazırlanıyor",
  SHIPPED: "Kargoya Verildi",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export default function AdminOrdersPage() {
  const { user, isLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function fetchOrders() {
    try {
      setError("");

      const response = await fetch(
        "http://localhost:4000/api/admin/orders",
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Siparişler alınamadı."
        );
      }

      setOrders(data.orders);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    fetchOrders();
  }, [user, isLoading]);

  async function updateStatus(
    orderId: number,
    status: OrderStatus
  ) {
    try {
      setUpdatingId(orderId);
      setSuccessMessage("");
      setError("");

      const response = await fetch(
        `http://localhost:4000/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Sipariş durumu güncellenemedi."
        );
      }

      setSuccessMessage(
        `${data.order.orderNumber} siparişinin durumu güncellendi.`
      );

      await fetchOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Güncelleme sırasında hata oluştu."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.user.name.toLowerCase().includes(search.toLowerCase()) ||
      order.user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalRevenue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.total), 0);

  if (isLoading || loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center">
        <p className="text-gray-500">Siparişler yükleniyor...</p>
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
            <span className="text-xl font-bold">
              Shop<span className="text-amber-500">Sphere</span>
            </span>
          </Link>

          <p className="text-[10px] text-gray-500 uppercase tracking-[2px] px-4 mb-4">
            Yönetim Menüsü
          </p>

          <nav className="space-y-2">
            <Link href="/admin" className="block px-4 py-3.5 rounded-xl text-sm text-gray-400 hover:bg-white/5">
              ▦ &nbsp; Dashboard
            </Link>

            <Link href="/admin/products" className="block px-4 py-3.5 rounded-xl text-sm text-gray-400 hover:bg-white/5">
              ◇ &nbsp; Ürün Yönetimi
            </Link>

            <Link href="/admin/orders" className="block px-4 py-3.5 rounded-xl text-sm bg-amber-600">
              🛒 &nbsp; Sipariş Yönetimi
            </Link>

            <Link href="/admin/users" className="block px-4 py-3.5 rounded-xl text-sm text-gray-400 hover:bg-white/5">
              ♙ &nbsp; Kullanıcı Yönetimi
            </Link>
          </nav>

          <div className="mt-auto border-t border-white/10 pt-6">
            <Link href="/" className="text-sm text-gray-400 hover:text-white">
              ← Mağazaya Dön
            </Link>
          </div>
        </aside>

        {/* CONTENT */}
        <section className="flex-1 min-w-0">

          <header className="h-[76px] bg-white border-b border-gray-100 flex items-center justify-between px-5 md:px-10">
            <p className="text-sm text-gray-400">
              ShopSphere / Admin / <span className="text-[#252525] font-medium">Siparişler</span>
            </p>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-semibold">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Admin</p>
                <p className="text-xs text-gray-400">Yönetici</p>
              </div>
            </div>
          </header>

          <div className="p-5 md:p-10 max-w-[1600px] mx-auto">

            {/* PAGE TITLE */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-[2px] text-amber-600 mb-3">
                  SHOPSPHERE YÖNETİM MERKEZİ
                </p>
                <h1 className="text-3xl font-bold tracking-tight">
                  Sipariş Yönetimi
                </h1>
                <p className="text-gray-500 mt-2">
                  Mağazanızdaki siparişleri görüntüleyin ve yönetin.
                </p>
              </div>

              <button
                onClick={fetchOrders}
                className="bg-[#252525] text-white px-5 py-3 rounded-xl text-sm hover:bg-amber-600 transition"
              >
                ↻ &nbsp; Siparişleri Yenile
              </button>
            </div>

            {/* ALERTS */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm">
                ✓ &nbsp; {successMessage}
              </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <SummaryCard
                title="Toplam Sipariş"
                value={orders.length.toLocaleString("tr-TR")}
                icon="🛒"
              />

              <SummaryCard
                title="Bekleyen Sipariş"
                value={orders.filter((o) => o.status === "PENDING").length.toLocaleString("tr-TR")}
                icon="◷"
              />

              <SummaryCard
                title="Sipariş Tutarı"
                value={totalRevenue.toLocaleString("tr-TR", {
                  style: "currency",
                  currency: "TRY",
                })}
                icon="₺"
              />
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              <div className="p-6 md:p-8 border-b border-gray-100">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                  <div>
                    <h2 className="text-lg font-bold">Tüm Siparişler</h2>
                    <p className="text-sm text-gray-400 mt-1">
                      {filteredOrders.length} sipariş listeleniyor
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Sipariş veya müşteri ara..."
                      className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-amber-100 min-w-0 sm:w-64"
                    />

                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="bg-[#f7f7f5] border border-gray-100 rounded-xl px-4 py-3 text-sm outline-none"
                    >
                      <option value="ALL">Tüm Durumlar</option>
                      <option value="PENDING">Beklemede</option>
                      <option value="PROCESSING">Hazırlanıyor</option>
                      <option value="SHIPPED">Kargoya Verildi</option>
                      <option value="DELIVERED">Teslim Edildi</option>
                      <option value="CANCELLED">İptal Edildi</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="text-4xl mb-4">📦</div>
                  <h3 className="font-semibold mb-2">
                    Sipariş bulunamadı
                  </h3>
                  <p className="text-sm text-gray-400">
                    Arama veya filtre kriterlerini değiştirebilirsin.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[1000px]">
                    <thead className="bg-[#faf9f6] text-xs uppercase tracking-wider text-gray-400">
                      <tr>
                        <th className="px-6 py-4 font-medium">Sipariş</th>
                        <th className="px-6 py-4 font-medium">Müşteri</th>
                        <th className="px-6 py-4 font-medium">Ürünler</th>
                        <th className="px-6 py-4 font-medium">Tarih</th>
                        <th className="px-6 py-4 font-medium">Tutar</th>
                        <th className="px-6 py-4 font-medium">Durum</th>
                        <th className="px-6 py-4 font-medium">Güncelle</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-50">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#faf9f6]/70 transition">
                          <td className="px-6 py-5">
                            <p className="font-semibold text-sm">
                              {order.orderNumber}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              #{order.id}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm font-medium">
                              {order.user.name}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {order.user.email}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm">
                              {order.items.length} ürün çeşidi
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {order.items.reduce((sum, item) => sum + item.quantity, 0)} adet
                            </p>
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                          </td>

                          <td className="px-6 py-5 text-sm font-semibold">
                            {Number(order.total).toLocaleString("tr-TR", {
                              style: "currency",
                              currency: "TRY",
                            })}
                          </td>

                          <td className="px-6 py-5">
                            <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-medium ${statusStyles[order.status]}`}>
                              {statusLabels[order.status]}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <select
                              value={order.status}
                              disabled={updatingId === order.id}
                              onChange={(e) =>
                                updateStatus(order.id, e.target.value as OrderStatus)
                              }
                              className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-amber-100 disabled:opacity-50"
                            >
                              <option value="PENDING">Beklemede</option>
                              <option value="PROCESSING">Hazırlanıyor</option>
                              <option value="SHIPPED">Kargoya Verildi</option>
                              <option value="DELIVERED">Teslim Edildi</option>
                              <option value="CANCELLED">İptal Edildi</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="px-6 py-4 bg-[#faf9f6] border-t border-gray-100 text-xs text-gray-400">
                ShopSphere Admin · Sipariş Yönetimi
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-center mb-5">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-gray-400 mt-3">
        Veritabanından alınan güncel veri
      </p>
    </div>
  );
}
