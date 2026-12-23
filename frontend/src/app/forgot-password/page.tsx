
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!email) {
      setMessage("Lütfen e-posta adresinizi girin.");
      return;
    }

    setMessage(
      "Form kontrolü başarılı! Şifre sıfırlama bağlantısı gönderme işlemi backend ile etkinleştirilecek."
    );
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
              HESAP GÜVENLİĞİ
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-[#252525]">
              Şifreni mi unuttun?
            </h1>

            <p className="mt-3 text-sm leading-6 text-stone-500">
              Endişelenme. E-posta adresini girerek şifreni yenileme
              sürecini başlatabilirsin.
            </p>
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

            {message && (
              <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#252525] px-4 py-3.5 text-sm font-medium text-white transition hover:bg-amber-600"
            >
              Şifre Yenileme Bağlantısı Gönder
            </button>
          </form>

          <div className="mt-7 border-t border-stone-100 pt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-amber-600 transition hover:text-amber-700"
            >
              ← Giriş sayfasına dön
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-stone-400">
          ShopSphere · Modern alışveriş deneyimi
        </p>
      </div>
    </main>
  );
}
