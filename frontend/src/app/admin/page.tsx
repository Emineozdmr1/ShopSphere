
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DashboardStats = {
  userCount: number;
  productCount: number;
  orderCount: number;
  pendingOrderCount: number;
  deliveredOrderCount: number;
  lowStockProductCount: number;
  totalRevenue: number;
};

type SalesChartItem = {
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
  total: number | string;
  itemCount: number;
  totalQuantity: number;
  createdAt: string;
};

type DashboardData = {
  stats: DashboardStats;
  salesChart: SalesChartItem[];
  recentOrders: RecentOrder[];
};

const API_URL = API_BASE_URL;

const currency = (value: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);

const numberFormat = (value: number) =>
  value.toLocaleString("tr-TR");

const statusInfo: Record<
  string,
  { label: string; color: string; background: string }
> = {
  PENDING: {
    label: "Bekliyor",
    color: "text-amber-700",
    background: "bg-amber-50",
  },
  PROCESSING: {
    label: "Hazırlanıyor",
    color: "text-blue-700",
    background: "bg-blue-50",
  },
  SHIPPED: {
    label: "Kargoda",
    color: "text-violet-700",
    background: "bg-violet-50",
  },
  DELIVERED: {
    label: "Teslim edildi",
    color: "text-emerald-700",
    background: "bg-emerald-50",
  },
  CANCELLED: {
    label: "İptal edildi",
    color: "text-rose-700",
    background: "bg-rose-50",
  },
};

function DashboardIcon({
  name,
  size = 21,
}: {
  name: string;
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    revenue: (
      <>
        <path d="M12 2v20M17 5H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H6" />
      </>
    ),
    orders: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    products: (
      <>
        <path d="m3 7 9-4 9 4-9 4-9-4Z" />
        <path d="M3 7v10l9 4 9-4V7M12 11v10" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 20a7 7 0 0 1 14 0M17 5a4 4 0 0 1 0 7M18 14a6 6 0 0 1 4 6" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    delivered: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    stock: (
      <>
        <path d="M12 3 2.8 19h18.4L12 3Z" />
        <path d="M12 9v4M12 16h.01" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name] ?? paths.orders}
    </svg>
  );
}

function SalesTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: SalesChartItem }>;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-xl shadow-black/[0.06]">
      <p className="text-[11px] font-medium text-gray-400">{item.label}</p>
      <p className="mt-1 text-lg font-bold text-[#252525]">
        {currency(item.revenue)}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {numberFormat(item.orderCount)} sipariş
      </p>
    </div>
  );
}

export default function AdminDashboardPage() {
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
        throw new Error(result.message || "Dashboard verileri alınamadı.");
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

  if (loading && !data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-100 border-t-amber-600" />
          <p className="mt-4 text-sm text-gray-500">
            Dashboard hazırlanıyor...
          </p>
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <DashboardIcon name="stock" size={24} />
          </div>
          <h2 className="text-lg font-bold">Dashboard yüklenemedi</h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">{error}</p>
          <button
            onClick={fetchDashboard}
            className="mt-6 rounded-xl bg-[#252525] px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            Tekrar Dene
          </button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const { stats, salesChart, recentOrders } = data;

  const statCards = [
    {
      title: "Toplam Gelir",
      value: currency(stats.totalRevenue),
      description: "Mağazanın toplam satış geliri",
      icon: "revenue",
      tone: "amber",
    },
    {
      title: "Toplam Sipariş",
      value: numberFormat(stats.orderCount),
      description: "Mağazadaki sipariş sayısı",
      icon: "orders",
      tone: "blue",
    },
    {
      title: "Toplam Ürün",
      value: numberFormat(stats.productCount),
      description: "Mağaza kataloğundaki ürünler",
      icon: "products",
      tone: "purple",
    },
    {
      title: "Toplam Kullanıcı",
      value: numberFormat(stats.userCount),
      description: "Kayıtlı müşteri hesapları",
      icon: "users",
      tone: "green",
    },
  ];

  const secondaryCards = [
    {
      title: "Bekleyen Sipariş",
      value: numberFormat(stats.pendingOrderCount),
      icon: "pending",
      tone: "amber",
      href: "/admin/orders",
    },
    {
      title: "Teslim Edilen",
      value: numberFormat(stats.deliveredOrderCount),
      icon: "delivered",
      tone: "green",
      href: "/admin/orders",
    },
    {
      title: "Düşük Stok",
      value: numberFormat(stats.lowStockProductCount),
      icon: "stock",
      tone: "rose",
      href: "/admin/products",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f5] p-5 text-[#252525] md:p-8 xl:p-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-amber-600">
              SHOPSPHERE / OVERVIEW
            </p>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Yönetim Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Mağazanızın genel durumunu ve performansını buradan takip edin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3.5 py-2.5 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              <span className="text-xs font-semibold text-gray-600">
                Mağaza aktif
              </span>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-600 shadow-sm transition hover:border-amber-300 hover:text-amber-700 disabled:opacity-50"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              Yenile
            </button>
          </div>
        </section>

        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
            <span>{error}</span>
            <button onClick={fetchDashboard} className="font-semibold underline">
              Yeniden dene
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </section>

        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {secondaryCards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-amber-100 hover:shadow-md"
            >
              <div>
                <p className="text-xs font-medium text-gray-500">
                  {card.title}
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneStyles[card.tone].icon}`}
              >
                <DashboardIcon name={card.icon} />
              </div>
            </Link>
          ))}
        </section>

        <section className="mt-8 grid grid-cols-1 gap-5 2xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">Satış Performansı</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Günlük gelir ve sipariş hareketleri
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Günlük satış geliri
              </div>
            </div>

            {salesChart.some((item) => item.revenue > 0) ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={salesChart}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="dashboardSalesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#D99A36"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="95%"
                          stopColor="#D99A36"
                          stopOpacity={0.015}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#F1F1EF"
                      strokeDasharray="4 5"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#9CA3AF", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={24}
                    />

                    <YAxis
                      tickFormatter={(value) => `${numberFormat(value)} ₺`}
                      tick={{ fill: "#9CA3AF", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={75}
                    />

                    <Tooltip
                      content={<SalesTooltip />}
                      cursor={{
                        stroke: "#D99A36",
                        strokeDasharray: "4 4",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#D99A36"
                      strokeWidth={3}
                      fill="url(#dashboardSalesGradient)"
                      activeDot={{
                        r: 6,
                        fill: "#D99A36",
                        stroke: "#FFFFFF",
                        strokeWidth: 3,
                      }}
                      animationDuration={1000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[300px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <DashboardIcon name="reports" size={28} />
                </div>
                <p className="font-semibold">Henüz satış verisi yok</p>
                <p className="mt-2 max-w-xs text-sm leading-6 text-gray-400">
                  Satış gerçekleştikçe performans grafiği burada görüntülenecek.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
              <p className="text-xs text-gray-400">
                Grafikte günlük satış gelirleri gösterilir.
              </p>
              <Link
                href="/admin/reports"
                className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 transition hover:text-amber-800"
              >
                Detaylı raporları incele
                <DashboardIcon name="arrow" size={15} />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Hızlı Erişim</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Yönetim işlemlerine kolayca ulaşın
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf9f6] text-amber-600">
                <DashboardIcon name="orders" />
              </div>
            </div>

            <div className="space-y-3">
              <QuickLink
                href="/admin/orders"
                title="Siparişleri yönet"
                description="Siparişleri görüntüle ve durumlarını güncelle"
                icon="orders"
              />
              <QuickLink
                href="/admin/products"
                title="Ürün kataloğu"
                description="Ürün ekle, düzenle ve stokları kontrol et"
                icon="products"
              />
              <QuickLink
                href="/admin/reports"
                title="Satış raporları"
                description="Satış performansını ve analizleri incele"
                icon="reports"
              />
              <QuickLink
                href="/admin/users"
                title="Müşteriler"
                description="Kayıtlı kullanıcıları ve hesapları görüntüle"
                icon="users"
              />
            </div>

            <div className="mt-6 rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-[#faf9f6] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
                  <DashboardIcon name="stock" size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold">Stok kontrolü</p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {stats.lowStockProductCount > 0
                      ? `${stats.lowStockProductCount} ürün düşük stok seviyesinde. Kontrol etmeni öneririz.`
                      : "Şu anda düşük stok uyarısı bulunmuyor."}
                  </p>
                  {stats.lowStockProductCount > 0 && (
                    <Link
                      href="/admin/products"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
                    >
                      Ürünleri kontrol et
                      <DashboardIcon name="arrow" size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 md:flex-row md:items-center md:px-7">
            <div>
              <h2 className="text-lg font-bold">Son Siparişler</h2>
              <p className="mt-1 text-sm text-gray-400">
                Mağazanızdaki en son sipariş hareketleri
              </p>
            </div>

            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-amber-300 hover:text-amber-700 md:self-auto"
            >
              Tüm siparişler
              <DashboardIcon name="arrow" size={15} />
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="bg-[#faf9f6] text-[10px] font-semibold uppercase tracking-[1px] text-gray-400">
                    <th className="px-7 py-4">Sipariş</th>
                    <th className="px-5 py-4">Müşteri</th>
                    <th className="px-5 py-4">Tarih</th>
                    <th className="px-5 py-4">Durum</th>
                    <th className="px-5 py-4">Tutar</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-50">
                  {recentOrders.map((order) => {
                    const status =
                      statusInfo[order.status] ?? statusInfo.PENDING;

                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-[#faf9f6]/70"
                      >
                        <td className="px-7 py-4">
                          <p className="text-xs font-bold text-[#252525]">
                            {order.orderNumber}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            {order.totalQuantity} ürün
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-xs font-semibold text-gray-700">
                            {order.customerName}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            {order.customerEmail}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString(
                            "tr-TR",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold ${status.background} ${status.color}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-xs font-bold text-[#252525]">
                          {currency(Number(order.total))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex min-h-[200px] flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold">Henüz sipariş bulunmuyor</p>
              <p className="mt-2 text-xs text-gray-400">
                Yeni siparişler burada listelenecek.
              </p>
            </div>
          )}
        </section>

        <footer className="mt-8 flex flex-col justify-between gap-2 px-1 text-xs text-gray-400 sm:flex-row">
          <p>© 2026 ShopSphere Yönetim Paneli</p>
          <p>Mağaza yönetimi ve performans özeti</p>
        </footer>
      </div>
    </main>
  );
}

const toneStyles: Record<
  string,
  { icon: string; value: string; label: string }
> = {
  amber: {
    icon: "bg-amber-50 text-amber-600",
    value: "text-amber-700",
    label: "bg-amber-50 text-amber-700",
  },
  blue: {
    icon: "bg-blue-50 text-blue-600",
    value: "text-blue-700",
    label: "bg-blue-50 text-blue-700",
  },
  purple: {
    icon: "bg-violet-50 text-violet-600",
    value: "text-violet-700",
    label: "bg-violet-50 text-violet-700",
  },
  green: {
    icon: "bg-emerald-50 text-emerald-600",
    value: "text-emerald-700",
    label: "bg-emerald-50 text-emerald-700",
  },
  rose: {
    icon: "bg-rose-50 text-rose-600",
    value: "text-rose-700",
    label: "bg-rose-50 text-rose-700",
  },
};

function StatCard({
  title,
  value,
  description,
  icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  tone: string;
}) {
  const style = toneStyles[tone] ?? toneStyles.amber;

  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-100 hover:shadow-lg hover:shadow-black/[0.025] md:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition duration-200 group-hover:scale-105 ${style.icon}`}
        >
          <DashboardIcon name={icon} />
        </div>
      </div>

      <p className="mt-5 break-words text-2xl font-bold tracking-tight md:text-[28px]">
        {value}
      </p>

      <p className="mt-3 border-t border-gray-50 pt-3 text-[11px] leading-5 text-gray-400">
        {description}
      </p>
    </div>
  );
}

function QuickLink({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3.5 transition duration-200 hover:border-amber-100 hover:bg-[#faf9f6]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#faf9f6] text-gray-500 transition group-hover:bg-amber-50 group-hover:text-amber-600">
        <DashboardIcon name={icon} size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-gray-700 transition group-hover:text-amber-700">
          {title}
        </p>
        <p className="mt-1 truncate text-[10px] text-gray-400">
          {description}
        </p>
      </div>

      <div className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-amber-600">
        <DashboardIcon name="arrow" size={15} />
      </div>
    </Link>
  );
}
