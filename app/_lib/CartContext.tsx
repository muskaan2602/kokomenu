"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { OrderItem } from "./supabase";

interface CartContextType {
  items: OrderItem[];
  note: string;
  setNote: (n: string) => void;
  addItem: (item: Omit<OrderItem, "quantity">) => void;
  removeItem: (name: string) => void;
  updateQty: (name: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [note, setNote] = useState("");

  const addItem = (item: Omit<OrderItem, "quantity">) => {
    setItems(prev => {
      const existing = prev.find(i => i.name === item.name);
      if (existing) {
        return prev.map(i => i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (name: string) => {
    setItems(prev => prev.filter(i => i.name !== name));
  };

  const updateQty = (name: string, qty: number) => {
    if (qty <= 0) return removeItem(name);
    setItems(prev => prev.map(i => i.name === name ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => { setItems([]); setNote(""); };

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, note, setNote, addItem, removeItem, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
