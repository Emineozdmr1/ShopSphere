
"use client";

import { useEffect, useState } from "react";

type Address = {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string | null;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
};

type AddressForm = {
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string;
  addressLine: string;
  postalCode: string;
  isDefault: boolean;
};

const initialForm: AddressForm = {
  label: "Ev",
  recipientName: "",
  phone: "",
  city: "",
  district: "",
  neighborhood: "",
  addressLine: "",
  postalCode: "",
  isDefault: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#252525] outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

export default function AddressManager() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<AddressForm>(initialForm);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [settingDefaultId, setSettingDefaultId] = useState<number | null>(
    null
  );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAddresses() {
    try {
      const response = await fetch("http://localhost:4000/api/addresses", {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Adresler yüklenemedi.");
      }

      setAddresses(data.addresses);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Adresler yüklenirken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" && e.target instanceof HTMLInputElement
          ? e.target.checked
          : value,
    }));
  }

  function startEditing(address: Address) {
    setForm({
      label: address.label,
      recipientName: address.recipientName,
      phone: address.phone,
      city: address.city,
      district: address.district,
      neighborhood: address.neighborhood || "",
      addressLine: address.addressLine,
      postalCode: address.postalCode || "",
      isDefault: address.isDefault,
    });

    setEditingId(address.id);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:4000/api/addresses/${editingId}`
          : "http://localhost:4000/api/addresses",
        {
          method: isEditing ? "PATCH" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Adres kaydedilemedi.");
      }

      resetForm();
      setMessage(
        isEditing
          ? "Adres bilgileriniz başarıyla güncellendi."
          : "Yeni adresiniz başarıyla eklendi."
      );

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Adres kaydedilemedi."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (deleteId === null) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:4000/api/addresses/${deleteId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Adres silinemedi.");
      }

      setDeleteId(null);
      setMessage("Adresiniz başarıyla silindi.");

      if (editingId === deleteId) {
        resetForm();
      }

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Adres silinemedi."
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleSetDefault(address: Address) {
    setSettingDefaultId(address.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:4000/api/addresses/${address.id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            label: address.label,
            recipientName: address.recipientName,
            phone: address.phone,
            city: address.city,
            district: address.district,
            neighborhood: address.neighborhood || "",
            addressLine: address.addressLine,
            postalCode: address.postalCode || "",
            isDefault: true,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Varsayılan adres değiştirilemedi.");
      }

      setMessage("Varsayılan teslimat adresiniz güncellendi.");
      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Varsayılan adres değiştirilemedi."
      );
    } finally {
      setSettingDefaultId(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        <p className="mt-4 text-sm text-gray-500">
          Adresleriniz yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Başlık */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#252525]">
            Teslimat Adreslerim
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Alışverişlerinizde kullanacağınız adresleri buradan yönetebilirsiniz.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setForm(initialForm);
              setEditingId(null);
              setShowForm(true);
            }
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#252525] px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
        >
          <span className="text-lg">{showForm ? "×" : "+"}</span>
          {showForm ? "Formu Kapat" : "Yeni Adres Ekle"}
        </button>
      </div>

      {/* Bildirimler */}
      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
            ✓
          </span>
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
            !
          </span>
          {error}
        </div>
      )}

      {/* Adres Formu */}
      {showForm && (
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-medium uppercase tracking-widest text-amber-600">
              Adres Yönetimi
            </p>

            <h3 className="mt-2 text-xl font-semibold text-[#252525]">
              {editingId !== null ? "Adresi Düzenle" : "Yeni Adres"}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Lütfen teslimat bilgilerinizin doğru olduğundan emin olun.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Adres Etiketi *
                </label>
                <input
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  placeholder="Ev, İş..."
                  required
                  maxLength={50}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Alıcı Adı Soyadı *
                </label>
                <input
                  name="recipientName"
                  value={form.recipientName}
                  onChange={handleChange}
                  placeholder="Ad Soyad"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Telefon *
                </label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="05XX XXX XX XX"
                  required
                  maxLength={20}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  İl *
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="İl"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  İlçe *
                </label>
                <input
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="İlçe"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Mahalle
                </label>
                <input
                  name="neighborhood"
                  value={form.neighborhood}
                  onChange={handleChange}
                  placeholder="Mahalle"
                  maxLength={150}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Açık Adres *
                </label>
                <textarea
                  name="addressLine"
                  value={form.addressLine}
                  onChange={handleChange}
                  placeholder="Cadde, sokak, bina numarası, daire..."
                  required
                  maxLength={500}
                  rows={4}
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Posta Kodu
                </label>
                <input
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="Posta kodu"
                  maxLength={20}
                  className={inputClass}
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-amber-50 p-4 text-sm text-[#252525]">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
                className="h-4 w-4 accent-amber-600"
              />
              <span>
                <span className="block font-medium">
                  Varsayılan teslimat adresim olsun
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Bu adresi alışverişlerimde öncelikli kullan.
                </span>
              </span>
            </label>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Kaydediliyor..."
                  : editingId !== null
                    ? "Değişiklikleri Kaydet"
                    : "Adresi Kaydet"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Vazgeç
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kayıtlı Adresler */}
      {addresses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-3xl text-amber-700">
            ⌖
          </div>

          <h3 className="mt-5 font-semibold text-[#252525]">
            Henüz kayıtlı adresiniz yok
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Teslimat işlemlerinizi kolaylaştırmak için ilk adresinizi ekleyebilirsiniz.
          </p>

          {!showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-6 rounded-xl bg-[#252525] px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
            >
              İlk Adresimi Ekle
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={`rounded-3xl border bg-white p-6 shadow-sm transition hover:shadow-md ${
                address.isDefault
                  ? "border-amber-300 ring-1 ring-amber-100"
                  : "border-gray-100"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-700">
                    ⌖
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#252525]">
                      {address.label}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Teslimat adresi
                    </p>
                  </div>
                </div>

                {address.isDefault && (
                  <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                    Varsayılan
                  </span>
                )}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-5">
                <p className="font-medium text-[#252525]">
                  {address.recipientName}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {address.phone}
                </p>

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  {address.neighborhood && `${address.neighborhood}, `}
                  {address.addressLine}
                  <br />
                  {address.district} / {address.city}
                  {address.postalCode && ` • ${address.postalCode}`}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => startEditing(address)}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-medium text-gray-700 transition hover:border-amber-400 hover:text-amber-700"
                >
                  ✎ Düzenle
                </button>

                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(address)}
                    disabled={settingDefaultId !== null}
                    className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                  >
                    {settingDefaultId === address.id
                      ? "Güncelleniyor..."
                      : "Varsayılan Yap"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDeleteId(address.id)}
                  className="rounded-lg border border-red-100 px-4 py-2.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
                >
                  Sil
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Özel Silme Modalı */}
      {deleteId !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-sm"
          onClick={() => !deleting && setDeleteId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-address-title"
            className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-500">
              !
            </div>

            <h3
              id="delete-address-title"
              className="mt-5 text-center text-xl font-semibold text-[#252525]"
            >
              Adresi silmek istiyor musunuz?
            </h3>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500">
              Bu adres kayıtlı adreslerinizden kaldırılacak. Bu işlem geri alınamaz.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteId(null)}
                className="flex-1 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Vazgeç
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {deleting ? "Siliniyor..." : "Evet, Adresi Sil"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
