
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  hotelId: string;
  hotelName: string;
  destinationSlug: string;
  pricePerNight: number;
  image: string;
  rooms: number;
  checkInDate: string;
  checkOutDate: string;
  addedAt: string;
}

interface CartContextType {
  items: CartItem[];
  cartCount: number;
  totalRooms: number;
  isLoaded: boolean;
  addToCart: (item: CartItem) => void;
  removeFromCart: (hotelId: string) => void;
  updateRooms: (hotelId: string, rooms: number) => void;
  updateHotelDates: (
    hotelId: string,
    checkIn: string,
    checkOut: string
  ) => void;
  clearCart: () => void;
  isInCart: (hotelId: string) => boolean;
}

interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      role: "traveller" | "agent";
    };
  };
}

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const CART_STORAGE_PREFIX = "grandway-cart-";

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Verify the current login without using usePathname.
  const checkAuthentication = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      const result: AuthResponse = await response.json();

      if (response.ok && result.success && result.data?.user?.id) {
        setUserId(result.data.user.id);
      } else {
        setUserId(null);
        setItems([]);
      }
    } catch {
      setUserId(null);
      setItems([]);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  // Check authentication on mount and periodically.
  useEffect(() => {
    void checkAuthentication();

    const intervalId = window.setInterval(() => {
      void checkAuthentication();
    }, 5000);

    const handleFocus = () => {
      void checkAuthentication();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkAuthentication();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [checkAuthentication]);

  // Load the cart belonging to the logged-in user.
  useEffect(() => {
    if (!authChecked) return;

    if (!userId) {
      setItems([]);
      setIsLoaded(true);
      return;
    }

    setIsLoaded(false);

    const storageKey = `${CART_STORAGE_PREFIX}${userId}`;

    try {
      const storedCart = localStorage.getItem(storageKey);

      if (!storedCart) {
        setItems([]);
      } else {
        const parsed: unknown = JSON.parse(storedCart);

        if (!Array.isArray(parsed)) {
          setItems([]);
        } else {
          const validItems: CartItem[] = parsed
            .filter(
              (item): item is Partial<CartItem> =>
                typeof item === "object" &&
                item !== null &&
                typeof item.hotelId === "string"
            )
            .map((item) => ({
              hotelId: item.hotelId ?? "",
              hotelName: item.hotelName ?? "",
              destinationSlug: item.destinationSlug ?? "",
              pricePerNight:
                typeof item.pricePerNight === "number"
                  ? item.pricePerNight
                  : 0,
              image: item.image ?? "",
              rooms:
                typeof item.rooms === "number" &&
                Number.isInteger(item.rooms) &&
                item.rooms >= 1 &&
                item.rooms <= 10
                  ? item.rooms
                  : 1,
              checkInDate: item.checkInDate ?? "",
              checkOutDate: item.checkOutDate ?? "",
              addedAt: item.addedAt ?? new Date().toISOString(),
            }));

          setItems(validItems);
        }
      }
    } catch {
      localStorage.removeItem(storageKey);
      setItems([]);
    } finally {
      setIsLoaded(true);
    }
  }, [authChecked, userId]);

  // Save only the current user's cart.
  useEffect(() => {
    if (!authChecked || !isLoaded || !userId) return;

    const storageKey = `${CART_STORAGE_PREFIX}${userId}`;

    localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, userId, authChecked, isLoaded]);

  const addToCart = useCallback(
    (item: CartItem) => {
      if (!userId || !isLoaded) return;

      setItems((currentItems) => {
        if (
          currentItems.some(
            (existing) => existing.hotelId === item.hotelId
          )
        ) {
          return currentItems;
        }

        return [
          ...currentItems,
          {
            ...item,
            rooms: 1,
            checkInDate: "",
            checkOutDate: "",
          },
        ];
      });
    },
    [userId, isLoaded]
  );

  const removeFromCart = useCallback((hotelId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.hotelId !== hotelId)
    );
  }, []);

  const updateRooms = useCallback(
    (hotelId: string, rooms: number) => {
      const safeRooms = Math.min(10, Math.max(1, rooms));

      setItems((currentItems) =>
        currentItems.map((item) =>
          item.hotelId === hotelId
            ? { ...item, rooms: safeRooms }
            : item
        )
      );
    },
    []
  );

  const updateHotelDates = useCallback(
    (hotelId: string, checkIn: string, checkOut: string) => {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.hotelId === hotelId
            ? {
                ...item,
                checkInDate: checkIn,
                checkOutDate: checkOut,
              }
            : item
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (hotelId: string) =>
      items.some((item) => item.hotelId === hotelId),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      cartCount: items.length,
      totalRooms: items.reduce(
        (total, item) => total + item.rooms,
        0
      ),
      isLoaded: authChecked && isLoaded,
      addToCart,
      removeFromCart,
      updateRooms,
      updateHotelDates,
      clearCart,
      isInCart,
    }),
    [
      items,
      authChecked,
      isLoaded,
      addToCart,
      removeFromCart,
      updateRooms,
      updateHotelDates,
      clearCart,
      isInCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider."
    );
  }

  return context;
}
