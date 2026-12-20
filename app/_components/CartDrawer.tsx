"use client";

import { useState } from "react";
import { useCart } from "@/app/_lib/CartContext";
import { supabase } from "@/app/_lib/supabase";

const BROWN = {
  bg:       '#F5E6CC',   // main beige background
  bgDeep:   '#EDD5A8',   // slightly deeper beige
  bgMid:    '#F0DDB8',   // mid beige
  border:   '#C4511A',   // rust orange border
  accent:   '#B84000',   // deep rust accent
  beige:    '#8B2500',   // main text — dark rust
  beigeAlt: '#A63200',   // slightly lighter rust
  text:     '#5C1A00',   // body text — dark brown-rust
  muted:    '#C4511A',   // muted text — burnt orange
};

interface CartDrawerProps {
  tableNumber: number | null;
  isValidTable: boolean;
  isTakeaway?: boolean;
  orderNum?: string | null;
  customerName?: string;
  customerPhone?: string;
}

export default function CartDrawer({ tableNumber, isValidTable, isTakeaway, orderNum, customerName, customerPhone }: CartDrawerProps) {
  const { items, note, setNote, removeItem, updateQty, clearCart, totalItems, totalPrice } = useCart();
  const [open, setOpen] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);

  const placeOrder = async () => {
    if (!isValidTable || items.length === 0) return;
    setPlacing(true);
    
    // Debug: check env vars are loaded
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      alert("Supabase not configured. Please add environment variables to Vercel.");
      setPlacing(false);
      return;
    }

    const { error } = await supabase.from("orders").insert({
      table_number: isTakeaway ? 0 : tableNumber,
      items,
      note: isTakeaway ? `TAKEAWAY ${orderNum ?? ""} ${note || ""}`.trim() : (note || null),
      status: "pending",
      customer_name: customerName || null,
      customer_phone: customerPhone || null,
    });
    setPlacing(false);
    if (!error) {
      setSuccess(true);
      clearCart();
      setTimeout(() => { setSuccess(false); setOpen(false); }, 3000);
    } else {
      console.error("Order error:", error);
      alert(`Order failed: ${error.message || "Please check your connection and try again."}`);
    }
  };

  return (
    <>
      {/* ── FLOATING CART BUTTON — always visible ── */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-full transition-all active:scale-95"
        style={{
          background: totalItems > 0
            ? `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`
            : BROWN.bgMid,
          boxShadow: totalItems > 0
            ? `0 4px 24px rgba(212,169,106,0.5)`
            : `0 4px 16px rgba(0,0,0,0.4)`,
          border: totalItems > 0 ? "none" : `1px solid ${BROWN.border}`,
        }}
      >
        <span className="text-lg">🛒</span>
        <span className="font-black text-sm" style={{ color: totalItems > 0 ? BROWN.bgDeep : BROWN.beige }}>
          {totalItems > 0 ? `${totalItems} item${totalItems > 1 ? "s" : ""} · ₹${totalPrice}` : "Cart"}
        </span>
      </button>

      {/* ── DRAWER ── */}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />

          {/* Sheet */}
          <div className="relative z-10 max-w-xl w-full mx-auto rounded-t-3xl overflow-hidden"
               style={{ background: '#F5E6CC', border: `1px solid ${BROWN.border}`, maxHeight: "85vh" }}>

            {/* Handle bar */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full" style={{ background: BROWN.border }} />
            </div>

            <div className="overflow-y-auto px-4 pb-6" style={{ maxHeight: "calc(85vh - 50px)" }}>

              {/* Header */}
              <div className="flex items-center justify-between py-3 mb-4">
                <h2 className="text-xl font-black" style={{ color: BROWN.beige }}>Your Order</h2>
                <button onClick={() => setOpen(false)} className="text-2xl" style={{ color: BROWN.muted }}>✕</button>
              </div>

              {/* Success state */}
              {success && (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4">✅</div>
                  <h3 className="text-xl font-black mb-2" style={{ color: BROWN.beige }}>Order Placed!</h3>
                  <p className="text-sm" style={{ color: BROWN.text }}>
                    {isTakeaway ? "Your takeaway order has been placed!" : `We'll bring it to Table ${tableNumber} shortly.`}
                  </p>
                </div>
              )}

              {/* Empty state */}
              {!success && items.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-4xl mb-3">🛒</div>
                  <p className="font-semibold" style={{ color: BROWN.beige }}>Your cart is empty</p>
                  <p className="text-xs mt-1" style={{ color: BROWN.muted }}>Tap + on any item to add it</p>
                </div>
              )}

              {/* Cart items */}
              {!success && items.length > 0 && (
                <>
                  {/* Items list */}
                  <div className="space-y-3 mb-4">
                    {items.map(item => (
                      <div key={item.name} className="flex items-center gap-3 p-3 rounded-xl"
                           style={{ background: '#F5E6CC', border: `1px solid ${BROWN.border}50` }}>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate" style={{ color: BROWN.beige }}>{item.name}</p>
                          <p className="text-xs" style={{ color: BROWN.muted }}>
                            {item.price ? `₹${item.price} each` : "Price on request"}
                          </p>
                        </div>
                        {/* Qty controls */}
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.name, item.quantity - 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center font-black text-sm"
                            style={{ background: `#EDD5A8`, color: BROWN.beige }}>−</button>
                          <span className="font-black text-sm w-5 text-center" style={{ color: BROWN.beige }}>{item.quantity}</span>
                          <button onClick={() => updateQty(item.name, item.quantity + 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center font-black text-sm"
                            style={{ background: `#EDD5A8`, color: BROWN.beige }}>+</button>
                        </div>
                        {/* Line price */}
                        <div className="text-right w-14 shrink-0">
                          <p className="font-black text-sm" style={{ color: BROWN.beige }}>
                            {item.price ? `₹${item.price * item.quantity}` : "—"}
                          </p>
                        </div>
                        {/* Remove */}
                        <button onClick={() => removeItem(item.name)} style={{ color: BROWN.muted }} className="text-sm pl-1">✕</button>
                      </div>
                    ))}
                  </div>

                  {/* Special instructions */}
                  <div className="mb-4">
                    <label className="text-xs font-semibold tracking-wide uppercase mb-1.5 block" style={{ color: BROWN.muted }}>
                      Special Instructions (optional)
                    </label>
                    <textarea
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      placeholder="e.g. less sugar, extra hot, no onions..."
                      rows={2}
                      className="w-full rounded-xl px-3 py-2 text-sm resize-none outline-none"
                      style={{ background: '#F5E6CC', border: `1px solid ${BROWN.border}`, color: BROWN.beige }}
                    />
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between py-3 mb-4"
                       style={{ borderTop: `1px solid ${BROWN.border}`, borderBottom: `1px solid ${BROWN.border}` }}>
                    <span className="font-semibold" style={{ color: BROWN.text }}>Total</span>
                    <div className="inline-block">
                      <span className="text-2xl font-black" style={{ color: BROWN.beige }}>₹{totalPrice}</span>
                      <div className="h-[2px] rounded-full mt-0.5"
                           style={{ background: `linear-gradient(to right, ${BROWN.beige}, transparent)` }} />
                    </div>
                  </div>

                  {/* No table warning */}
                  {!isValidTable && (
                    <p className="text-xs text-center text-red-400 mb-3">
                      Please scan your table&apos;s QR code to place an order.
                    </p>
                  )}

                  {/* Place Order */}
                  <button
                    onClick={placeOrder}
                    disabled={placing || !isValidTable}
                    className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95 disabled:opacity-50"
                    style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}
                  >
                    {placing ? "Placing Order..." : `Place Order · ₹${totalPrice}`}
                  </button>
                </>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
}
