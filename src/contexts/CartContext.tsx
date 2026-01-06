import { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  variations?: Record<string, string>;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (id: string, variations?: Record<string, string>) => void;
  updateQuantity: (id: string, quantity: number, variations?: Record<string, string>) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const getItemKey = (id: string, variations?: Record<string, string>) => {
    return variations ? `${id}-${JSON.stringify(variations)}` : id;
  };

  const addItem = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setItems((current) => {
      const key = getItemKey(item.id, item.variations);
      const existingIndex = current.findIndex(
        (i) => getItemKey(i.id, i.variations) === key
      );

      if (existingIndex > -1) {
        const updated = [...current];
        updated[existingIndex].quantity += item.quantity || 1;
        return updated;
      }

      return [...current, { ...item, quantity: item.quantity || 1 }];
    });
  };

  const removeItem = (id: string, variations?: Record<string, string>) => {
    setItems((current) =>
      current.filter((item) => getItemKey(item.id, item.variations) !== getItemKey(id, variations))
    );
  };

  const updateQuantity = (id: string, quantity: number, variations?: Record<string, string>) => {
    if (quantity <= 0) {
      removeItem(id, variations);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        getItemKey(item.id, item.variations) === getItemKey(id, variations)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, total, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}