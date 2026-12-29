
"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type StoreSettings = {
  storeName: string;
  storeDescription: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  shippingCost: number | string;
  freeShippingEnabled: boolean;
  freeShippingThreshold: number | string;
  logoUrl: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  carrierName: string | null;
  trackingUrlTemplate: string | null;
  estimatedDeliveryMinDays: number;
  estimatedDeliveryMaxDays: number;
};

const API_URL = API_BASE_URL;

const initialSettings: StoreSettings = {
  storeName: "ShopSphere",
  storeDescription: "",
  contactEmail: "",
  contactPhone: "",
  shippingCost: 0,
  freeShippingEnabled: false,
  freeShippingThreshold: 0,
  logoUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  tiktokUrl: "",
  carrierName: "",
  trackingUrlTemplate: "",
  estimatedDeliveryMinDays: 2,
  estimatedDeliveryMaxDays: 5,
};

export default function AdminSettingsPage() {
  const [settings, setSettings] =
    useState<StoreSettings>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/settings`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Mağaza ayarları alınamadı."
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

  const updateField = <K extends keyof StoreSettings>(
    field: K,
    value: StoreSettings[K]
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

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/settings`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...settings,
            shippingCost: Number(settings.shippingCost),
            freeShippingThreshold: Number(
              settings.freeShippingThreshold
            ),
            estimatedDeliveryMinDays: Number(
              settings.estimatedDeliveryMinDays
            ),
            estimatedDeliveryMaxDays: Number(
              settings.estimatedDeliveryMaxDays
            ),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Ayarlar kaydedilemedi."
        );
      }

      setSettings({
        ...initialSettings,
        ...result.settings,
      });

      setSuccess("Mağaza ayarlarınız başarıyla kaydedildi.");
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
            Mağaza ayarları yükleniyor...
          </p>
        </div>
      </main>
    );
  }

  if (error && !settings.storeName) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-4xl">⚠️</div>
          <h2 className="mb-2 text-xl font-semibold">
            Ayarlar yüklenemedi
          </h2>
          <p className="mb-6 text-sm text-gray-500">
            {error}
          </p>
          <button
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
              Mağaza Ayarları
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Mağazanızın genel bilgilerini, iletişim ve kargo
              koşullarını yönetin.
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
            {/* MAIN SETTINGS */}
            <div className="space-y-6 xl:col-span-2">
              {/* STORE INFORMATION */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                    ◈
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      Mağaza Bilgileri
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                      Mağazanızın kimliğini ve iletişim bilgilerini
                      düzenleyin.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <FormField
                    label="Mağaza adı"
                    description="Mağazanızın görünen adı."
                  >
                    <input
                      type="text"
                      maxLength={100}
                      required
                      value={settings.storeName}
                      onChange={(event) =>
                        updateField("storeName", event.target.value)
                      }
                      placeholder="ShopSphere"
                      className="settings-input"
                    />
                  </FormField>

                  <FormField
                    label="Mağaza açıklaması"
                    description="Mağazanızı kısaca tanıtan bir açıklama."
                  >
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={settings.storeDescription ?? ""}
                      onChange={(event) =>
                        updateField("storeDescription", event.target.value)
                      }
                      placeholder="Mağazamız hakkında kısa bir açıklama..."
                      className="settings-input resize-none"
                    />
                    <p className="mt-1 text-right text-xs text-gray-400">
                      {(settings.storeDescription ?? "").length}/1000
                    </p>
                  </FormField>

                  <FormField
                    label="Mağaza logo URL"
                    description="Mağazanızın logosunun görsel bağlantısını girin."
                  >
                    <input
                      type="url"
                      value={settings.logoUrl ?? ""}
                      onChange={(event) =>
                        updateField("logoUrl", event.target.value)
                      }
                      placeholder="https://example.com/logo.png"
                      className="settings-input"
                    />
                  </FormField>

                  {settings.logoUrl && (
                    <div className="rounded-xl border border-gray-100 bg-[#faf9f6] p-4">
                      <p className="mb-3 text-xs font-semibold text-gray-500">
                        Logo önizlemesi
                      </p>
                      <img
                        src={settings.logoUrl}
                        alt="Mağaza logosu önizlemesi"
                        className="max-h-24 max-w-full object-contain"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}
                </div>
              </section>

              {/* CONTACT INFORMATION */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                    ✉
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      İletişim Bilgileri
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                      Müşterilerinizin mağazanızla iletişim kurmasını
                      sağlayın.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <FormField label="İletişim e-posta adresi">
                    <input
                      type="email"
                      value={settings.contactEmail ?? ""}
                      onChange={(event) =>
                        updateField("contactEmail", event.target.value)
                      }
                      placeholder="iletisim@shopsphere.com"
                      className="settings-input"
                    />
                  </FormField>

                  <FormField label="Telefon numarası">
                    <input
                      type="tel"
                      value={settings.contactPhone ?? ""}
                      onChange={(event) =>
                        updateField("contactPhone", event.target.value)
                      }
                      placeholder="05XX XXX XX XX"
                      className="settings-input"
                    />
                  </FormField>
                </div>
              </section>

              {/* SOCIAL MEDIA */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-xl text-pink-600">
                    ◎
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      Sosyal Medya Hesapları
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                      Mağazanızın sosyal medya bağlantılarını ekleyin.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <FormField label="Instagram">
                    <input
                      type="url"
                      value={settings.instagramUrl ?? ""}
                      onChange={(event) =>
                        updateField("instagramUrl", event.target.value)
                      }
                      placeholder="https://www.instagram.com/..."
                      className="settings-input"
                    />
                  </FormField>

                  <FormField label="Facebook">
                    <input
                      type="url"
                      value={settings.facebookUrl ?? ""}
                      onChange={(event) =>
                        updateField("facebookUrl", event.target.value)
                      }
                      placeholder="https://www.facebook.com/..."
                      className="settings-input"
                    />
                  </FormField>

                  <FormField label="TikTok">
                    <input
                      type="url"
                      value={settings.tiktokUrl ?? ""}
                      onChange={(event) =>
                        updateField("tiktokUrl", event.target.value)
                      }
                      placeholder="https://www.tiktok.com/@..."
                      className="settings-input"
                    />
                  </FormField>
                </div>
              </section>

              {/* SHIPPING SETTINGS */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="mb-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-xl text-purple-600">
                    ♧
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      Kargo ve Teslimat Ayarları
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                      Kargo ücretlerini, taşıyıcıyı ve tahmini teslimat
                      sürelerini belirleyin.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <FormField
                    label="Standart kargo ücreti"
                    description="Ücretsiz kargo koşulunu sağlamayan siparişlere uygulanır."
                  >
                    <MoneyInput
                      value={settings.shippingCost}
                      onChange={(value) =>
                        updateField("shippingCost", value)
                      }
                    />
                  </FormField>

                  <div className="rounded-xl border border-gray-100 bg-[#faf9f6] p-4 md:p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-semibold">
                          Ücretsiz kargo
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          Belirlediğiniz sepet tutarına ulaşan siparişlerde
                          kargo ücretsiz olsun.
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.freeShippingEnabled}
                        onClick={() =>
                          updateField(
                            "freeShippingEnabled",
                            !settings.freeShippingEnabled
                          )
                        }
                        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                          settings.freeShippingEnabled
                            ? "bg-emerald-500"
                            : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                            settings.freeShippingEnabled
                              ? "left-6"
                              : "left-1"
                          }`}
                        />
                      </button>
                    </div>

                    {settings.freeShippingEnabled && (
                      <div className="mt-5 border-t border-gray-200 pt-5">
                        <FormField
                          label="Ücretsiz kargo alt limiti"
                          description="Sepet ara toplamı bu tutara ulaştığında kargo ücreti alınmaz."
                        >
                          <MoneyInput
                            value={settings.freeShippingThreshold}
                            onChange={(value) =>
                              updateField("freeShippingThreshold", value)
                            }
                          />
                        </FormField>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h3 className="mb-5 text-sm font-bold">
                      Kargo Firması ve Takip
                    </h3>

                    <div className="space-y-5">
                      <FormField
                        label="Kargo firması"
                        description="Siparişlerin gönderileceği kargo firmasının adı."
                      >
                        <input
                          type="text"
                          maxLength={100}
                          value={settings.carrierName ?? ""}
                          onChange={(event) =>
                            updateField("carrierName", event.target.value)
                          }
                          placeholder="Örn. Yurtiçi Kargo"
                          className="settings-input"
                        />
                      </FormField>

                      <FormField
                        label="Kargo takip URL şablonu"
                        description="Takip numarasının ekleneceği bölüme {trackingNumber} yazın."
                      >
                        <input
                          type="url"
                          value={settings.trackingUrlTemplate ?? ""}
                          onChange={(event) =>
                            updateField(
                              "trackingUrlTemplate",
                              event.target.value
                            )
                          }
                          placeholder="https://kargo.com/takip/{trackingNumber}"
                          className="settings-input"
                        />
                      </FormField>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h3 className="mb-2 text-sm font-bold">
                      Tahmini Teslimat Süresi
                    </h3>
                    <p className="mb-5 text-xs leading-5 text-gray-400">
                      Müşterilerinize gösterilecek tahmini teslimat aralığını
                      belirleyin.
                    </p>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <FormField label="Minimum teslimat (gün)">
                        <input
                          type="number"
                          min={1}
                          max={90}
                          step={1}
                          required
                          value={settings.estimatedDeliveryMinDays}
                          onChange={(event) =>
                            updateField(
                              "estimatedDeliveryMinDays",
                              Number(event.target.value)
                            )
                          }
                          className="settings-input"
                        />
                      </FormField>

                      <FormField label="Maksimum teslimat (gün)">
                        <input
                          type="number"
                          min={1}
                          max={90}
                          step={1}
                          required
                          value={settings.estimatedDeliveryMaxDays}
                          onChange={(event) =>
                            updateField(
                              "estimatedDeliveryMaxDays",
                              Number(event.target.value)
                            )
                          }
                          className="settings-input"
                        />
                      </FormField>
                    </div>

                    {settings.estimatedDeliveryMinDays >
                      settings.estimatedDeliveryMaxDays && (
                      <p className="mt-3 text-xs font-medium text-rose-600">
                        Minimum teslimat süresi maksimum süreden büyük
                        olamaz.
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4">
                    <p className="text-xs leading-6 text-amber-800">
                      <strong>Bilgilendirme:</strong> Bu ayarlar yeni
                      oluşturulacak siparişler için kullanılacaktır.
                      Daha önce verilmiş siparişlerin kayıtlı kargo
                      ücretleri değişmez.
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
                  Yaptığınız değişiklikleri kaydederek mağaza
                  ayarlarınızı güncelleyin.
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

              {/* SHIPPING PREVIEW */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                    ♧
                  </div>
                  <div>
                    <h2 className="text-sm font-bold">
                      Kargo Özeti
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Güncel kargo koşullarınız
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <SummaryRow
                    label="Standart kargo"
                    value={formatCurrency(settings.shippingCost)}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500">
                      Ücretsiz kargo
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        settings.freeShippingEnabled
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {settings.freeShippingEnabled ? "Aktif" : "Kapalı"}
                    </span>
                  </div>

                  {settings.freeShippingEnabled && (
                    <SummaryRow
                      label="Alt limit"
                      value={formatCurrency(
                        settings.freeShippingThreshold
                      )}
                    />
                  )}

                  <div className="border-t border-gray-100 pt-4">
                    <SummaryRow
                      label="Kargo firması"
                      value={settings.carrierName || "Belirtilmedi"}
                    />

                    <div className="mt-4">
                      <SummaryRow
                        label="Tahmini teslimat"
                        value={`${settings.estimatedDeliveryMinDays}-${settings.estimatedDeliveryMaxDays} gün`}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-[#faf9f6] p-4">
                  <p className="text-xs leading-5 text-gray-500">
                    {settings.freeShippingEnabled
                      ? `${formatCurrency(
                          settings.freeShippingThreshold
                        )} ve üzerindeki sepetlerde kargo ücretsiz uygulanır.`
                      : "Şu anda ücretsiz kargo uygulaması etkin değil."}
                  </p>
                </div>
              </section>

              {/* STORE STATUS */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    ✓
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">
                      Mağaza Bilgileri
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Yönetim paneli ayarları
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-5 text-gray-500">
                  Mağaza ve kargo bilgileriniz merkezi olarak
                  veritabanında saklanır.
                </p>
              </section>
            </aside>
          </div>

          {/* FOOTER */}
          <footer className="mt-8 flex flex-col justify-between gap-2 px-1 text-xs text-gray-400 sm:flex-row">
            <p>© 2026 ShopSphere Yönetim Paneli</p>
            <p>Mağaza Yapılandırması</p>
          </footer>
        </form>
      </div>

      <style jsx>{`
        .settings-input {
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

        .settings-input::placeholder {
          color: #b0b0b0;
        }

        .settings-input:focus {
          border-color: #d99a36;
          box-shadow: 0 0 0 3px rgba(217, 154, 54, 0.1);
        }
      `}</style>
    </main>
  );
}

function FormField({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#252525]">
        {label}
      </label>
      {children}
      {description && (
        <p className="mt-2 text-xs leading-5 text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

function MoneyInput({
  value,
  onChange,
}: {
  value: number | string;
  onChange: (value: number | string) => void;
}) {
  return (
    <div className="relative">
      <input
        type="number"
        min="0"
        step="0.01"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="0.00"
        className="settings-input pr-12"
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
        ₺
      </span>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-gray-500">{label}</span>
      <strong className="text-right text-sm">{value}</strong>
    </div>
  );
}

function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}
