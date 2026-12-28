
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export type CartItem = {
  productId: number;
  option: string;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (productId: number, option?: string) => void;
  updateQuantity: (
    productId: number,
    option: string,
    quantity: number
  ) => void;
  removeFromCart: (productId: number, option: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

function getCartStorageKey(userId: number | null) {
  return userId !== null
    ? `shopsphere-cart-user-${userId}`
    : "shopsphere-cart-guest";
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();

  const storageKey = getCartStorageKey(user?.id ?? null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  // Kullanıcı değiştiğinde onun kendi sepetini yükle
  useEffect(() => {
    if (authLoading) {
      return;
    }

    setLoadedKey(null);

    try {
      const savedCart = localStorage.getItem(storageKey);

      if (savedCart) {
        const parsedCart: unknown = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const validCart = parsedCart.filter(
            (item): item is CartItem =>
              typeof item === "object" &&
              item !== null &&
              typeof item.productId === "number" &&
              typeof item.option === "string" &&
              typeof item.quantity === "number" &&
              item.quantity >= 1
          );

          setCart(validCart);
        } else {
          setCart([]);
        }
      } else {
        setCart([]);
      }
    } catch (error) {
      console.error("Sepet yüklenirken hata oluştu:", error);
      setCart([]);
    }

    setLoadedKey(storageKey);
  }, [storageKey, authLoading]);

  // Sepeti yalnızca ilgili kullanıcının anahtarına kaydet
  useEffect(() => {
    if (authLoading || loadedKey !== storageKey) {
      return;
    }

    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch (error) {
      console.error("Sepet kaydedilirken hata oluştu:", error);
    }
  }, [cart, storageKey, loadedKey, authLoading]);

  function addToCart(productId: number, option = "Standart") {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.productId === productId && item.option === option
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item.productId === productId && item.option === option
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentCart,
        {
          productId,
          option,
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(
    productId: number,
    option: string,
    quantity: number
  ) {
    if (quantity < 1) {
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.productId === productId && item.option === option
          ? { ...item, quantity }
          : item
      )
    );
  }

  function removeFromCart(productId: number, option: string) {
    setCart((currentCart) =>
      currentCart.filter(
        (item) => !(item.productId === productId && item.option === option)
      )
    );
  }

  function clearCart() {
    setCart([]);
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart, CartProvider içinde kullanılmalıdır.");
  }

  return context;
}
