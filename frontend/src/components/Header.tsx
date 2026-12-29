"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import CartCount from "@/components/CartCount";

export default function Header() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const initials = user?.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    setIsMenuOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-[#252525]"
        >
          Shop<span className="text-amber-600">Sphere</span>
        </Link>

        {/* Mağaza Navigasyonu */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-gray-600 md:flex">
          <Link href="/" className="transition hover:text-amber-700">
            Ana Sayfa
          </Link>

          <Link
            href="/products?audience=WOMEN"
            className="transition hover:text-amber-700"
          >
            Kadın
          </Link>

          <Link
            href="/products?audience=MEN"
            className="transition hover:text-amber-700"
          >
            Erkek
          </Link>

          <Link
            href="/products?category=Moda"
            className="transition hover:text-amber-700"
          >
            Moda
          </Link>

          <Link
            href="/products?category=Aksesuar"
            className="transition hover:text-amber-700"
          >
            Aksesuar
          </Link>

          <Link
            href="/products?category=Teknoloji"
            className="transition hover:text-amber-700"
          >
            Teknoloji
          </Link>

          <Link
            href="/products?category=Yaşam"
            className="transition hover:text-amber-700"
          >
            Yaşam
          </Link>
        </nav>

        {/* Sepet ve Kullanıcı Alanı */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Sepetim */}
          <Link
            href="/cart"
            className="rounded-full bg-[#252525] px-4 py-2.5 text-white transition hover:bg-amber-600 sm:px-5"
          >
            <span className="flex items-center gap-2 text-sm">
              Sepetim
              <CartCount />
            </span>
          </Link>

          {/* Kullanıcı Menüsü */}
          {!isLoading && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-3 rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-amber-500 hover:shadow-sm"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#252525] text-sm font-semibold text-white">
                  {initials}
                </div>

                <span className="hidden text-sm font-medium text-[#252525] sm:block">
                  {user.name}
                </span>

                <svg
                  className={`h-4 w-4 text-gray-500 transition-transform ${
                    isMenuOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>

              {/* Açılır Kullanıcı Menüsü */}
              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-black/10"
                >
                  <div className="border-b border-gray-100 px-5 py-4">
                    <p className="text-sm font-semibold text-[#252525]">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-2">
                    {isAdmin && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-amber-800 transition hover:bg-amber-50"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.7}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 13h6V4H4v9Zm10 7h6V11h-6v9Zm0-16v3h6V4h-6ZM4 20h6v-3H4v3Z"
                          />
                        </svg>
                        Yönetim Paneline Git
                      </Link>
                    )}

                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-700 transition hover:bg-amber-50 hover:text-amber-700"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.7}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0"
                        />
                      </svg>
                      Hesabım
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.7}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
                        />
                      </svg>
                      Çıkış Yap
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !isLoading ? (
            <Link
              href="/login"
              className="text-sm font-medium text-gray-700 transition hover:text-amber-600"
            >
              Giriş Yap
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
