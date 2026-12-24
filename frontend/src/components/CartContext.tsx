
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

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
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "shopsphere-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Sayfa açıldığında sepeti localStorage üzerinden yükle
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);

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
        }
      }
    } catch (error) {
      console.error("Sepet yüklenirken hata oluştu:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sepet değiştiğinde localStorage içine kaydet
  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Sepet kaydedilirken hata oluştu:", error);
    }
  }, [cart, isLoaded]);

  // Ürün ekleme veya aynı varyantın adedini artırma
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

  // Ürün adedini güncelleme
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

  // Ürünü sepetten kaldırma
  function removeFromCart(productId: number, option: string) {
    setCart((currentCart) =>
      currentCart.filter(
        (item) => !(item.productId === productId && item.option === option)
      )
    );
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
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
