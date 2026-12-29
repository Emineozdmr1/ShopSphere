
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/lib/api";

type ProfileData = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  birthDate: string | null;
  role: "USER" | "ADMIN";
};

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
};

const initialForm: ProfileForm = {
  name: "",
  email: "",
  phone: "",
  birthDate: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#252525] outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

export default function PersonalInfoManager() {
  const { refreshUser } = useAuth();

  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/auth/profile`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Profil bilgileri yüklenemedi.");
        }

        const profile: ProfileData = data.user;

        setForm({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          birthDate: profile.birthDate
            ? profile.birthDate.slice(0, 10)
            : "",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Profil bilgileri yüklenirken hata oluştu."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/profile`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            birthDate: form.birthDate || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profil güncellenemedi.");
      }

      if (data.user) {
        setForm({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          birthDate: data.user.birthDate
            ? data.user.birthDate.slice(0, 10)
            : "",
        });
      }

      await refreshUser();

      setMessage("Kişisel bilgileriniz başarıyla güncellendi.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Profil güncellenirken hata oluştu."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />

        <p className="mt-4 text-sm text-gray-500">
          Kişisel bilgileriniz yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#252525]">
          Kişisel Bilgiler
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Hesap bilgilerinizi güncel tutarak ShopSphere deneyiminizi kişiselleştirin.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          ✓ {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          ! {error}
        </div>
      )}

      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7">
          <p className="text-xs font-medium uppercase tracking-widest text-amber-600">
            Profil Ayarları
          </p>

          <h3 className="mt-2 text-xl font-semibold text-[#252525]">
            Bilgilerinizi düzenleyin
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Ad Soyad *
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={100}
              placeholder="Adınız ve soyadınız"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              E-posta Adresi *
            </label>

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              maxLength={254}
              placeholder="ornek@email.com"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-gray-400">
              Giriş yaparken bu e-posta adresini kullanırsınız.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Telefon Numarası
            </label>

            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              maxLength={20}
              placeholder="05XX XXX XX XX"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Doğum Tarihi
            </label>

            <input
              name="birthDate"
              type="date"
              value={form.birthDate}
              onChange={handleChange}
              max={new Date().toLocaleDateString("en-CA")}
              className={inputClass}
            />

            <p className="mt-2 text-xs text-gray-400">
              Doğum tarihinizi paylaşmak isteğe bağlıdır.
            </p>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Kaydediliyor..." : "Bilgilerimi Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
