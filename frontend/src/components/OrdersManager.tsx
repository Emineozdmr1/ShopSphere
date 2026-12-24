
"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  id: number;
  productTitle: string;
  productSlug: string;
  selectedOption: string | null;
  unitPrice: number | string;
  quantity: number;
  lineTotal: number | string;
};

type Order = {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number | string;
  shippingCost: number | string;
  total: number | string;
  recipientName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string | null;
  addressLine: string;
  postalCode: string | null;
  createdAt: string;
  items: OrderItem[];
};

const statusLabels: Record<string, string> = {
  PENDING: "Beklemede",
  PROCESSING: "Hazırlanıyor",
  SHIPPED: "Kargoya Verildi",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

function formatPrice(price: number | string) {
  return Number(price).toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY",
  });
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch("http://localhost:4000/api/orders", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Siparişleriniz yüklenirken bir hata oluştu."
          );
        }

        setOrders(data.orders ?? data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Siparişleriniz yüklenemedi."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-amber-600" />
        <p className="mt-4 text-sm text-gray-500">
          Siparişleriniz yükleniyor...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-600">
          !
        </div>

        <h3 className="mt-5 text-xl font-semibold">
          Siparişler yüklenemedi
        </h3>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-3xl text-amber-700">
          ▤
        </div>

        <h3 className="mt-5 text-xl font-semibold">
          Henüz siparişiniz bulunmuyor
        </h3>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
          ShopSphere mağazamızdaki ürünleri keşfedebilir ve ilk siparişinizi
          oluşturabilirsiniz.
        </p>

        <a
          href="/"
          className="mt-7 inline-flex rounded-full bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
        >
          Alışverişe Başla
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => {
        const statusLabel =
          statusLabels[order.status] ?? order.status;

        const statusStyle =
          statusStyles[order.status] ?? "bg-gray-100 text-gray-600";

        return (
          <article
            key={order.id}
            className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm"
          >
            {/* Sipariş Başlığı */}
            <div className="border-b border-gray-100 p-6 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    Sipariş Numarası
                  </p>

                  <h3 className="mt-2 text-lg font-semibold">
                    {order.orderNumber}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-4 py-2 text-xs font-medium ${statusStyle}`}
                >
                  {statusLabel}
                </span>
              </div>
            </div>

            {/* Sipariş Ürünleri */}
            <div className="space-y-4 p-6 sm:p-7">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl bg-[#faf9f6] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-[#252525]">
                      {item.productTitle}
                    </p>

                    {item.selectedOption && (
                      <p className="mt-1 text-xs text-gray-500">
                        Seçenek: {item.selectedOption}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-gray-500">
                      Adet: {item.quantity}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-sm text-gray-500">
                      Birim fiyat: {formatPrice(item.unitPrice)}
                    </p>

                    <p className="mt-1 font-semibold">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Teslimat Bilgileri */}
            <div className="border-t border-gray-100 px-6 py-5 sm:px-7">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Teslimat Bilgileri
              </p>

              <p className="mt-3 text-sm font-medium">
                {order.recipientName}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {order.phone}
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {[
                  order.neighborhood,
                  order.addressLine,
                  order.district,
                  order.city,
                  order.postalCode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>

            {/* Sipariş Toplamı */}
            <div className="border-t border-gray-100 bg-[#faf9f6] p-6 sm:p-7">
              <div className="ml-auto max-w-xs space-y-3">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Ürün Toplamı</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Kargo</span>
                  <span>{formatPrice(order.shippingCost)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3">
                  <span className="font-semibold">Genel Toplam</span>
                  <span className="text-lg font-semibold">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
