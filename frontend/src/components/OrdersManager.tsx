
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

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
  status: OrderStatus;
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
  canCancel: boolean;
  preparationTimeDays?: number;
  items: OrderItem[];
};

type FilterStatus = "ALL" | OrderStatus;

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Beklemede",
  PROCESSING: "Hazırlanıyor",
  SHIPPED: "Kargoya verildi",
  DELIVERED: "Teslim edildi",
  CANCELLED: "İptal edildi",
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 border-amber-100",
  PROCESSING: "bg-blue-50 text-blue-800 border-blue-100",
  SHIPPED: "bg-violet-50 text-violet-800 border-violet-100",
  DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-100",
  CANCELLED: "bg-red-50 text-red-700 border-red-100",
};

const filters: { value: FilterStatus; label: string }[] = [
  { value: "ALL", label: "Tüm siparişler" },
  { value: "PENDING", label: "Beklemede" },
  { value: "PROCESSING", label: "Hazırlanıyor" },
  { value: "SHIPPED", label: "Kargoda" },
  { value: "DELIVERED", label: "Teslim edildi" },
  { value: "CANCELLED", label: "İptal edildi" },
];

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
  const [success, setSuccess] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("ALL");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/orders`, {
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
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    if (activeFilter === "ALL") return orders;

    return orders.filter((order) => order.status === activeFilter);
  }, [orders, activeFilter]);

  const activeCount = orders.filter((order) =>
    ["PENDING", "PROCESSING", "SHIPPED"].includes(order.status)
  ).length;

  const totalSpent = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.total), 0);

  async function cancelOrder(order: Order) {
    if (cancellingId !== null) return;

    try {
      setCancellingId(order.id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/orders/${order.id}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Sipariş iptal edilemedi.");
      }

      setOrderToCancel(null);

      setSuccess(
        `${order.orderNumber} numaralı siparişiniz başarıyla iptal edildi.`
      );

      await fetchOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Sipariş iptal edilirken bir hata oluştu."
      );
    } finally {
      setCancellingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-gray-200 border-t-amber-600" />
        <p className="mt-5 text-sm text-gray-500">
          Siparişleriniz özenle yükleniyor...
        </p>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-600">
          !
        </div>
        <h3 className="mt-5 text-xl font-semibold">
          Siparişler yüklenemedi
        </h3>
        <p className="mt-3 text-sm leading-6 text-gray-500">{error}</p>
        <button
          type="button"
          onClick={fetchOrders}
          className="mt-6 rounded-full bg-[#252525] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-700"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* ÜST BİLGİ */}
      <div className="relative overflow-hidden rounded-3xl bg-[#252525] p-7 text-white shadow-sm sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-amber-600/20 blur-3xl" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
            SHOPSPHERE · HESABIM
          </p>

          <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Siparişlerim
              </h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-white/60">
                Sipariş geçmişinizi görüntüleyin, teslimat süreçlerinizi takip
                edin ve alışverişlerinizi kolayca yönetin.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:border-amber-400 hover:bg-amber-600"
            >
              <span>↻</span>
              Yenile
            </button>
          </div>
        </div>
      </div>

      {/* BİLDİRİMLER */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-semibold">!</span>
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
          <span className="font-semibold">✓</span>
          <p>{success}</p>
        </div>
      )}

      {/* İSTATİSTİKLER */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Toplam sipariş"
          value={orders.length.toLocaleString("tr-TR")}
          icon="▤"
          description="Tüm alışverişleriniz"
        />
        <StatCard
          label="Devam eden"
          value={activeCount.toLocaleString("tr-TR")}
          icon="◷"
          description="İşlemdeki siparişler"
        />
        <StatCard
          label="Toplam alışveriş"
          value={formatPrice(totalSpent)}
          icon="₺"
          description="İptal edilmeyen siparişler"
        />
      </div>

      {/* FİLTRELER */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold">Sipariş geçmişi</h3>
            <p className="mt-1 text-xs text-gray-400">
              {filteredOrders.length} sipariş listeleniyor
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  activeFilter === filter.value
                    ? "bg-[#252525] text-white"
                    : "border border-gray-100 bg-[#faf9f6] text-gray-500 hover:border-amber-200 hover:text-amber-700"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SİPARİŞ LİSTESİ */}
      {orders.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-3xl text-amber-700">
            ▤
          </div>
          <h3 className="mt-6 text-xl font-semibold">
            Henüz siparişiniz bulunmuyor
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
            ShopSphere koleksiyonlarını keşfederek ilk siparişinizi
            oluşturabilirsiniz.
          </p>
          <a
            href="/"
            className="mt-7 inline-flex rounded-full bg-[#252525] px-7 py-3 text-sm font-medium text-white transition hover:bg-amber-700"
          >
            Alışverişe başla ↗
          </a>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
          <p className="font-medium">Bu kategoride sipariş bulunmuyor.</p>
          <button
            type="button"
            onClick={() => setActiveFilter("ALL")}
            className="mt-4 text-sm font-medium text-amber-700 hover:underline"
          >
            Tüm siparişleri görüntüle
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* SİPARİŞ BAŞLIĞI */}
              <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:px-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                    Sipariş numarası
                  </p>
                  <h4 className="mt-2 font-semibold tracking-wide">
                    {order.orderNumber}
                  </h4>
                  <p className="mt-2 text-xs text-gray-400">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full border px-4 py-2 text-xs font-semibold ${statusStyles[order.status]}`}
                >
                  {statusLabels[order.status]}
                </span>
              </div>

              {/* ÜRÜNLER */}
              <div className="space-y-4 p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Sipariş içeriği
                  </p>
                  <span className="text-xs text-gray-400">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    adet ürün
                  </span>
                </div>

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-[#faf9f6] p-4 sm:flex-row sm:items-center"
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
                      <p className="mt-2 text-xs text-gray-400">
                        {item.quantity} adet × {formatPrice(item.unitPrice)}
                      </p>
                    </div>

                    <p className="font-semibold">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              {/* TESLİMAT */}
              <div className="grid gap-5 border-t border-gray-100 px-6 py-6 sm:grid-cols-2 sm:px-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    <span className="mr-2">⌖</span> Teslimat adresi
                  </p>
                  <p className="mt-3 text-sm font-medium">
                    {order.recipientName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{order.phone}</p>
                  <p className="mt-2 text-xs leading-6 text-gray-500">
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

                <div className="rounded-2xl bg-[#faf9f6] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Ödeme özeti
                  </p>
                  <div className="mt-4 space-y-3">
                    <PriceRow label="Ürün toplamı" value={order.subtotal} />
                    <PriceRow label="Kargo ücreti" value={order.shippingCost} />
                    <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                      <span className="text-sm font-semibold">
                        Genel toplam
                      </span>
                      <span className="text-lg font-bold text-[#252525]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AKSİYON ALANI */}
              <div className="flex flex-col justify-between gap-4 border-t border-gray-100 bg-[#faf9f6] px-6 py-5 sm:flex-row sm:items-center sm:px-7">
                <div>
                  {order.canCancel ? (
                    <>
                      <p className="text-sm font-medium text-[#252525]">
                        Siparişiniz henüz hazırlanmadı.
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        İptal süresi içinde siparişinizi iptal edebilirsiniz.
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-gray-500">
                      {order.status === "CANCELLED"
                        ? "Bu sipariş iptal edilmiştir."
                        : order.status === "PENDING"
                          ? "Bu sipariş için iptal süresi sona ermiştir."
                          : "Bu sipariş artık iptal edilemez."}
                    </p>
                  )}
                </div>

                {order.canCancel && (
                  <button
                    type="button"
                    disabled={cancellingId !== null}
                    onClick={() => setOrderToCancel(order)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-medium text-red-600 transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Siparişi İptal Et <span>↗</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSelectedOrder(
                      selectedOrder?.id === order.id ? null : order
                    )
                  }
                  className="text-sm font-medium text-gray-600 transition hover:text-amber-700"
                >
                  {selectedOrder?.id === order.id
                    ? "Detayları gizle ↑"
                    : "Sipariş detayları ↓"}
                </button>
              </div>

              {selectedOrder?.id === order.id && (
                <div className="border-t border-gray-100 bg-white px-6 py-5 sm:px-7">
                  <p className="text-xs leading-6 text-gray-500">
                    Sipariş numarası: {order.orderNumber}
                    <br />
                    Sipariş tarihi: {formatDate(order.createdAt)}
                    {typeof order.preparationTimeDays === "number" && (
                      <>
                        <br />
                        Hazırlık süresi: {order.preparationTimeDays} gün
                      </>
                    )}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <p className="pb-2 text-center text-xs text-gray-400">
        ShopSphere · Güvenli ve keyifli alışveriş deneyimi.
      </p>

      {/* PREMIUM SİPARİŞ İPTAL MODALI */}
      {orderToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/60 px-4 py-6 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              cancellingId === null
            ) {
              setOrderToCancel(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            aria-describedby="cancel-modal-description"
            className="w-full max-w-md overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl"
          >
            <div className="p-7 sm:p-8">
              <div className="flex items-start justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl font-semibold text-red-600">
                  !
                </div>

                <button
                  type="button"
                  disabled={cancellingId !== null}
                  onClick={() => setOrderToCancel(null)}
                  aria-label="Pencereyi kapat"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ×
                </button>
              </div>

              <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-500">
                SİPARİŞ İPTALİ
              </p>

              <h3
                id="cancel-modal-title"
                className="mt-2 text-xl font-semibold tracking-tight text-[#252525]"
              >
                Siparişinizi iptal etmek istiyor musunuz?
              </h3>

              <p
                id="cancel-modal-description"
                className="mt-3 text-sm leading-7 text-gray-500"
              >
                <span className="font-semibold text-[#252525]">
                  {orderToCancel.orderNumber}
                </span>{" "}
                numaralı siparişiniz iptal edilecektir. Bu işlem sonrasında
                ürün stokları güncellenecektir.
              </p>

              <div className="mt-5 rounded-2xl bg-[#faf9f6] p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Sipariş tutarı</span>
                  <span className="font-semibold text-[#252525]">
                    {formatPrice(orderToCancel.total)}
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={cancellingId !== null}
                  onClick={() => setOrderToCancel(null)}
                  className="flex-1 rounded-full border border-gray-200 bg-white px-5 py-3.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Vazgeç
                </button>

                <button
                  type="button"
                  disabled={cancellingId !== null}
                  onClick={() => cancelOrder(orderToCancel)}
                  className="flex-1 rounded-full bg-red-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cancellingId === orderToCancel.id ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      İptal ediliyor...
                    </span>
                  ) : (
                    "Evet, Siparişi İptal Et"
                  )}
                </button>
              </div>
            </div>

            <div className="h-1 bg-gradient-to-r from-red-200 via-red-500 to-red-200" />
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  description,
}: {
  label: string;
  value: string;
  icon: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-700">
          {icon}
        </div>
      </div>
      <p className="mt-5 break-words text-2xl font-bold tracking-tight text-[#252525]">
        {value}
      </p>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function PriceRow({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-[#252525]">
        {formatPrice(value)}
      </span>
    </div>
  );
}
