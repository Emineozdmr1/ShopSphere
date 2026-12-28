
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

type DashboardStats = {
  userCount: number;
  productCount: number;
  orderCount: number;
  pendingOrderCount: number;
  deliveredOrderCount: number;
  lowStockProductCount: number;
  totalRevenue: number;
};

type SalesDay = {
  date: string;
  label: string;
  revenue: number;
  orderCount: number;
};

type RecentOrder = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  total: number;
  itemCount: number;
  totalQuantity: number;
  createdAt: string;
};

type DashboardData = {
  stats: DashboardStats;
  salesChart: SalesDay[];
  recentOrders: RecentOrder[];
};

const API_URL = "http://localhost:4000/api";

const currency = (value: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);

const statusLabels: Record<string, string> = {
  PENDING: "Bekliyor",
  PROCESSING: "Hazırlanıyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim edildi",
  CANCELLED: "İptal edildi",
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-rose-50 text-rose-700",
};

export default function AdminPage() {
  const { user } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/dashboard`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Dashboard verileri alınamadı."
        );
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
          <p className="text-sm text-gray-500">
            Dashboard hazırlanıyor...
          </p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-4xl">⚠️</div>
          <h2 className="mb-2 text-xl font-semibold">
            Veriler yüklenemedi
          </h2>
          <p className="mb-6 text-sm text-gray-500">
            {error || "Dashboard bilgilerine şu anda ulaşılamıyor."}
          </p>
          <button
            onClick={fetchDashboard}
            className="rounded-xl bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Tekrar Dene
          </button>
        </div>
      </main>
    );
  }

  const { stats, salesChart, recentOrders } = data;

  const maxRevenue = Math.max(
    ...salesChart.map((day) => day.revenue),
    1
  );

  const averageOrderValue =
    stats.orderCount > 0
      ? stats.totalRevenue / stats.orderCount
      : 0;

  return (
    <main className="mx-auto w-full max-w-[1600px] p-5 md:p-8 xl:p-10">
      {/* WELCOME */}
      <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[2px] text-amber-600">
            SHOPSPHERE YÖNETİM MERKEZİ
          </p>

          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Merhaba, {user?.name || "Yönetici"} 👋
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Mağazanızın güncel performansına genel bakış.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-gray-100 bg-white px-4 py-3 text-sm text-gray-500 shadow-sm md:self-auto">
          <span className="text-amber-600">◷</span>
          Son 7 günlük performans
        </div>
      </section>

      {/* STAT CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          title="Toplam Ciro"
          value={currency(stats.totalRevenue)}
          icon="₺"
          color="amber"
          description="İptal edilmeyen siparişler"
        />

        <StatCard
          title="Toplam Sipariş"
          value={stats.orderCount.toLocaleString("tr-TR")}
          icon="▤"
          color="blue"
          description="Tüm siparişler"
        />

        <StatCard
          title="Toplam Kullanıcı"
          value={stats.userCount.toLocaleString("tr-TR")}
          icon="♙"
          color="purple"
          description="Kayıtlı müşteriler"
        />

        <StatCard
          title="Toplam Ürün"
          value={stats.productCount.toLocaleString("tr-TR")}
          icon="◇"
          color="green"
          description="Ürün kataloğu"
        />

        <StatCard
          title="Bekleyen Sipariş"
          value={stats.pendingOrderCount.toLocaleString("tr-TR")}
          icon="◷"
          color="rose"
          description="İşlem bekleyen siparişler"
        />

        <StatCard
          title="Azalan Stok"
          value={stats.lowStockProductCount.toLocaleString("tr-TR")}
          icon="!"
          color="orange"
          description="Stoku 5 veya daha az olanlar"
        />
      </section>

      {/* SECONDARY STATS */}
      <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Teslim edilen sipariş</p>
          <p className="mt-2 text-2xl font-bold">
            {stats.deliveredOrderCount.toLocaleString("tr-TR")}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Ortalama sipariş tutarı</p>
          <p className="mt-2 text-2xl font-bold">
            {currency(averageOrderValue)}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Son 7 günlük sipariş</p>
          <p className="mt-2 text-2xl font-bold">
            {salesChart.reduce((sum, day) => sum + day.orderCount, 0)}
          </p>
        </div>
      </section>

      {/* SALES CHART */}
      <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold">Satış Performansı</h3>
            <p className="mt-1 text-sm text-gray-400">
              Son 7 gündeki günlük sipariş gelirleri
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Günlük satış
          </div>
        </div>

        <div className="flex h-[240px] items-end gap-2 border-b border-gray-100 px-1 sm:gap-4">
          {salesChart.map((day) => {
            const height =
              day.revenue > 0
                ? Math.max((day.revenue / maxRevenue) * 100, 5)
                : 0;

            return (
              <div
                key={day.date}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <span className="mb-2 hidden text-[10px] font-medium text-gray-500 sm:block">
                  {day.revenue > 0 ? currency(day.revenue) : "₺0"}
                </span>

                <div
                  className="flex w-full flex-1 items-end"
                  title={`${day.label}: ${currency(day.revenue)}`}
                >
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      day.revenue > 0
                        ? "bg-amber-500 hover:bg-amber-600"
                        : "bg-gray-100"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>

                <span className="mt-3 whitespace-nowrap text-[10px] text-gray-400 sm:text-xs">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        {salesChart.every((day) => day.revenue === 0) && (
          <p className="mt-4 text-center text-xs text-gray-400">
            Henüz satış verisi bulunmuyor.
          </p>
        )}
      </section>

      {/* RECENT ORDERS */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center md:px-7">
          <div>
            <h3 className="text-lg font-bold">Son Siparişler</h3>
            <p className="mt-1 text-sm text-gray-400">
              Mağazanıza gelen son 5 sipariş
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="text-sm font-semibold text-amber-600 transition hover:text-amber-700"
          >
            Tüm siparişleri gör →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="mb-3 text-3xl">📦</div>
            <p className="font-medium">Henüz sipariş bulunmuyor.</p>
            <p className="mt-1 text-sm text-gray-400">
              Yeni siparişler burada görüntülenecek.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-[#faf9f6] text-xs text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Sipariş</th>
                  <th className="px-6 py-4 font-medium">Müşteri</th>
                  <th className="px-6 py-4 font-medium">Ürün adedi</th>
                  <th className="px-6 py-4 font-medium">Tutar</th>
                  <th className="px-6 py-4 font-medium">Durum</th>
                  <th className="px-6 py-4 font-medium">Tarih</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-gray-50/70">
                    <td className="px-6 py-4 text-sm font-semibold">
                      #{order.orderNumber}
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium">
                        {order.customerName}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {order.customerEmail}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {order.totalQuantity}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold">
                      {currency(order.total)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                          statusStyles[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* FOOTER BANNER */}
      <section className="relative mt-8 overflow-hidden rounded-2xl bg-[#252525] p-7 text-white md:p-9">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[2px] text-amber-500">
              SHOPSPHERE E-COMMERCE
            </p>

            <h3 className="text-2xl font-bold">
              Mağazanızın kontrolü sizde.
            </h3>

            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-400">
              Ürünlerinizi, siparişlerinizi ve müşterilerinizi tek bir
              merkezden yönetin.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-400"
          >
            Mağazayı Görüntüle →
          </Link>
        </div>
      </section>

      <footer className="mt-8 flex flex-col justify-between gap-2 px-1 text-xs text-gray-400 sm:flex-row">
        <p>© 2026 ShopSphere Yönetim Paneli</p>
        <p>Modern E-Commerce Management</p>
      </footer>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
  description,
}: {
  title: string;
  value: string;
  icon: string;
  color: "amber" | "blue" | "purple" | "green" | "rose" | "orange";
  description: string;
}) {
  const styles = {
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex items-start justify-between gap-2">
        <p className="text-sm leading-5 text-gray-500">{title}</p>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ${styles[color]}`}
        >
          {icon}
        </div>
      </div>

      <p className="break-words text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-3 border-t border-gray-50 pt-3 text-[11px] text-gray-400">
        {description}
      </p>
    </div>
  );
}
