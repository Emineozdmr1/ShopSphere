
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/lib/api";

const API_URL = API_BASE_URL;

type OrderItem = {
  id: number;
  productTitle: string;
  productSlug: string;
  selectedOption: string | null;
  unitPrice: number | string;
  quantity: number;
  lineTotal: number | string;
};

type Order = {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number | string;
  shippingCost: number | string;
  total: number | string;
  createdAt: string;
  items: OrderItem[];
};

type UserDetail = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  birthDate: string | null;
  role: "ADMIN" | "USER";
  createdAt: string;
  _count: {
    orders: number;
  };
  orders: Order[];
};

function money(value: number | string) {
  return Number(value).toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY",
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatus(status: string) {
  const statuses: Record<string, { label: string; style: string }> = {
    PENDING: {
      label: "Beklemede",
      style: "bg-amber-50 text-amber-700",
    },
    PROCESSING: {
      label: "Hazırlanıyor",
      style: "bg-blue-50 text-blue-700",
    },
    SHIPPED: {
      label: "Kargoya Verildi",
      style: "bg-violet-50 text-violet-700",
    },
    DELIVERED: {
      label: "Teslim Edildi",
      style: "bg-emerald-50 text-emerald-700",
    },
    CANCELLED: {
      label: "İptal Edildi",
      style: "bg-red-50 text-red-700",
    },
  };

  return statuses[status] ?? {
    label: status,
    style: "bg-gray-100 text-gray-600",
  };
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUserDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/users/${params.id}`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Kullanıcı bilgileri alınamadı.");
      }

      setUserDetail(data.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu.",
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "ADMIN") {
      router.replace("/login");
      return;
    }

    fetchUserDetail();
  }, [user, authLoading, router, fetchUserDetail]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-11 h-11 border-[3px] border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            Kullanıcı detayları yükleniyor...
          </p>
        </div>
      </main>
    );
  }

  if (error || !userDetail) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] flex items-center justify-center p-5">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-bold mb-2">
            Kullanıcı bilgileri alınamadı
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            {error || "Aradığınız kullanıcı bulunamadı."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={fetchUserDetail}
              className="px-5 py-3 rounded-xl bg-amber-500 text-black text-sm font-semibold hover:bg-amber-400 transition"
            >
              Tekrar Dene
            </button>
            <Link
              href="/admin/users"
              className="px-5 py-3 rounded-xl border border-gray-200 text-sm font-semibold hover:bg-gray-50 transition"
            >
              Kullanıcılara Dön
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const completedOrders = userDetail.orders.filter(
    (order) => order.status === "DELIVERED",
  ).length;

  const totalSpent = userDetail.orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((total, order) => total + Number(order.total), 0);

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#252525]">
      <div className="max-w-[1450px] mx-auto p-5 md:p-10">
        {/* HEADER */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-9">
          <div>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-amber-700 transition mb-5"
            >
              ← Kullanıcı Yönetimine Dön
            </Link>

            <p className="text-xs font-semibold tracking-[2px] text-amber-600 mb-3">
              SHOPSPHERE YÖNETİM MERKEZİ
            </p>

            <h1 className="text-3xl md:text-[34px] font-bold tracking-tight">
              Kullanıcı Detayları
            </h1>

            <p className="text-gray-500 mt-2">
              Kullanıcı bilgilerini ve sipariş geçmişini inceleyin.
            </p>
          </div>

          <Link
            href="/admin"
            className="px-5 py-3 rounded-xl bg-[#202020] text-white text-sm font-medium hover:bg-amber-600 transition text-center"
          >
            Yönetim Paneli →
          </Link>
        </header>

        {/* PROFILE */}
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-9 mb-7">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-3xl font-bold shrink-0">
              {userDetail.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">
                  {userDetail.name}
                </h2>

                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    userDetail.role === "ADMIN"
                      ? "bg-purple-50 text-purple-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {userDetail.role === "ADMIN" ? "Yönetici" : "Müşteri"}
                </span>
              </div>

              <p className="text-sm text-gray-500 break-all">
                {userDetail.email}
              </p>

              <p className="text-xs text-gray-400 mt-3">
                Kullanıcı ID: #{userDetail.id}
              </p>
            </div>

            <div className="md:text-right">
              <p className="text-xs text-gray-400 mb-2">
                Kayıt Tarihi
              </p>
              <p className="font-semibold text-sm">
                {formatDate(userDetail.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 pt-7 border-t border-gray-100">
            <div className="rounded-2xl bg-[#faf9f6] p-5">
              <p className="text-xs text-gray-400 mb-2">
                Telefon Numarası
              </p>
              <p className="font-semibold text-sm">
                {userDetail.phone || "Belirtilmemiş"}
              </p>
            </div>

            <div className="rounded-2xl bg-[#faf9f6] p-5">
              <p className="text-xs text-gray-400 mb-2">
                Doğum Tarihi
              </p>
              <p className="font-semibold text-sm">
                {userDetail.birthDate
                  ? formatDate(userDetail.birthDate)
                  : "Belirtilmemiş"}
              </p>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          <StatCard
            title="Toplam Sipariş"
            value={userDetail._count.orders.toString()}
            icon="🛍️"
          />
          <StatCard
            title="Teslim Edilen"
            value={completedOrders.toString()}
            icon="✓"
          />
          <StatCard
            title="Toplam Harcama"
            value={money(totalSpent)}
            icon="₺"
          />
          <StatCard
            title="Hesap Durumu"
            value="Aktif"
            icon="♙"
          />
        </section>

        {/* ORDER HISTORY */}
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Sipariş Geçmişi
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Bu kullanıcıya ait tüm siparişler.
                </p>
              </div>

              <span className="px-4 py-2 rounded-xl bg-amber-50 text-amber-700 text-sm font-semibold">
                {userDetail.orders.length} sipariş
              </span>
            </div>
          </div>

          {userDetail.orders.length === 0 ? (
            <div className="p-14 text-center">
              <div className="text-4xl mb-4">🛍️</div>
              <h3 className="font-semibold text-lg mb-2">
                Henüz sipariş bulunmuyor
              </h3>
              <p className="text-sm text-gray-400">
                Bu kullanıcı henüz bir sipariş oluşturmamış.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {userDetail.orders.map((order) => {
                const status = getStatus(order.status);

                return (
                  <article key={order.id} className="p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-6">
                      <div>
                        <p className="text-xs text-gray-400 mb-2">
                          SİPARİŞ NUMARASI
                        </p>
                        <h3 className="font-bold text-lg">
                          {order.orderNumber}
                        </h3>
                        <p className="text-xs text-gray-400 mt-2">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`px-4 py-2 rounded-full text-xs font-semibold ${status.style}`}
                        >
                          {status.label}
                        </span>

                        <div className="bg-[#faf9f6] rounded-xl px-4 py-3">
                          <p className="text-[10px] text-gray-400 mb-1">
                            SİPARİŞ TOPLAMI
                          </p>
                          <p className="font-bold">
                            {money(order.total)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 overflow-hidden">
                      <div className="px-5 py-4 bg-[#faf9f6] text-xs font-semibold text-gray-500">
                        SİPARİŞ ÜRÜNLERİ
                      </div>

                      <div className="divide-y divide-gray-100">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-sm">
                                {item.productTitle}
                              </p>

                              <p className="text-xs text-gray-400 mt-2">
                                {item.selectedOption || "Standart seçenek"}
                                {" · "}
                                {item.quantity} adet
                              </p>
                            </div>

                            <div className="sm:text-right shrink-0">
                              <p className="font-bold text-sm">
                                {money(item.lineTotal)}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                Birim: {money(item.unitPrice)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:justify-end gap-2 sm:gap-8 mt-5 text-sm">
                      <p className="text-gray-500">
                        Ara toplam:{" "}
                        <span className="font-semibold text-[#252525]">
                          {money(order.subtotal)}
                        </span>
                      </p>
                      <p className="text-gray-500">
                        Kargo:{" "}
                        <span className="font-semibold text-[#252525]">
                          {money(order.shippingCost)}
                        </span>
                      </p>
                      <p className="text-gray-500">
                        Genel toplam:{" "}
                        <span className="font-bold text-amber-700">
                          {money(order.total)}
                        </span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="flex flex-col sm:flex-row justify-between gap-3 text-xs text-gray-400 mt-8 px-1">
          <p>© 2026 ShopSphere Yönetim Paneli</p>
          <p>Modern E-Commerce Management</p>
        </footer>
      </div>
    </main>
  );
}

function StatCard({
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

      <p className="text-xl md:text-2xl font-bold tracking-tight break-words">
        {value}
      </p>

      <p className="text-xs text-gray-400 mt-3">
        Kullanıcı hesabına ait veriler
      </p>
    </div>
  );
}
