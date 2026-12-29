
"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type AppearanceSettings = {
  announcementEnabled: boolean;
  announcementText: string;
  maintenanceMode: boolean;
  homeHeroTitle: string;
  homeHeroDescription: string;
};

const defaultSettings: AppearanceSettings = {
  announcementEnabled: false,
  announcementText: "",
  maintenanceMode: false,
  homeHeroTitle: "",
  homeHeroDescription: "",
};

export default function AppearanceSettingsPage() {
  const [settings, setSettings] =
    useState<AppearanceSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/admin/appearance-settings`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Görünüm ayarları yüklenemedi.");
        }

        setSettings({
          announcementEnabled: data.settings.announcementEnabled ?? false,
          announcementText: data.settings.announcementText ?? "",
          maintenanceMode: data.settings.maintenanceMode ?? false,
          homeHeroTitle: data.settings.homeHeroTitle ?? "",
          homeHeroDescription: data.settings.homeHeroDescription ?? "",
        });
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

    loadSettings();
  }, []);

  function updateSetting<K extends keyof AppearanceSettings>(
    key: K,
    value: AppearanceSettings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSuccess("");
  }

  async function handleSave() {
    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/admin/appearance-settings`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(settings),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ayarlar kaydedilemedi.");
      }

      if (data.settings) {
        setSettings({
          announcementEnabled: data.settings.announcementEnabled ?? false,
          announcementText: data.settings.announcementText ?? "",
          maintenanceMode: data.settings.maintenanceMode ?? false,
          homeHeroTitle: data.settings.homeHeroTitle ?? "",
          homeHeroDescription: data.settings.homeHeroDescription ?? "",
        });
      }

      setSuccess("Değişiklikler kaydedildi.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ayarlar kaydedilirken bir hata oluştu."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
          <p className="text-sm text-gray-500">
            Görünüm ayarları yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full px-4 py-8 md:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-amber-600">
              Mağaza Yönetimi
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#252525] md:text-3xl">
              Görünüm Ayarları
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
              Mağazanın ana sayfa metinlerini, duyuru alanını ve ziyaretçi
              erişimini buradan yönetebilirsin.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Yönetim paneli aktif
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            {/* Duyuru alanı */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl">
                      📢
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#252525]">
                        Duyuru Çubuğu
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Mağazanın üst bölümünde gösterilecek duyuru.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateSetting(
                        "announcementEnabled",
                        !settings.announcementEnabled
                      )
                    }
                    aria-pressed={settings.announcementEnabled}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      settings.announcementEnabled
                        ? "bg-amber-600"
                        : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        settings.announcementEnabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-3 p-6">
                <label className="text-sm font-medium text-gray-700">
                  Duyuru metni
                </label>
                <textarea
                  value={settings.announcementText}
                  onChange={(e) =>
                    updateSetting("announcementText", e.target.value)
                  }
                  maxLength={300}
                  rows={3}
                  placeholder="Örn. 1.500 TL ve üzeri alışverişlerde ücretsiz kargo!"
                  className="w-full resize-none rounded-xl border border-gray-200 bg-[#fafaf9] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>
                    {settings.announcementEnabled
                      ? "Duyuru çubuğu açık."
                      : "Duyuru çubuğu kapalı."}
                  </span>
                  <span>{settings.announcementText.length}/300</span>
                </div>

                {settings.announcementText.trim() && (
                  <div className="overflow-hidden rounded-xl border border-amber-200">
                    <p className="bg-amber-600 px-4 py-3 text-center text-sm font-medium text-white">
                      {settings.announcementText}
                    </p>
                    <p className="bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-800">
                      Duyuru önizlemesi
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Ana sayfa içerikleri */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                    🏠
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#252525]">
                      Ana Sayfa İçerikleri
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Mağazanın karşılama alanındaki metinleri düzenle.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ana başlık
                  </label>
                  <input
                    type="text"
                    value={settings.homeHeroTitle}
                    onChange={(e) =>
                      updateSetting("homeHeroTitle", e.target.value)
                    }
                    maxLength={120}
                    placeholder="Örn. Tarzını Yeniden Keşfet"
                    className="w-full rounded-xl border border-gray-200 bg-[#fafaf9] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                  <p className="mt-2 text-right text-xs text-gray-400">
                    {settings.homeHeroTitle.length}/120
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Açıklama
                  </label>
                  <textarea
                    value={settings.homeHeroDescription}
                    onChange={(e) =>
                      updateSetting("homeHeroDescription", e.target.value)
                    }
                    maxLength={600}
                    rows={4}
                    placeholder="Mağazanı tanıtan kısa ve etkileyici bir açıklama yaz."
                    className="w-full resize-none rounded-xl border border-gray-200 bg-[#fafaf9] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                  <p className="mt-2 text-right text-xs text-gray-400">
                    {settings.homeHeroDescription.length}/600
                  </p>
                </div>

                <div className="rounded-xl bg-[#faf9f6] p-5">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[2px] text-gray-400">
                    İçerik önizlemesi
                  </p>
                  <h4 className="text-xl font-bold text-[#252525]">
                    {settings.homeHeroTitle || "Ana sayfa başlığın"}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {settings.homeHeroDescription ||
                      "Ana sayfa açıklaman burada görüntülenecek."}
                  </p>
                </div>
              </div>
            </section>

            {/* Bakım modu */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-xl">
                    🛠️
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#252525]">
                      Bakım Modu
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Mağazayı geçici olarak ziyaretçilere kapat.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <p className="text-sm font-semibold text-[#252525]">
                    {settings.maintenanceMode
                      ? "Bakım modu etkin"
                      : "Mağaza normal şekilde yayında"}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {settings.maintenanceMode
                      ? "Bu ayar kaydedildiğinde ziyaretçiler bakım ekranıyla karşılaşacak. Yönetim paneli erişilebilir kalacak."
                      : "Bakım modu kapalı. Ziyaretçiler mağazayı normal şekilde görüntüleyebilir."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateSetting(
                      "maintenanceMode",
                      !settings.maintenanceMode
                    )
                  }
                  aria-pressed={settings.maintenanceMode}
                  className={`shrink-0 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                    settings.maintenanceMode
                      ? "bg-rose-600 text-white hover:bg-rose-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {settings.maintenanceMode
                    ? "Bakım Modunu Kapat"
                    : "Bakım Modunu Aç"}
                </button>
              </div>

              {settings.maintenanceMode && (
                <div className="mx-6 mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">
                  Dikkat: Değişiklikleri kaydettiğinde mağazanın ziyaretçilere
                  gösterilmesi bakım modu uygulamasına bağlı olacaktır.
                </div>
              )}
            </section>
          </div>

          {/* Sağ özet alanı */}
          <aside className="space-y-5">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-[#252525]">
                Görünüm Özeti
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Mevcut düzenleme durumun.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Duyuru çubuğu</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      settings.announcementEnabled
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {settings.announcementEnabled ? "Açık" : "Kapalı"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Bakım modu</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      settings.maintenanceMode
                        ? "bg-rose-50 text-rose-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {settings.maintenanceMode ? "Etkin" : "Kapalı"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                <div>
                  <p className="text-sm text-gray-500">Ana sayfa başlığı</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                    {settings.homeHeroTitle || "Henüz belirlenmedi"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                💡
              </div>
              <h3 className="mt-4 font-semibold text-[#252525]">
                Küçük bir öneri
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Duyuru metinlerini kısa ve anlaşılır tut. Ana sayfa başlığında
                ise mağazanın tarzını yansıtan özgün bir ifade kullan.
              </p>
            </div>
          </aside>
        </div>

        {/* Kaydetme alanı */}
        <div className="sticky bottom-4 z-20 flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:px-6">
          <p className="text-sm text-gray-500">
            Değişikliklerin mağazada uygulanması için ayarları kaydet.
          </p>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252525] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Kaydediliyor...
              </>
            ) : (
              "Değişiklikleri Kaydet"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
