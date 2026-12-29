
"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
} from "recharts";

type ReportDays = 7 | 30 | 90;

type ReportSummary = {
  totalRevenue: number;
  totalOrderCount: number;
  validOrderCount: number;
  cancelledOrderCount: number;
  averageOrderValue: number;
  totalQuantity: number;
};

type DailySale = {
  date: string;
  label: string;
  revenue: number;
  orderCount: number;
};

type TopProduct = {
  productTitle: string;
  quantity: number;
  revenue: number;
};

type OrderStatusCounts = {
  PENDING: number;
  PROCESSING: number;
  SHIPPED: number;
  DELIVERED: number;
  CANCELLED: number;
};

type ReportData = {
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
  summary: ReportSummary;
  statusCounts: OrderStatusCounts;
  dailySales: DailySale[];
  topProducts: TopProduct[];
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

const statusInformation = [
  {
    key: "PENDING",
    label: "Bekleyen",
    color: "#F59E0B",
  },
  {
    key: "PROCESSING",
    label: "Hazırlanıyor",
    color: "#3B82F6",
  },
  {
    key: "SHIPPED",
    label: "Kargoda",
    color: "#8B5CF6",
  },
  {
    key: "DELIVERED",
    label: "Teslim edildi",
    color: "#10B981",
  },
  {
    key: "CANCELLED",
    label: "İptal edildi",
    color: "#F43F5E",
  },
] as const;

const CustomSalesTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DailySale }>;
}) => {
  if (!active || !payload?.length) return null;

  const sale = payload[0].payload;

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-xl">
      <p className="mb-2 text-xs font-medium text-gray-400">
        {sale.label}
      </p>
      <p className="text-lg font-bold text-[#252525]">
        {currency(sale.revenue)}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {numberFormat(sale.orderCount)} sipariş
      </p>
    </div>
  );
};

const CustomProductTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: TopProduct }>;
}) => {
  if (!active || !payload?.length) return null;

  const product = payload[0].payload;

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-xl">
      <p className="max-w-[220px] text-sm font-semibold text-[#252525]">
        {product.productTitle}
      </p>
      <p className="mt-2 text-xs text-gray-500">
        Satış: {numberFormat(product.quantity)} adet
      </p>
      <p className="mt-1 text-sm font-bold text-amber-600">
        {currency(product.revenue)}
      </p>
    </div>
  );
};

export default function AdminReportsPage() {
  const [days, setDays] = useState<ReportDays>(30);
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/reports?days=${days}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Raporlar alınamadı."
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
  }, [days]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const totalStatusCount = data
    ? Object.values(data.statusCounts).reduce(
        (sum, count) => sum + count,
        0
      )
    : 0;

  if (loading && !data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
          <p className="text-sm text-gray-500">
            Satış raporları hazırlanıyor...
          </p>
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-4xl">⚠️</div>
          <h2 className="mb-2 text-xl font-semibold">
            Raporlar yüklenemedi
          </h2>
          <p className="mb-6 text-sm text-gray-500">
            {error}
          </p>
          <button
            onClick={fetchReports}
            className="rounded-xl bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Tekrar Dene
          </button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const { summary, dailySales, topProducts, statusCounts } = data;

  const statusData = statusInformation.map((status) => ({
    name: status.label,
    value: statusCounts[status.key as keyof OrderStatusCounts],
    color: status.color,
  }));

  const hasStatusData = statusData.some((item) => item.value > 0);

  const maxQuantity = Math.max(
    ...topProducts.map((product) => product.quantity),
    1
  );

  return (
    <main className="min-h-screen bg-[#f7f7f5] p-5 text-[#252525] md:p-8 xl:p-10">
      <div className="mx-auto w-full max-w-[1600px]">

        {/* HEADER */}
        <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[2px] text-amber-600">
              SHOPSPHERE ANALİTİK
            </p>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Satış Raporları
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Mağazanızın satış performansını ve sipariş istatistiklerini inceleyin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[7, 30, 90].map((period) => (
              <button
                key={period}
                onClick={() => setDays(period as ReportDays)}
                disabled={loading}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  days === period
                    ? "bg-[#252525] text-white shadow-sm"
                    : "border border-gray-200 bg-white text-gray-500 hover:border-amber-300 hover:text-amber-700"
                }`}
              >
                {period} Gün
              </button>
            ))}

            <button
              onClick={fetchReports}
              disabled={loading}
              title="Raporları yenile"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-amber-300 hover:text-amber-600 disabled:opacity-50"
            >
              <span className={loading ? "animate-spin" : ""}>
                ↻
              </span>
            </button>
          </div>
        </section>

        {error && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
            <p>{error}</p>
            <button
              onClick={fetchReports}
              className="shrink-0 font-semibold underline"
            >
              Yeniden dene
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ReportCard
            title="Toplam Satış"
            value={currency(summary.totalRevenue)}
            description="İptal edilmeyen siparişlerin geliri"
            icon="₺"
            color="amber"
          />
          <ReportCard
            title="Toplam Sipariş"
            value={numberFormat(summary.totalOrderCount)}
            description="Seçilen dönemdeki tüm siparişler"
            icon="▤"
            color="blue"
          />
          <ReportCard
            title="Ortalama Sipariş"
            value={currency(summary.averageOrderValue)}
            description="İptal edilmeyen siparişlerin ortalaması"
            icon="◈"
            color="purple"
          />
          <ReportCard
            title="Satılan Ürün Adedi"
            value={numberFormat(summary.totalQuantity)}
            description="İptal edilmeyen siparişlerdeki adet"
            icon="◇"
            color="green"
          />
        </section>

        {/* SECONDARY INFORMATION */}
        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SecondaryCard
            title="Geçerli sipariş"
            value={numberFormat(summary.validOrderCount)}
          />
          <SecondaryCard
            title="İptal edilen sipariş"
            value={numberFormat(summary.cancelledOrderCount)}
            danger
          />
          <SecondaryCard
            title="Rapor dönemi"
            value={`Son ${days} gün`}
          />
        </section>

        {/* SALES AREA CHART */}
        <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">
                Günlük Satış Performansı
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Seçilen dönemdeki günlük satış gelirleri
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Günlük gelir
            </div>
          </div>

          {dailySales.some((day) => day.revenue > 0) ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailySales}
                  margin={{
                    top: 12,
                    right: 12,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="salesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#D99A36"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="#D99A36"
                        stopOpacity={0.01}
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
                    interval={
                      days === 7 ? 0 : days === 30 ? 4 : 9
                    }
                    minTickGap={12}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      `${numberFormat(value)} ₺`
                    }
                    tick={{ fill: "#9CA3AF", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={75}
                  />

                  <Tooltip
                    content={<CustomSalesTooltip />}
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
                    fill="url(#salesGradient)"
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
            <EmptyState
              icon="📈"
              title="Henüz satış verisi yok"
              description="Satış gerçekleştiğinde günlük performans grafiği burada görüntülenecek."
            />
          )}

          <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-gray-100 pt-5 text-xs text-gray-400">
            <span>
              Toplam {numberFormat(summary.validOrderCount)} geçerli sipariş
            </span>
            <span className="font-semibold text-[#252525]">
              {currency(summary.totalRevenue)} toplam gelir
            </span>
          </div>
        </section>

        {/* STATUS AND TOP PRODUCTS */}
        <section className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* DONUT CHART */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5">
              <h2 className="text-lg font-bold">
                Sipariş Durumları
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Siparişlerin durumlarına göre dağılımı
              </p>
            </div>

            {hasStatusData ? (
              <>
                <div className="relative h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={72}
                        outerRadius={102}
                        paddingAngle={4}
                        cornerRadius={5}
                        stroke="none"
                        animationDuration={900}
                      >
                        {statusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => [
                          `${numberFormat(Number(value))} sipariş`,
                          "Sipariş sayısı",
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #F3F4F6",
                          boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold tracking-tight">
                      {numberFormat(totalStatusCount)}
                    </span>
                    <span className="mt-1 text-xs text-gray-400">
                      Toplam sipariş
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {statusData.map((status) => {
                    const percentage =
                      totalStatusCount > 0
                        ? (status.value / totalStatusCount) * 100
                        : 0;

                    return (
                      <div
                        key={status.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#faf9f6] px-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: status.color }}
                          />
                          <span className="truncate text-xs text-gray-600">
                            {status.name}
                          </span>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="text-sm font-bold">
                            {numberFormat(status.value)}
                          </span>
                          <span className="ml-2 text-[10px] text-gray-400">
                            %{percentage.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <EmptyState
                icon="◉"
                title="Henüz sipariş bulunmuyor"
                description="Sipariş durumlarının dağılımı burada görüntülenecek."
              />
            )}
          </div>

          {/* TOP PRODUCTS BAR CHART */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                En Çok Satılan Ürünler
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Adet bazında en çok tercih edilen ilk 5 ürün
              </p>
            </div>

            {topProducts.length > 0 ? (
              <>
                <div className="mb-5 flex items-center justify-between rounded-xl bg-[#faf9f6] p-4">
                  <div>
                    <p className="text-xs text-gray-400">
                      En çok satan ürün
                    </p>
                    <p className="mt-1 max-w-[220px] truncate text-sm font-bold">
                      {topProducts[0].productTitle}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-amber-600">
                      {numberFormat(topProducts[0].quantity)}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Satılan adet
                    </p>
                  </div>
                </div>

                <div className="h-[270px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topProducts}
                      layout="vertical"
                      margin={{
                        top: 5,
                        right: 18,
                        left: 5,
                        bottom: 5,
                      }}
                      barCategoryGap="25%"
                    >
                      <CartesianGrid
                        stroke="#F1F1EF"
                        strokeDasharray="4 5"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        tick={{ fill: "#9CA3AF", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="productTitle"
                        width={115}
                        tick={{
                          fill: "#6B7280",
                          fontSize: 10,
                        }}
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        content={<CustomProductTooltip />}
                        cursor={{ fill: "#FAF9F6" }}
                      />

                      <Bar
                        dataKey="quantity"
                        fill="#D99A36"
                        radius={[0, 7, 7, 0]}
                        maxBarSize={24}
                        animationDuration={1000}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                  {topProducts.map((product, index) => (
                    <div
                      key={product.productTitle}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="min-w-0 truncate text-gray-500">
                        <span className="mr-2 font-bold text-amber-600">
                          {index + 1}.
                        </span>
                        {product.productTitle}
                      </span>
                      <span className="shrink-0 font-semibold text-[#252525]">
                        {currency(product.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon="🛍️"
                title="Henüz satış verisi yok"
                description="Ürün satışları burada listelenecek."
              />
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-8 flex flex-col justify-between gap-2 px-1 text-xs text-gray-400 sm:flex-row">
          <p>© 2026 ShopSphere Yönetim Paneli</p>
          <p>Satış ve Performans Analizi</p>
        </footer>

      </div>
    </main>
  );
}

function SecondaryCard({
  title,
  value,
  danger = false,
}: {
  title: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <p className="text-sm text-gray-500">{title}</p>
      <p
        className={`mt-2 text-2xl font-bold ${
          danger ? "text-rose-600" : "text-[#252525]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
      <span className="mb-4 text-4xl text-amber-500">{icon}</span>
      <p className="font-semibold text-[#252525]">{title}</p>
      <p className="mt-2 max-w-xs text-sm leading-6 text-gray-400">
        {description}
      </p>
    </div>
  );
}

function ReportCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  color: "amber" | "blue" | "purple" | "green";
}) {
  const styles = {
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex items-start justify-between gap-2">
        <p className="text-sm leading-5 text-gray-500">
          {title}
        </p>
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
