
"use client";

import { useCart } from "@/components/CartContext";

export default function CartCount() {
  const { cart } = useCart();

  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <span className="ml-2 inline-flex min-w-6 h-6 items-center justify-center rounded-full bg-amber-600 px-1.5 text-xs font-semibold text-white">
      {totalQuantity}
    </span>
  );
}
