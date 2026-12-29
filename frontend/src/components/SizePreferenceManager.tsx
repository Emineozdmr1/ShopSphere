
"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type SizePreference = {
  topSize: string;
  bottomSize: string;
  shoeSize: string;
};

const initialValues: SizePreference = {
  topSize: "",
  bottomSize: "",
  shoeSize: "",
};

export default function SizePreferenceManager() {
  const [sizes, setSizes] = useState<SizePreference>(initialValues);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadSizes() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/auth/sizes`,
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Beden bilgileri yüklenemedi.");
        }

        const data = await response.json();

        setSizes({
          topSize: data.sizes?.topSize ?? "",
          bottomSize: data.sizes?.bottomSize ?? "",
          shoeSize:
            data.sizes?.shoeSize !== null &&
            data.sizes?.shoeSize !== undefined
              ? String(data.sizes.shoeSize)
              : "",
        });
      } catch {
        setError(true);
        setMessage("Beden bilgileriniz yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    }

    loadSizes();
  }, []);

  function handleChange(
    field: keyof SizePreference,
    value: string
  ) {
    setSizes((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/sizes`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            topSize: sizes.topSize || null,
            bottomSize: sizes.bottomSize || null,
            shoeSize: sizes.shoeSize
              ? Number(sizes.shoeSize)
              : null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Beden bilgileriniz kaydedilemedi."
        );
      }

      setMessage("Beden bilgileriniz başarıyla kaydedildi.");
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error
          ? err.message
          : "Bir hata oluştu."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <p className="text-sm text-gray-500">
          Beden bilgileriniz yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
      <div className="mb-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl text-amber-700">
          ♧
        </div>

        <h3 className="mt-5 text-xl font-semibold">
          Beden Bilgilerim
        </h3>

        <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
          Beden tercihlerinizi kaydederek alışverişlerinizde
          daha hızlı seçim yapabilirsiniz.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="topSize"
            className="mb-2 block text-sm font-medium"
          >
            Üst Giyim Bedeni
          </label>

          <select
            id="topSize"
            value={sizes.topSize}
            onChange={(event) =>
              handleChange("topSize", event.target.value)
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500"
          >
            <option value="">Beden seçiniz</option>
            <option value="XS">XS</option>
            <option value="S">S</option>
            <option value="M">M</option>
            <option value="L">L</option>
            <option value="XL">XL</option>
            <option value="XXL">XXL</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="bottomSize"
            className="mb-2 block text-sm font-medium"
          >
            Alt Giyim Bedeni
          </label>

          <select
            id="bottomSize"
            value={sizes.bottomSize}
            onChange={(event) =>
              handleChange("bottomSize", event.target.value)
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500"
          >
            <option value="">Beden seçiniz</option>
            <option value="XS">XS</option>
            <option value="S">S</option>
            <option value="M">M</option>
            <option value="L">L</option>
            <option value="XL">XL</option>
            <option value="XXL">XXL</option>
            <option value="36">36</option>
            <option value="38">38</option>
            <option value="40">40</option>
            <option value="42">42</option>
            <option value="44">44</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="shoeSize"
            className="mb-2 block text-sm font-medium"
          >
            Ayakkabı Numarası
          </label>

          <select
            id="shoeSize"
            value={sizes.shoeSize}
            onChange={(event) =>
              handleChange("shoeSize", event.target.value)
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500"
          >
            <option value="">Numara seçiniz</option>

            {Array.from({ length: 16 }, (_, index) => index + 35).map(
              (size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              )
            )}
          </select>
        </div>

        {message && (
          <div
            className={`rounded-xl px-4 py-3 text-sm ${
              error
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-gray-400">
            Beden bilgilerinizi istediğiniz zaman güncelleyebilirsiniz.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#252525] px-7 py-3 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Kaydediliyor..." : "Bilgilerimi Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
}
