
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Lütfen e-posta adresinizi ve şifrenizi girin.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "http://localhost:4000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Giriş işlemi başarısız oldu.");
        return;
      }

      // Giriş sonrası kullanıcı bilgisini AuthContext'e aktar
     // Giriş sonrası güncel kullanıcı bilgisini al
const currentUser = await refreshUser();

if (!currentUser) {
  setError("Kullanıcı bilgileri alınamadı. Lütfen tekrar giriş yapın.");
  return;
}

// Kullanıcının rolüne göre yönlendir
if (currentUser.role === "ADMIN") {
  router.replace("/admin");
} else {
  router.replace("/");
}

router.refresh();
    } catch {
      setError(
        "Sunucuya bağlanılamadı. Backend'in çalıştığından emin olun.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleGoogleLogin() {
    setError("Google ile giriş özelliği henüz etkinleştirilmedi.");
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-12">
      <div className="mx-auto max-w-md">
        <Link
          href="/"
          className="mb-10 inline-block text-2xl font-bold tracking-tight text-[#252525]"
        >
          Shop<span className="text-amber-600">Sphere</span>
        </Link>

        <div className="rounded-3xl border border-stone-100 bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8">
            <p className="mb-3 text-sm font-medium text-amber-600">
              TEKRAR HOŞ GELDİN
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-[#252525]">
              Hesabına giriş yap
            </h1>

            <p className="mt-3 text-sm leading-6 text-stone-500">
              ShopSphere alışveriş deneyimine kaldığın yerden devam et.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-[#252525] transition hover:bg-stone-50"
          >
            <svg
              viewBox="0 0 48 48"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-14.9z"
              />
              <path
                fill="#34A853"
                d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2C9.3 39.5 16.1 44 24 44z"
              />
              <path
                fill="#FBBC05"
                d="M12.8 27.7a12 12 0 0 1 0-7.4v-5.2H5.9a20 20 0 0 0 0 17.8z"
              />
              <path
                fill="#EA4335"
                d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4 16.1 4 9.3 8.5 5.9 15.1l6.9 5.2c1.6-4.7 6-8.2 11.2-8.2z"
              />
            </svg>

            Google ile giriş yap
          </button>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-stone-200" />
            <span className="text-xs text-stone-400">
              veya e-posta ile
            </span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                E-posta adresi
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ornek@email.com"
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-[#252525] placeholder:text-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-stone-700"
                >
                  Şifre
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-amber-600 transition hover:text-amber-700"
                >
                  Şifremi unuttum
                </Link>
              </div>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Şifrenizi girin"
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-[#252525] placeholder:text-stone-400 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#252525] px-4 py-3.5 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <div className="mt-7 border-t border-stone-100 pt-6 text-center">
            <p className="text-sm text-stone-500">
              Henüz hesabın yok mu?{" "}
              <Link
                href="/register"
                className="font-semibold text-amber-600 transition hover:text-amber-700"
              >
                Kayıt Ol
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-stone-400">
          ShopSphere · Modern alışveriş deneyimi
        </p>
      </div>
    </main>
  );
}
