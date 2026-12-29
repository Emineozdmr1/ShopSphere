
"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type OrderSettings = {
  preparationTimeDays: number;
  allowCancellation: boolean;
  cancellationWindowHours: number;
};

const API_URL = API_BASE_URL;

const initialSettings: OrderSettings = {
  preparationTimeDays: 1,
  allowCancellation: true,
  cancellationWindowHours: 2,
};

export default function AdminOrderSettingsPage() {
  const [settings, setSettings] =
    useState<OrderSettings>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/order-settings`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Sipariş ayarları alınamadı."
        );
      }

      setSettings({
        ...initialSettings,
        ...result.settings,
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
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateField = <K extends keyof OrderSettings>(
    field: K,
    value: OrderSettings[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSuccess("");
  };

  const handleSave = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !Number.isInteger(settings.preparationTimeDays) ||
      settings.preparationTimeDays < 0 ||
      settings.preparationTimeDays > 30
    ) {
      setError("Hazırlık süresi 0 ile 30 gün arasında olmalıdır.");
      return;
    }

    if (
      !Number.isInteger(settings.cancellationWindowHours) ||
      settings.cancellationWindowHours < 1 ||
      settings.cancellationWindowHours > 168
    ) {
      setError("İptal süresi 1 ile 168 saat arasında olmalıdır.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/order-settings`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            preparationTimeDays: Number(
              settings.preparationTimeDays
            ),
            allowCancellation: settings.allowCancellation,
            cancellationWindowHours: Number(
              settings.cancellationWindowHours
            ),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Sipariş ayarları kaydedilemedi."
        );
      }

      setSettings({
        ...initialSettings,
        ...result.settings,
      });

      setSuccess("Sipariş ayarları başarıyla kaydedildi.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ayarlar kaydedilirken bir hata oluştu."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
          <p className="text-sm text-gray-500">
            Sipariş ayarları yükleniyor...
          </p>
        </div>
      </main>
    );
  }

  if (error && !settings) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-4xl">⚠️</div>
          <h2 className="mb-2 text-xl font-semibold">
            Ayarlar yüklenemedi
          </h2>
          <p className="mb-6 text-sm text-gray-500">{error}</p>
          <button
            type="button"
            onClick={fetchSettings}
            className="rounded-xl bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Tekrar Dene
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] p-5 text-[#252525] md:p-8 xl:p-10">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* HEADER */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[2px] text-amber-600">
              SHOPSPHERE YÖNETİM
            </p>

            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Sipariş Ayarları
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Sipariş hazırlık süresini ve müşterilerinizin iptal
              koşullarını buradan yönetin.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 sm:self-center">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Ayarlar yönetilebilir
          </div>
        </section>

        {/* ALERTS */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 font-semibold"
              aria-label="Hata mesajını kapat"
            >
              ✕
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
            <span className="text-lg">✓</span>
            {success}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* MAIN CONTENT */}
            <div className="space-y-6 xl:col-span-2">
              {/* PREPARATION SETTINGS */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                    ◷
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">
                      Sipariş Hazırlık Süresi
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-gray-400">
                      Yeni siparişlerin hazırlanması için gereken
                      süreyi belirleyin.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-[#faf9f6] p-5">
                  <label
                    htmlFor="preparationTimeDays"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Hazırlık süresi
                  </label>

                  <div className="relative max-w-xs">
                    <input
                      id="preparationTimeDays"
                      type="number"
                      min={0}
                      max={30}
                      step={1}
                      required
                      value={settings.preparationTimeDays}
                      onChange={(event) =>
                        updateField(
                          "preparationTimeDays",
                          Number(event.target.value)
                        )
                      }
                      className="order-input pr-16"
                    />

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                      Gün
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-gray-400">
                    0 ile 30 gün arasında bir değer belirleyebilirsiniz.
                    0 gün, aynı gün hazırlık anlamına gelir.
                  </p>
                </div>
              </section>

              {/* CANCELLATION SETTINGS */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                    ↶
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">
                      Sipariş İptal Koşulları
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-gray-400">
                      Müşterilerinizin siparişlerini hangi koşullarda
                      iptal edebileceğini belirleyin.
                    </p>
                  </div>
                </div>

                {/* CANCELLATION TOGGLE */}
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-[#faf9f6] p-5 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Müşteri sipariş iptaline izin ver
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-5 text-gray-500">
                      Aktif olduğunda müşteriler, belirlediğiniz süre
                      içerisinde bekleyen siparişlerini iptal edebilir.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.allowCancellation}
                    aria-label="Müşteri sipariş iptaline izin ver"
                    onClick={() =>
                      updateField(
                        "allowCancellation",
                        !settings.allowCancellation
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      settings.allowCancellation
                        ? "bg-emerald-500"
                        : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                        settings.allowCancellation
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                {/* CANCELLATION WINDOW */}
                <div
                  className={`mt-5 rounded-xl border p-5 transition ${
                    settings.allowCancellation
                      ? "border-gray-100 bg-white"
                      : "border-gray-100 bg-gray-50 opacity-60"
                  }`}
                >
                  <label
                    htmlFor="cancellationWindowHours"
                    className="mb-2 block text-sm font-semibold"
                  >
                    İptal edilebilecek süre
                  </label>

                  <div className="relative max-w-xs">
                    <input
                      id="cancellationWindowHours"
                      type="number"
                      min={1}
                      max={168}
                      step={1}
                      required
                      disabled={!settings.allowCancellation}
                      value={settings.cancellationWindowHours}
                      onChange={(event) =>
                        updateField(
                          "cancellationWindowHours",
                          Number(event.target.value)
                        )
                      }
                      className="order-input pr-20"
                    />

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                      Saat
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-gray-400">
                    Müşteriler sipariş oluşturulduktan sonra bu süre
                    içerisinde iptal işlemi yapabilir. En fazla 168 saat
                    (7 gün) belirlenebilir.
                  </p>
                </div>

                {!settings.allowCancellation && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                    <span className="text-amber-600">!</span>
                    <p className="text-xs leading-5 text-amber-800">
                      Sipariş iptali devre dışı. Müşteriler kendi
                      hesaplarından sipariş iptali gerçekleştiremez.
                    </p>
                  </div>
                )}
              </section>

              {/* POLICY INFORMATION */}
              <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5 md:p-6">
                <div className="flex items-start gap-3">
                  <span className="text-lg text-amber-700">ⓘ</span>
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      Önemli Bilgilendirme
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-amber-800">
                      Bu ayarlar yeni oluşturulacak siparişlerin
                      hazırlık süresini belirler. Hazırlık süresi sipariş
                      kaydına ayrıca kaydedildiğinden geçmiş siparişlerin
                      bilgileri sonradan değişmez. İptal işlemleri ise
                      siparişin durumu ve iptal süresi kontrol edilerek
                      gerçekleştirilir.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* SIDE PANEL */}
            <aside className="space-y-6">
              {/* SAVE CARD */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <h2 className="text-base font-bold">
                  Değişiklikleri Kaydet
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Sipariş politikalarınızı güncellemek için yaptığınız
                  değişiklikleri kaydedin.
                </p>

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#252525] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      Ayarları Kaydet
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={fetchSettings}
                  disabled={saving}
                  className="mt-3 w-full rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-amber-300 hover:text-amber-700 disabled:opacity-50"
                >
                  Değişiklikleri Geri Al
                </button>
              </section>

              {/* PREPARATION SUMMARY */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                    ◷
                  </div>

                  <div>
                    <h2 className="text-sm font-bold">
                      Hazırlık Özeti
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Sipariş işleme süresi
                    </p>
                  </div>
                </div>

                <p className="text-3xl font-bold tracking-tight">
                  {settings.preparationTimeDays}
                  <span className="ml-2 text-sm font-medium text-gray-400">
                    gün
                  </span>
                </p>

                <p className="mt-3 text-xs leading-5 text-gray-500">
                  {settings.preparationTimeDays === 0
                    ? "Siparişler aynı gün hazırlanacak şekilde ayarlandı."
                    : `Yeni siparişler için ${settings.preparationTimeDays} günlük hazırlık süresi uygulanacak.`}
                </p>
              </section>

              {/* CANCELLATION SUMMARY */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600">
                    ↶
                  </div>

                  <div>
                    <h2 className="text-sm font-bold">
                      İptal Politikası
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Müşteri işlem koşulları
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">
                    İptal izni
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      settings.allowCancellation
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {settings.allowCancellation ? "Aktif" : "Kapalı"}
                  </span>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-400">
                    İptal süresi
                  </p>
                  <p className="mt-2 text-2xl font-bold">
                    {settings.allowCancellation
                      ? `${settings.cancellationWindowHours} saat`
                      : "Devre dışı"}
                  </p>
                </div>

                <div className="mt-5 rounded-xl bg-[#faf9f6] p-4">
                  <p className="text-xs leading-5 text-gray-500">
                    {settings.allowCancellation
                      ? `Müşteriler bekleyen siparişlerini ${settings.cancellationWindowHours} saat içerisinde iptal edebilir.`
                      : "Müşteri sipariş iptali şu anda kapalıdır."}
                  </p>
                </div>
              </section>

              {/* SYSTEM INFORMATION */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    ✓
                  </span>

                  <div>
                    <h2 className="text-sm font-bold">
                      Sistem Durumu
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Veritabanı bağlantısı
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-5 text-gray-500">
                  Sipariş ayarları merkezi olarak veritabanında saklanır
                  ve yönetici yetkisiyle güncellenir.
                </p>
              </section>
            </aside>
          </div>

          {/* FOOTER */}
          <footer className="mt-8 flex flex-col justify-between gap-2 px-1 text-xs text-gray-400 sm:flex-row">
            <p>© 2026 ShopSphere Yönetim Paneli</p>
            <p>Sipariş Yapılandırması</p>
          </footer>
        </form>
      </div>

      <style jsx>{`
        .order-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          background: #ffffff;
          padding: 12px 14px;
          color: #252525;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .order-input:focus {
          border-color: #d99a36;
          box-shadow: 0 0 0 3px rgba(217, 154, 54, 0.1);
        }

        .order-input:disabled {
          cursor: not-allowed;
          background: #f3f4f6;
        }
      `}</style>
    </main>
  );
}
