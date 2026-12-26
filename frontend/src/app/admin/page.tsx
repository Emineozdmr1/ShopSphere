
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

type DashboardStats = {
  userCount: number;
  productCount: number;
  orderCount: number;
  pendingOrderCount: number;
};

const menuItems = [
  { label: "Dashboard", icon: "▦", href: "/admin", active: true },
  { label: "Ürün Yönetimi", icon: "◇", href: "/admin/products" },
  { label: "Sipariş Yönetimi", icon: "🛒", href: "/admin/orders" },
  { label: "Kullanıcı Yönetimi", icon: "♙", href: "/admin/users" },
  { label: "Raporlar", icon: "▥", href: "/admin/reports" },
  { label: "Ayarlar", icon: "⚙", href: "/admin/settings" },
];

export default function AdminPage() {
  const { user, isLoading } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    async function fetchDashboard() {
      try {
        const response = await fetch(
          "http://localhost:4000/api/admin/dashboard",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Dashboard verileri alınamadı."
          );
        }

        setStats(data.stats);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Beklenmeyen bir hata oluştu."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [user, isLoading]);

  if (isLoading || loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Dashboard hazırlanıyor...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 shadow-sm text-center max-w-md w-full">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-semibold mb-3">Bir sorun oluştu</h1>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#252525] text-white px-6 py-3 rounded-xl hover:bg-amber-600 transition"
          >
            Tekrar Dene
          </button>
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
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm transition ${
                  item.active
                    ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-xl w-6 text-center">{item.icon}</span>
                <span>{item.label}</span>
                {!item.active && (
                  <span className="ml-auto text-gray-600">›</span>
                )}
              </Link>
            ))}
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
                <span>←</span> Mağazaya Dön
              </Link>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="flex-1 min-w-0">

          {/* TOPBAR */}
          <header className="h-[76px] bg-white border-b border-gray-100 flex items-center justify-between px-5 md:px-10">
            <div className="relative w-full max-w-md hidden sm:block">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                ⌕
              </span>
              <input
                type="text"
                placeholder="Ara... (ürün, sipariş, kullanıcı)"
                className="w-full bg-[#f7f7f5] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="flex items-center gap-5 ml-auto">
              <button className="relative w-10 h-10 rounded-xl hover:bg-gray-50 text-xl">
                ♧
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
              </button>

              <div className="flex items-center gap-3 border-l border-gray-100 pl-5">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-semibold">
                  A
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">Admin</p>
                  <p className="text-xs text-gray-400">Yönetici</p>
                </div>
              </div>
            </div>
          </header>

          {/* PAGE */}
          <div className="p-5 md:p-10 max-w-[1600px] mx-auto">

            {/* WELCOME */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-9">
              <div>
                <p className="text-xs font-semibold tracking-[2px] text-amber-600 mb-3">
                  SHOPSPHERE YÖNETİM MERKEZİ
                </p>
                <h1 className="text-3xl md:text-[34px] font-bold tracking-tight">
                  Merhaba Admin! <span className="text-2xl">👋</span>
                </h1>
                <p className="text-gray-500 mt-2">
                  Mağazanızın genel durumuna hoş geldiniz.
                </p>
              </div>

              <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm text-gray-500 shadow-sm">
                ◷ &nbsp; Genel Bakış
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <StatCard
                title="Toplam Kullanıcı"
                value={stats?.userCount ?? 0}
                icon="♙"
                color="amber"
              />
              <StatCard
                title="Toplam Ürün"
                value={stats?.productCount ?? 0}
                icon="◇"
                color="blue"
              />
              <StatCard
                title="Toplam Sipariş"
                value={stats?.orderCount ?? 0}
                icon="🛒"
                color="purple"
              />
              <StatCard
                title="Bekleyen Sipariş"
                value={stats?.pendingOrderCount ?? 0}
                icon="◷"
                color="rose"
              />
            </div>

            {/* LOWER CONTENT */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

              {/* SALES PANEL */}
              <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-lg font-bold">Satış İstatistikleri</h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Mağaza performansı
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg">
                    Analiz
                  </span>
                </div>

                <div className="min-h-[220px] flex flex-col items-center justify-center text-center bg-[#faf9f6] rounded-xl border border-dashed border-gray-200 p-6">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-2xl mb-4">
                    ↗
                  </div>
                  <h3 className="font-semibold mb-2">
                    Satış analizleri yakında
                  </h3>
                  <p className="text-sm text-gray-400 max-w-sm leading-6">
                    Günlük satış tutarları ve gelir grafiğini göstermek için
                    raporlama API'sini sonraki aşamada ekleyeceğiz.
                  </p>
                </div>
              </div>

              {/* ORDERS PANEL */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-lg font-bold">Son Siparişler</h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Sipariş yönetimi
                    </p>
                  </div>
                  <Link
                    href="/admin/orders"
                    className="text-xs font-semibold text-amber-600 hover:text-amber-700"
                  >
                    Tümünü Gör →
                  </Link>
                </div>

                <div className="min-h-[220px] flex flex-col items-center justify-center text-center">
                  <div className="text-3xl mb-4">📦</div>
                  <h3 className="font-semibold mb-2">
                    Siparişler burada görüntülenecek
                  </h3>
                  <p className="text-sm text-gray-400 leading-6">
                    Yönetim paneli için tüm kullanıcıların siparişlerini
                    listeleyen admin API'sini ekleyeceğiz.
                  </p>
                </div>
              </div>
            </div>

            {/* BOTTOM BANNER */}
            <div className="mt-8 rounded-2xl overflow-hidden bg-[#252525] text-white p-7 md:p-10 relative">
              <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
              <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <p className="text-xs tracking-[2px] text-amber-500 font-semibold mb-3">
                    SHOPSPHERE E-COMMERCE
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold mb-3">
                    E-ticaretin en şık hali
                  </h2>
                  <p className="text-gray-400 text-sm max-w-lg leading-6">
                    Mağazanızı yönetin, ürünlerinizi geliştirin ve
                    müşterilerinize kusursuz bir alışveriş deneyimi sunun.
                  </p>
                </div>
                <Link
                  href="/"
                  className="shrink-0 inline-flex items-center justify-center bg-amber-500 text-black font-semibold text-sm px-6 py-4 rounded-xl hover:bg-amber-400 transition"
                >
                  Mağazayı Görüntüle →
                </Link>
              </div>
            </div>

            {/* FOOTER */}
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

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: string;
  color: "amber" | "blue" | "purple" | "rose";
}) {
  const styles = {
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition duration-200">
      <div className="flex items-start justify-between mb-6">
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
          {" "}Veritabanından alınan güncel veri
        </p>
      </div>
    </div>
  );
}
