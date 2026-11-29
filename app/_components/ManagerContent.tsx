"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, Order } from "@/app/_lib/supabase";

const BROWN = {
  bg:       "#8B2500",   // rust orange dark
  bgDeep:   "#2D1A0A",   // very dark base
  bgMid:    "#A63200",   // rust orange mid
  border:   "#C4511A",   // burnt orange border
  accent:   "#D4601A",   // bright rust accent
  beige:    "#F5E6CC",   // warm beige
  beigeAlt: "#EDD5A8",   // slightly darker beige
  text:     "#E8C4A0",   // light beige text
  muted:    "#B87040",   // warm tan muted
};

const MANAGER_PASSWORD = "KOKOCAFE1202";

export default function ManagerContent() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("pending");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchOrders();

    // Real-time subscription
    const channel = supabase
      .channel("orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [authed, fetchOrders]);

  const markDone = async (id: string) => {
    await supabase.from("orders").update({ status: "done" }).eq("id", id);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "done" } : o));
  };

  const deleteOrder = async (id: string) => {
    await supabase.from("orders").delete().eq("id", id);
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  const login = () => {
    if (pw === MANAGER_PASSWORD) { setAuthed(true); setPwError(false); }
    else { setPwError(true); }
  };

  const filtered = orders.filter(o => filter === "all" ? true : o.status === filter);
  const pendingCount = orders.filter(o => o.status === "pending").length;

  // ── LOGIN SCREEN ──
  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4"
            style={{ background: `linear-gradient(170deg, ${BROWN.bgDeep}, ${BROWN.bg}, ${BROWN.bgDeep})` }}>
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">☕</div>
            <h1 className="text-3xl font-black" style={{ color: BROWN.beige }}>Koko Manager</h1>
            <p className="text-sm mt-1" style={{ color: BROWN.muted }}>Enter your password to continue</p>
          </div>
          <div className="rounded-2xl p-6" style={{ background: BROWN.bgMid, border: `1px solid ${BROWN.border}` }}>
            <input
              type="password"
              value={pw}
              onChange={e => { setPw(e.target.value); setPwError(false); }}
              onKeyDown={e => e.key === "Enter" && login()}
              placeholder="Manager password"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none mb-3"
              style={{ background: BROWN.bgDeep, border: `1px solid ${pwError ? "#ef4444" : BROWN.border}`, color: BROWN.beige }}
            />
            {pwError && <p className="text-red-400 text-xs mb-3">Incorrect password</p>}
            <button onClick={login}
              className="w-full py-3 rounded-xl font-black text-sm"
              style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>
              Login
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ── DASHBOARD ──
  return (
    <main className="min-h-screen" style={{ background: `linear-gradient(170deg, ${BROWN.bgDeep}, ${BROWN.bg}, ${BROWN.bgDeep})` }}>
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 py-4"
              style={{ background: `${BROWN.bgDeep}F5`, backdropFilter: "blur(20px)", borderBottom: `1px solid ${BROWN.border}` }}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black" style={{ color: BROWN.beige }}>☕ Koko Manager</h1>
            <p className="text-xs" style={{ color: BROWN.muted }}>
              {pendingCount > 0 ? `${pendingCount} pending order${pendingCount > 1 ? "s" : ""}` : "No pending orders"}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchOrders}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: BROWN.bgMid, color: BROWN.beige, border: `1px solid ${BROWN.border}` }}>
              🔄 Refresh
            </button>
            <button onClick={() => setAuthed(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: BROWN.bgMid, color: BROWN.muted, border: `1px solid ${BROWN.border}` }}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(["pending", "all", "done"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-full text-xs font-bold capitalize transition-all"
              style={filter === f
                ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }
                : { background: BROWN.bgMid, color: BROWN.muted, border: `1px solid ${BROWN.border}` }}>
              {f === "pending" ? `🟡 Pending${pendingCount > 0 ? ` (${pendingCount})` : ""}` : f === "done" ? "✅ Done" : "📋 All"}
            </button>
          ))}
        </div>

        {loading && <p className="text-center py-8" style={{ color: BROWN.muted }}>Loading orders...</p>}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">{filter === "pending" ? "🎉" : "📭"}</div>
            <p className="font-semibold" style={{ color: BROWN.beige }}>
              {filter === "pending" ? "No pending orders!" : "No orders yet"}
            </p>
          </div>
        )}

        {/* Order cards */}
        <div className="space-y-4">
          {filtered.map(order => (
            <div key={order.id} className="rounded-2xl overflow-hidden"
                 style={{ background: BROWN.bgMid, border: `1px solid ${order.status === "pending" ? "#D4A96A" : BROWN.border}`, boxShadow: order.status === "pending" ? "0 0 16px rgba(212,169,106,0.2)" : "none" }}>
              {/* Order header */}
              <div className="flex items-center justify-between px-4 py-3"
                   style={{ background: order.status === "pending" ? `${BROWN.bgDeep}` : BROWN.bg, borderBottom: `1px solid ${BROWN.border}50` }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg"
                       style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>
                    {order.table_number}
                  </div>
                  <div>
                    <p className="font-black text-sm" style={{ color: BROWN.beige }}>Table {order.table_number}</p>
                    <p className="text-xs" style={{ color: BROWN.muted }}>
                      {new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      {" · "}
                      {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${order.status === "pending" ? "bg-yellow-500/20 text-yellow-300" : "bg-green-500/20 text-green-300"}`}>
                  {order.status === "pending" ? "🟡 Pending" : "✅ Done"}
                </span>
              </div>

              {/* Items */}
              <div className="px-4 py-3 space-y-1.5">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                            style={{ background: BROWN.bgDeep, color: BROWN.beige }}>{item.quantity}×</span>
                      <span className="text-sm font-medium" style={{ color: BROWN.text }}>{item.name}</span>
                    </div>
                    <span className="text-sm font-bold" style={{ color: BROWN.beige }}>
                      {item.price ? `₹${item.price * item.quantity}` : "—"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Note */}
              {order.note && (
                <div className="mx-4 mb-3 px-3 py-2 rounded-lg text-xs" style={{ background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }}>
                  📝 {order.note}
                </div>
              )}

              {/* Total + Actions */}
              <div className="flex items-center justify-between px-4 pb-4">
                <div>
                  <span className="text-xs" style={{ color: BROWN.muted }}>Total </span>
                  <span className="font-black" style={{ color: BROWN.beige }}>
                    ₹{order.items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0)}
                  </span>
                </div>
                <div className="flex gap-2">
                  {order.status === "pending" && (
                    <button onClick={() => markDone(order.id)}
                      className="px-4 py-2 rounded-xl text-xs font-black"
                      style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>
                      ✅ Mark Done
                    </button>
                  )}
                  <button onClick={() => deleteOrder(order.id)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold"
                    style={{ background: "#7f1d1d40", color: "#fca5a5", border: "1px solid #7f1d1d" }}>
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
