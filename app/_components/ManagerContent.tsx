"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, Order } from "@/app/_lib/supabase";

const C = {
  bg:      "#F5E6CC",
  bgDeep:  "#EDD5A8",
  bgCard:  "#FFF8F0",
  rust:    "#8B2500",
  rustMid: "#A63200",
  orange:  "#C4511A",
  text:    "#5C1A00",
  muted:   "#C4511A",
  border:  "#C4511A",
};

const MANAGER_PASSWORD = "KOKOCAFE1202";

export default function ManagerContent() {
  const [authed, setAuthed]       = useState(false);
  const [pw, setPw]               = useState("");
  const [pwError, setPwError]     = useState(false);
  const [orders, setOrders]       = useState<Order[]>([]);
  const [loading, setLoading]     = useState(false);
  const [tab, setTab]             = useState<"pending" | "done" | "history">("pending");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchOrders();
    const channel = supabase
      .channel("orders-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => fetchOrders())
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

  // Stats
  const pending     = orders.filter(o => o.status === "pending");
  const done        = orders.filter(o => o.status === "done");
  const totalRev    = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + (i.price ?? 0) * i.quantity, 0), 0);
  const todayOrders = orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString());
  const displayed   = tab === "pending" ? pending : tab === "done" ? done : orders;

  const login = () => {
    if (pw === MANAGER_PASSWORD) { setAuthed(true); setPwError(false); }
    else setPwError(true);
  };

  // ── LOGIN ──
  if (!authed) return (
    <main className="min-h-screen flex items-center justify-center px-4"
          style={{ background: `linear-gradient(160deg, ${C.bg}, ${C.bgDeep})` }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-4"
               style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})` }}>☕</div>
          <h1 className="text-3xl font-black" style={{ color: C.rust }}>Koko Manager</h1>
          <p className="text-sm mt-1" style={{ color: C.orange }}>Staff access only</p>
        </div>
        <div className="rounded-2xl p-6 shadow-lg" style={{ background: C.bgCard, border: `1px solid ${C.border}30` }}>
          <label className="text-xs font-black tracking-widest uppercase mb-2 block" style={{ color: C.rust }}>Password</label>
          <input type="password" value={pw}
            onChange={e => { setPw(e.target.value); setPwError(false); }}
            onKeyDown={e => e.key === "Enter" && login()}
            placeholder="Enter manager password"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none mb-3"
            style={{ background: C.bgDeep, border: `1px solid ${pwError ? "#ef4444" : C.border}30`, color: C.text }} />
          {pwError && <p className="text-red-500 text-xs mb-3">❌ Incorrect password</p>}
          <button onClick={login}
            className="w-full py-3 rounded-xl font-black text-sm transition-all active:scale-95"
            style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
            Login →
          </button>
        </div>
      </div>
    </main>
  );

  // ── DASHBOARD ──
  return (
    <main className="min-h-screen" style={{ background: `linear-gradient(160deg, ${C.bg}, ${C.bgDeep})` }}>

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-20 px-4 py-3 shadow-sm"
              style={{ background: `${C.bgCard}F5`, backdropFilter: "blur(16px)", borderBottom: `1px solid ${C.border}20` }}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                 style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})` }}>☕</div>
            <div>
              <h1 className="text-base font-black leading-none" style={{ color: C.rust }}>Koko Manager</h1>
              <p className="text-[10px]" style={{ color: C.orange }}>
                {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : "Loading..."}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchOrders}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95"
              style={{ background: C.bgDeep, color: C.rust, border: `1px solid ${C.border}30` }}>
              🔄
            </button>
            <button onClick={() => setAuthed(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold"
              style={{ background: C.bgDeep, color: C.orange, border: `1px solid ${C.border}30` }}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5">

        {/* ── STATS CARDS ── */}
        <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
          {[
            { label: "Pending",      value: pending.length,     emoji: "🟡", color: "#D97706" },
            { label: "Completed",    value: done.length,        emoji: "✅", color: "#16A34A" },
            { label: "Today",        value: todayOrders.length, emoji: "📅", color: C.rustMid },
            { label: "Revenue",      value: `₹${totalRev}`,    emoji: "💰", color: C.rust    },
          ].map(stat => (
            <div key={stat.label} className="rounded-2xl p-4 shadow-sm"
                 style={{ background: C.bgCard, border: `1px solid ${C.border}20` }}>
              <div className="text-2xl mb-1">{stat.emoji}</div>
              <div className="text-xl font-black" style={{ color: stat.color }}>{stat.value}</div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: C.orange }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ── LIVE INDICATOR ── */}
        {pending.length > 0 && (
          <div className="flex items-center gap-2 mb-4 px-4 py-2.5 rounded-xl"
               style={{ background: "#FEF3C7", border: "1px solid #F59E0B30" }}>
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            <p className="text-xs font-bold text-yellow-700">
              {pending.length} order{pending.length > 1 ? "s" : ""} waiting — table{pending.length > 1 ? "s" : ""}{" "}
              {pending.map(o => o.table_number).join(", ")}
            </p>
          </div>
        )}

        {/* ── TABS ── */}
        <div className="flex gap-2 mb-5">
          {([
            { id: "pending", label: `🟡 Pending${pending.length > 0 ? ` (${pending.length})` : ""}` },
            { id: "done",    label: `✅ Done${done.length > 0 ? ` (${done.length})` : ""}` },
            { id: "history", label: `📋 All Orders` },
          ] as const).map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="px-4 py-2 rounded-full text-xs font-bold transition-all"
              style={tab === t.id
                ? { background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }
                : { background: C.bgCard, color: C.orange, border: `1px solid ${C.border}30` }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── LOADING ── */}
        {loading && (
          <div className="text-center py-10">
            <div className="text-3xl animate-spin inline-block mb-2">☕</div>
            <p className="text-sm" style={{ color: C.orange }}>Loading orders...</p>
          </div>
        )}

        {/* ── EMPTY ── */}
        {!loading && displayed.length === 0 && (
          <div className="text-center py-16 rounded-2xl" style={{ background: C.bgCard, border: `1px solid ${C.border}20` }}>
            <div className="text-5xl mb-3">{tab === "pending" ? "🎉" : "📭"}</div>
            <p className="font-black text-lg" style={{ color: C.rust }}>
              {tab === "pending" ? "No pending orders!" : "No orders yet"}
            </p>
            <p className="text-sm mt-1" style={{ color: C.orange }}>
              {tab === "pending" ? "All caught up 👍" : "Orders will appear here"}
            </p>
          </div>
        )}

        {/* ── ORDER CARDS ── */}
        <div className="space-y-4">
          {displayed.map(order => {
            const orderTotal = order.items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
            const time = new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
            const date = new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
            const isPending = order.status === "pending";

            return (
              <div key={order.id} className="rounded-2xl overflow-hidden shadow-sm"
                   style={{
                     background: C.bgCard,
                     border: `1px solid ${isPending ? "#F59E0B50" : C.border + "20"}`,
                     boxShadow: isPending ? "0 0 16px rgba(245,158,11,0.15)" : "none",
                   }}>

                {/* Order header */}
                <div className="flex items-center justify-between px-4 py-3"
                     style={{ background: isPending ? "#FFFBEB" : C.bg, borderBottom: `1px solid ${C.border}15` }}>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-xl"
                         style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
                      {order.table_number}
                    </div>
                    <div>
                      <p className="font-black text-sm" style={{ color: C.rust }}>Table {order.table_number}</p>
                      <p className="text-xs" style={{ color: C.orange }}>{time} · {date}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${isPending ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                    {isPending ? "🟡 Pending" : "✅ Done"}
                  </span>
                </div>

                {/* Items */}
                <div className="px-4 py-3 space-y-2">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                              style={{ background: C.bgDeep, color: C.rust }}>{item.quantity}×</span>
                        <span className="text-sm truncate" style={{ color: C.text }}>{item.name}</span>
                      </div>
                      <span className="text-sm font-bold shrink-0" style={{ color: C.rust }}>
                        {item.price ? `₹${item.price * item.quantity}` : "—"}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Note */}
                {order.note && (
                  <div className="mx-4 mb-3 px-3 py-2 rounded-lg text-xs"
                       style={{ background: C.bgDeep, color: C.text, border: `1px solid ${C.border}20` }}>
                    📝 {order.note}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between px-4 pb-4">
                  <div>
                    <span className="text-xs" style={{ color: C.orange }}>Total </span>
                    <span className="font-black text-lg" style={{ color: C.rust }}>₹{orderTotal}</span>
                  </div>
                  <div className="flex gap-2">
                    {isPending && (
                      <button onClick={() => markDone(order.id)}
                        className="px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95"
                        style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
                        ✅ Mark Done
                      </button>
                    )}
                    <button onClick={() => deleteOrder(order.id)}
                      className="px-3 py-2 rounded-xl text-xs font-bold"
                      style={{ background: "#FEE2E2", color: "#DC2626", border: "1px solid #FCA5A520" }}>
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
