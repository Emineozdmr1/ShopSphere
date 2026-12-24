
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import AddressManager from "@/components/AddressManager";
import PersonalInfoManager from "@/components/PersonalInfoManager";
import SizePreferenceManager from "@/components/SizePreferenceManager";
import PasswordChangeManager from "@/components/PasswordChangeManager";

const menuItems = [
  { id: "overview", label: "Genel Bakış", icon: "⌂" },
  { id: "personal", label: "Kişisel Bilgiler", icon: "♙" },
  { id: "addresses", label: "Adreslerim", icon: "⌖" },
  { id: "sizes", label: "Beden Bilgilerim", icon: "♧" },
  { id: "security", label: "Şifre ve Güvenlik", icon: "◇" },
  { id: "orders", label: "Siparişlerim", icon: "▤" },
  { id: "favorites", label: "Favorilerim", icon: "♡" },
  { id: "preferences", label: "İletişim Tercihleri", icon: "☷" },
];

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <p className="text-sm text-gray-500">
          Hesabınız yükleniyor...
        </p>
      </main>
    );
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const activeItem = menuItems.find(
    (item) => item.id === activeSection
  );

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-10 text-[#252525] sm:px-6 lg:py-14">
      <div className="mx-auto max-w-7xl">

        {/* Sayfa Başlığı */}
        <div className="mb-9">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-amber-600"
          >
            <span>←</span>
            Alışverişe Dön
          </Link>

          <h1 className="text-3xl font-semibold tracking-tight">
            Hesabım
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Hesap bilgilerinizi ve alışveriş tercihlerinizi yönetin.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[270px_1fr]">

          {/* Sol Menü */}
          <aside className="h-fit overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

            {/* Kullanıcı Bilgileri */}
            <div className="border-b border-gray-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#252525] text-lg font-semibold text-white">
                  {initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {user.name}
                  </p>

                  <p className="mt-1 truncate text-xs text-gray-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                ShopSphere Üyeliği
              </div>
            </div>

            {/* Menü */}
            <nav className="space-y-1 p-3">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                    activeSection === item.id
                      ? "bg-[#252525] font-medium text-white"
                      : "text-gray-600 hover:bg-amber-50 hover:text-amber-700"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>

                  {item.label}
                </button>
              ))}
            </nav>

            {/* Mağazaya Dön */}
            <div className="border-t border-gray-100 p-4">
              <Link
                href="/"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-[#252525]"
              >
                <span>←</span>
                Mağazaya Dön
              </Link>
            </div>
          </aside>

          {/* Sağ İçerik */}
          <section className="min-w-0">

            {/* Bölüm Başlığı */}
            <div className="mb-6">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-amber-600">
                Hesap Yönetimi
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                {activeItem?.label}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                ShopSphere hesabınızı kolayca yönetin.
              </p>
            </div>

            {/* GENEL BAKIŞ */}
            {activeSection === "overview" && (
              <div className="space-y-6">

                {/* Karşılama Alanı */}
                <div className="rounded-3xl bg-[#252525] p-8 text-white sm:p-10">
                  <p className="text-sm text-gray-300">
                    ShopSphere hesabınıza hoş geldiniz
                  </p>

                  <h3 className="mt-3 text-3xl font-semibold">
                    Merhaba, {user.name.split(" ")[0]}!
                  </h3>

                  <p className="mt-4 max-w-lg text-sm leading-6 text-gray-300">
                    Kişisel bilgilerinizi güncelleyebilir, adreslerinizi
                    yönetebilir ve alışveriş tercihlerinizi düzenleyebilirsiniz.
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveSection("personal")}
                    className="mt-7 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#252525] transition hover:bg-amber-500 hover:text-white"
                  >
                    Profilimi Düzenle
                  </button>
                </div>

                {/* Yönetim Kartları */}
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      id: "personal",
                      title: "Kişisel Bilgiler",
                      description:
                        "Adınızı, e-posta ve iletişim bilgilerinizi yönetin.",
                      icon: "♙",
                    },
                    {
                      id: "addresses",
                      title: "Adreslerim",
                      description:
                        "Teslimat adreslerinizi ekleyin ve düzenleyin.",
                      icon: "⌖",
                    },
                    {
                      id: "sizes",
                      title: "Beden Bilgilerim",
                      description:
                        "Giyim ve ayakkabı beden tercihlerinizi kaydedin.",
                      icon: "♧",
                    },
                    {
                      id: "security",
                      title: "Şifre ve Güvenlik",
                      description:
                        "Hesap güvenliğinizi ve şifrenizi yönetin.",
                      icon: "◇",
                    },
                    {
                      id: "orders",
                      title: "Siparişlerim",
                      description:
                        "Siparişlerinizi ve teslimat durumlarını takip edin.",
                      icon: "▤",
                    },
                    {
                      id: "favorites",
                      title: "Favorilerim",
                      description:
                        "Beğendiğiniz ürünleri favorilerinizde saklayın.",
                      icon: "♡",
                    },
                    {
                      id: "preferences",
                      title: "İletişim Tercihleri",
                      description:
                        "ShopSphere bilgilendirme tercihlerinizi yönetin.",
                      icon: "☷",
                    },
                  ].map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setActiveSection(card.id)}
                      className="rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-700">
                        {card.icon}
                      </div>

                      <h3 className="mt-5 font-semibold">
                        {card.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {card.description}
                      </p>

                      <span className="mt-5 inline-block text-sm font-medium text-amber-700">
                        Yönet →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* KİŞİSEL BİLGİLER */}
            {activeSection === "personal" && (
              <PersonalInfoManager />
            )}

            {/* ADRESLERİM */}
            {activeSection === "addresses" && (
              <AddressManager />
            )}

            {/* BEDEN BİLGİLERİ */}
           {activeSection === "sizes" && (
  <SizePreferenceManager />
)}

            {/* ŞİFRE VE GÜVENLİK */}
            {activeSection === "security" && <PasswordChangeManager />}

            {/* SİPARİŞLERİM */}
            {activeSection === "orders" && (
              <SectionPlaceholder
                title="Siparişlerim"
                description="Sipariş geçmişinizi, sipariş detaylarınızı ve teslimat durumlarınızı burada görüntüleyebileceksiniz."
                icon="▤"
              />
            )}

            {/* FAVORİLERİM */}
            {activeSection === "favorites" && (
              <SectionPlaceholder
                title="Favorilerim"
                description="Beğendiğiniz ürünleri favorilerinize ekleyip buradan görüntüleyebileceğiniz alanı geliştireceğiz."
                icon="♡"
              />
            )}

            {/* İLETİŞİM TERCİHLERİ */}
            {activeSection === "preferences" && (
              <SectionPlaceholder
                title="İletişim Tercihleri"
                description="E-posta ve kampanya bilgilendirmeleri için iletişim tercihlerinizi belirleyebileceğiniz alanı ekleyeceğiz."
                icon="☷"
              />
            )}

          </section>
        </div>
      </div>
    </main>
  );
}

/* Henüz API bağlantısı yapılmayan bölümlerin ortak görünümü */
function SectionPlaceholder({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm sm:p-10">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl text-amber-700">
        {icon}
      </div>

      <h3 className="mt-5 text-xl font-semibold">
        {title}
      </h3>

      <p className="mt-3 max-w-lg text-sm leading-6 text-gray-500">
        {description}
      </p>

      <div className="mt-6 rounded-xl bg-gray-50 p-4">
        <p className="text-sm font-medium text-[#252525]">
          Bu bölüm ShopSphere geliştirme sürecinde.
        </p>
        <p className="mt-1 text-xs leading-5 text-gray-500">
          Form ve veritabanı bağlantısını sonraki geliştirme adımında tamamlayacağız.
        </p>
      </div>

      <Link
        href="/"
        className="mt-7 inline-flex rounded-full border border-gray-200 px-5 py-2.5 text-sm font-medium transition hover:border-amber-500 hover:text-amber-700"
      >
        ← Mağazaya Dön
      </Link>
    </div>
  );
}
