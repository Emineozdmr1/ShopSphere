
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const menuItems = [
  { label: "Dashboard", icon: "▦", href: "/admin" },
  { label: "Ürün Yönetimi", icon: "◇", href: "/admin/products" },
  { label: "Sipariş Yönetimi", icon: "▤", href: "/admin/orders" },
  { label: "Kullanıcı Yönetimi", icon: "♙", href: "/admin/users" },
  { label: "Raporlar", icon: "▥", href: "/admin/reports" },
  { label: "Ayarlar", icon: "⚙", href: "/admin/settings" },
  { label: "Sipariş Ayarları", icon: "◷", href: "/admin/order-settings" },
  { label: "Görünüm Ayarları", icon: "◐", href: "/admin/appearance" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    if (!user || user.role !== "ADMIN") {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await logout();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
          <p className="text-sm font-medium text-[#555]">
            Yönetim paneli kontrol ediliyor...
          </p>
        </div>
      </div>
    );
  }

  const pageTitle =
    menuItems.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    )?.label ?? "Yönetim Paneli";

  const sidebar = (
    <aside
      className={`flex h-full flex-col bg-[#202020] text-white transition-all duration-300 ${
        collapsed ? "w-[76px]" : "w-[250px]"
      }`}
    >
      <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-xl">
            🛍️
          </div>

          {!collapsed && (
            <span className="whitespace-nowrap text-lg font-bold">
              Shop<span className="text-amber-500">Sphere</span>
            </span>
          )}
        </Link>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white lg:block"
          aria-label="Menüyü daralt veya genişlet"
        >
          {collapsed ? "»" : "«"}
        </button>
      </div>

      <div className="px-3 pt-7">
        {!collapsed && (
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-gray-500">
            Yönetim Menüsü
          </p>
        )}

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-4 rounded-xl px-3 py-3.5 text-sm transition ${
                  active
                    ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <span className="w-7 shrink-0 text-center text-xl">
                  {item.icon}
                </span>

                {!collapsed && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-3">
        <Link
          href="/"
          title={collapsed ? "Mağazaya dön" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <span className="text-lg">↗</span>
          {!collapsed && <span>Mağazaya Dön</span>}
        </Link>

        <div className="mt-3 border-t border-white/10 pt-4">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed ? "Çıkış yap" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <span className="text-lg">⇥</span>
            {!collapsed && (
              <span>{loggingOut ? "Çıkış yapılıyor..." : "Çıkış Yap"}</span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#252525]">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">
          {sidebar}
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              className="absolute inset-0 bg-black/50"
              onClick={() => setMobileOpen(false)}
              aria-label="Menüyü kapat"
            />

            <div className="relative h-full w-[280px] max-w-[85vw]">
              {sidebar}
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 md:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl p-2 text-xl transition hover:bg-gray-100 lg:hidden"
                aria-label="Menüyü aç"
              >
                ☰
              </button>

              <div>
                <p className="text-xs text-gray-400">ShopSphere Yönetim</p>
                <h1 className="text-sm font-semibold md:text-base">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-semibold text-amber-700">
                {user.name?.charAt(0).toUpperCase() || "A"}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-gray-400">Yönetici</p>
              </div>
            </div>
          </header>

          <div className="flex-1">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
