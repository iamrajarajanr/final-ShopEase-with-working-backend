// src/context/ShopContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { initialProducts, Product } from "@/data/initialProducts";

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  shippingAddress?: string;
  createdAt?: string;
}

interface User {
  name: string;
  email: string;
  token?: string;
}

interface ShopContextValue {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  user: User | null;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  placeOrder: (shippingAddress?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setProducts: (p: Product[]) => void;
  reloadProducts: () => Promise<void>; // NEW
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
};

type ShopProviderProps = { children: ReactNode };

export const ShopProvider: React.FC<ShopProviderProps> = ({ children }) => {
  /**
   * PRODUCTS: DB is the source of truth now.
   * Start with [] and fill from /api/products.
   */
  const [products, setProducts] = useState<Product[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("shopease_cart");
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("shopease_orders");
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("shopease_user");
    return saved ? JSON.parse(saved) : null;
  });

  // IMPORTANT: we no longer store products in localStorage.
  // Clear any old saved products once so they don't confuse you.
  useEffect(() => {
    localStorage.removeItem("shopease_products");
  }, []);

  // Sync cart, orders, user to localStorage
  useEffect(() => {
    localStorage.setItem("shopease_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("shopease_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("shopease_user", JSON.stringify(user));
  }, [user]);

  // Reusable: load products from backend (MongoDB)
  const reloadProducts = async () => {
    try {
      const res = await fetch(`${API}/api/products`);
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data); // this list includes new products from admin
        return;
      }
      // If backend returns something unexpected, fallback
      setProducts(initialProducts);
    } catch (err) {
      console.warn(
        "Could not fetch products from API, falling back to initialProducts:",
        err
      );
      setProducts(initialProducts);
    }
  };

  // Fetch products from backend on mount
  useEffect(() => {
    reloadProducts();
  }, []);

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const found = prevCart.find((p) => p.id === product.id);
      if (found) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: string, qty: number) => {
    setCart((prev) =>
      prev.map((it) =>
        it.id === productId ? { ...it, quantity: qty } : it
      )
    );
  };

  const clearCart = () => setCart([]);

  // Login: calls backend /api/auth/login and stores token + user
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Login failed");
      }
      const data = await res.json();
      // data should include { id, name, email, token }
      const u: User = { name: data.name, email: data.email, token: data.token };
      setUser(u);
      localStorage.setItem("shopease_user", JSON.stringify(u));
    } catch (err) {
      console.error("Login error:", err);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("shopease_user");
  };

  // Place order: POST to backend
  const placeOrder = async (shippingAddress?: string) => {
    if (cart.length === 0) throw new Error("Cart empty");
    const orderItems = cart.map((c) => ({
      id: c.id,
      name: c.name,
      quantity: c.quantity,
      price: c.price,
    }));
    const total = cart.reduce((s, c) => s + c.price * c.quantity, 0);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user?.token) headers["Authorization"] = `Bearer ${user.token}`;

      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          orderItems,
          total,
          shippingAddress,
          user: user ? { email: user.email, name: user.name } : undefined,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Could not place order");
      }

      const created = await res.json();
      // normalize created order to our Order type
      const newOrder: Order = {
        id: created._id || created.id || String(Date.now()),
        items: orderItems.map((it) => ({
          id: it.id,
          name: it.name,
          description: "",
          price: it.price,
          image: "",
          category: "",
          rating: 0,
          stock: 0,
          quantity: it.quantity,
        })),
        total,
        shippingAddress,
        createdAt: created.createdAt || new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      return;
    } catch (err) {
      console.error("Place order failed:", err);
      throw err;
    }
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        cart,
        orders,
        user,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        placeOrder,
        login,
        logout,
        setProducts,
        reloadProducts, // can be used manually if needed
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};
