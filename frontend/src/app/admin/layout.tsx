
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type MenuItem = {
  label: string;
  href: string;
  icon: string;
};

const menuItems: MenuItem[] = [
  { label: "Dashboard", href: "/admin", icon: "dashboard" },
  { label: "Ürün Yönetimi", href: "/admin/products", icon: "products" },
  { label: "Sipariş Yönetimi", href: "/admin/orders", icon: "orders" },
  { label: "Kullanıcı Yönetimi", href: "/admin/users", icon: "users" },
  { label: "Raporlar", href: "/admin/reports", icon: "reports" },
  { label: "Ayarlar", href: "/admin/settings", icon: "settings" },
  { label: "Sipariş Ayarları", href: "/admin/order-settings", icon: "sliders" },
  { label: "Görünüm Ayarları", href: "/admin/appearance", icon: "appearance" },
];

function Icon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<string, React.ReactNode> = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    products: (
      <>
        <path d="m3 7 9-4 9 4-9 4-9-4Z" />
        <path d="M3 7v10l9 4 9-4V7" />
        <path d="M12 11v10" />
      </>
    ),
    orders: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M16 4a4 4 0 0 1 0 8M18 14a6 6 0 0 1 3.5 6" />
      </>
    ),
    reports: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 15 4-5 4 3 5-7" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
        <circle cx="8" cy="6" r="2" fill="#252525" />
        <circle cx="16" cy="12" r="2" fill="#252525" />
        <circle cx="10" cy="18" r="2" fill="#252525" />
      </>
    ),
    appearance: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M9 9v12" />
      </>
    ),
    store: (
      <>
        <path d="M3 10v10h18V10" />
        <path d="M2 10 4 4h16l2 6" />
        <path d="M2 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
      </>
    ),
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    chevron: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] ?? paths.dashboard}</svg>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const activeItem =
    menuItems.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? menuItems[0];

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  if (isLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-100 border-t-amber-600" />
          <p className="mt-4 text-sm text-gray-500">
            Yönetim paneli hazırlanıyor...
          </p>
        </div>
      </div>
    );
  }

  const sidebar = (
    <aside
      className={`admin-sidebar flex h-full flex-col border-r border-white/[0.06] bg-[#222321] text-white transition-all duration-300 ${
        collapsed ? "w-[82px]" : "w-[258px]"
      }`}
    >
      <div className="flex h-[82px] items-center justify-between border-b border-white/[0.07] px-5">
        <Link
          href="/admin"
          className="flex min-w-0 items-center gap-3"
          title="ShopSphere"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-lg font-bold text-[#252525] shadow-lg shadow-amber-500/20">
            S
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[17px] font-bold tracking-tight">
                ShopSphere
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[2px] text-amber-500">
                Admin Console
              </p>
            </div>
          )}
        </Link>
      </div>

      <div className="px-4 pt-7">
        {!collapsed && (
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.8px] text-gray-500">
            Yönetim
          </p>
        )}

        <nav className="space-y-1.5">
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
                className={`group relative flex h-[46px] items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-amber-500/[0.13] text-amber-400"
                    : "text-gray-400 hover:bg-white/[0.045] hover:text-white"
                } ${collapsed ? "justify-center px-0" : ""}`}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-amber-500" />
                )}

                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                    active
                      ? "bg-amber-500/[0.12] text-amber-400"
                      : "text-gray-400 group-hover:text-white"
                  }`}
                >
                  <Icon name={item.icon} size={19} />
                </span>

                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto px-4 pb-5">
        <div className="mb-4 border-t border-white/[0.07]" />

        <Link
          href="/"
          title={collapsed ? "Mağazaya Git" : undefined}
          className={`flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] text-gray-400 transition hover:bg-white/[0.05] hover:text-white ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          <Icon name="store" size={19} />
          {!collapsed && <span>Mağazaya Git</span>}
        </Link>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed ? "Oturumu Kapat" : undefined}
          className={`mt-1 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[13px] text-gray-400 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50 ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          <Icon name="logout" size={19} />
          {!collapsed && (
            <span>{loggingOut ? "Çıkış yapılıyor..." : "Oturumu Kapat"}</span>
          )}
        </button>

        {!collapsed && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-sm font-bold text-amber-400">
              {user.name?.charAt(0)?.toUpperCase() ?? "A"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-gray-200">
                {user.name ?? "Yönetici"}
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                Yönetici hesabı
              </p>
            </div>
            <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#252525]">
      <div className="flex min-h-screen">
        <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
          {sidebar}
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              aria-label="Menüyü kapat"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            />
            <div className="relative h-full w-[280px] max-w-[85vw] animate-[slideIn_.25s_ease-out]">
              {sidebar}
            </div>
          </div>
        )}

        <div
          className={`min-w-0 flex-1 transition-[padding] duration-300 ${
            collapsed ? "lg:pl-[82px]" : "lg:pl-[258px]"
          }`}
        >
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-200/70 bg-white/90 px-5 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setMobileOpen(true);
                  } else {
                    setCollapsed((value) => !value);
                  }
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-amber-300 hover:text-amber-600"
                aria-label="Menüyü aç veya daralt"
              >
                <Icon name="menu" size={19} />
              </button>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-gray-400">
                  ShopSphere / Yönetim
                </p>
                <h1 className="mt-1 text-sm font-bold md:text-[16px]">
                  {activeItem.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-medium text-emerald-700">
                  Sistem aktif
                </span>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-100 bg-amber-50 text-sm font-bold text-amber-700">
                {user.name?.charAt(0)?.toUpperCase() ?? "A"}
              </div>
            </div>
          </header>

          <div className="admin-page-enter">{children}</div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideIn_ {
          from {
            transform: translateX(-20px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .admin-page-enter {
          animation: adminPageEnter 0.35s ease-out both;
        }

        @keyframes adminPageEnter {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .admin-page-enter {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
