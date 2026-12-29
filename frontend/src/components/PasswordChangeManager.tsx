"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  placeholder: string;
  autoComplete: string;
};

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  autoComplete,
}: PasswordFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#252525]">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3.5 pr-16 text-sm text-[#252525] outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-500 transition hover:text-amber-700"
        >
          {visible ? "Gizle" : "Göster"}
        </button>
      </div>
    </div>
  );
}

export default function PasswordChangeManager() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");

    if (newPassword.length < 8) {
      setMessageType("error");
      setMessage("Yeni şifreniz en az 8 karakter olmalıdır.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessageType("error");
      setMessage("Yeni şifreler birbiriyle eşleşmiyor.");
      return;
    }

    if (currentPassword === newPassword) {
      setMessageType("error");
      setMessage("Yeni şifreniz mevcut şifrenizden farklı olmalıdır.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await fetch(`${API_BASE_URL}/auth/password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Şifre değiştirilemedi.");
      }

      setMessageType("success");
      setMessage(data.message || "Şifreniz başarıyla değiştirildi.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Bir hata oluştu. Lütfen tekrar deneyin."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Güvenlik Bilgilendirmesi */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-xl text-amber-700">
            ◇
          </div>

          <div>
            <h3 className="font-semibold text-[#252525]">
              Hesap Güvenliğiniz
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Hesabınızı korumak için güçlü ve başka platformlarda
              kullanmadığınız bir şifre belirlemenizi öneriyoruz.
            </p>
          </div>
        </div>
      </div>

      {/* Şifre Değiştirme Formu */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7">
          <h3 className="text-xl font-semibold text-[#252525]">
            Şifrenizi Değiştirin
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Devam etmek için mevcut şifrenizi doğrulamanız gerekiyor.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <PasswordField
            label="Mevcut Şifre"
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggle={() => setShowCurrent(!showCurrent)}
            placeholder="Mevcut şifrenizi girin"
            autoComplete="current-password"
          />

          <div className="border-t border-gray-100 pt-5">
            <PasswordField
              label="Yeni Şifre"
              value={newPassword}
              onChange={setNewPassword}
              visible={showNew}
              onToggle={() => setShowNew(!showNew)}
              placeholder="En az 8 karakter"
              autoComplete="new-password"
            />
          </div>

          <PasswordField
            label="Yeni Şifre Tekrar"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggle={() => setShowConfirm(!showConfirm)}
            placeholder="Yeni şifrenizi tekrar girin"
            autoComplete="new-password"
          />

          {/* Şifre Bilgisi */}
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs leading-5 text-gray-500">
              Güvenliğiniz için yeni şifreniz en az 8 karakter olmalıdır.
              Şifrenizi başka kişilerle paylaşmayın.
            </p>
          </div>

          {/* Sonuç Mesajı */}
          {message && (
            <div
              className={`rounded-xl px-4 py-3 text-sm ${
                messageType === "success"
                  ? "border border-green-100 bg-green-50 text-green-700"
                  : "border border-red-100 bg-red-50 text-red-700"
              }`}
              role="status"
            >
              {message}
            </div>
          )}

          {/* Kaydet Butonu */}
          <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-400">
              Şifreniz güvenli şekilde güncellenir.
            </p>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full bg-[#252525] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Güncelleniyor..." : "Şifremi Güncelle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}