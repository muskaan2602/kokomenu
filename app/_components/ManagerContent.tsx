"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, Order } from "@/app/_lib/supabase";

const C = {
  bg:        "#F5E6CC",
  bgDeep:    "#EDD5A8",
  bgCard:    "#FFFFFF",
  sidebar:   "#8B2500",
  sidebarT:  "#F5E6CC",
  sidebarM:  "#C4511A",
  rust:      "#8B2500",
  rustMid:   "#A63200",
  orange:    "#C4511A",
  text:      "#5C1A00",
  muted:     "#A07040",
  border:    "#EDD5A8",
};

const MANAGER_PASSWORD = "KOKOCAFE1202";

type NavItem = "dashboard" | "live-orders" | "takeaway";

export default function ManagerContent() {
  const [authed, setAuthed]   = useState(false);
  const [pw, setPw]           = useState("");
  const [pwError, setPwError] = useState(false);
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [nav, setNav]         = useState<NavItem>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchOrders();
    const ch = supabase.channel("mgr").on("postgres_changes", { event: "*", schema: "public", table: "orders" }, fetchOrders).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [authed, fetchOrders]);

  const markDone   = async (id: string) => { await supabase.from("orders").update({ status: "done" }).eq("id", id); fetchOrders(); };
  const deleteOrd  = async (id: string) => { await supabase.from("orders").delete().eq("id", id); setOrders(p => p.filter(o => o.id !== id)); };

  const pending    = orders.filter(o => o.status === "pending");
  const done       = orders.filter(o => o.status === "done");
  const takeaway   = orders.filter(o => o.note?.startsWith("TAKEAWAY"));
  const tableOrd   = orders.filter(o => !o.note?.startsWith("TAKEAWAY") && o.table_number > 0);
  const todayRev   = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + (i.price ?? 0) * i.quantity, 0), 0);
  const today      = new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  // Table occupancy (1-8)
  const occupiedTables = new Set(pending.filter(o => o.table_number > 0).map(o => o.table_number));

  // ── LOGIN ──
  if (!authed) return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ background: C.bg }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4"
               style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})` }}>☕</div>
          <h1 className="text-2xl font-black" style={{ color: C.rust }}>Koko Admin Portal</h1>
          <p className="text-base mt-1" style={{ color: C.orange }}>Manager access only</p>
        </div>
        <div className="rounded-2xl p-6 shadow-sm" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
          <label className="text-base font-black tracking-widest uppercase mb-2 block" style={{ color: C.rust }}>Password</label>
          <input type="password" value={pw}
            onChange={e => { setPw(e.target.value); setPwError(false); }}
            onKeyDown={e => e.key === "Enter" && (pw === MANAGER_PASSWORD ? (setAuthed(true), setPwError(false)) : setPwError(true))}
            placeholder="Enter password"
            className="w-full px-4 py-3 rounded-xl text-base outline-none mb-3"
            style={{ background: C.bg, border: `1px solid ${pwError ? "#ef4444" : C.border}`, color: C.text }} />
          {pwError && <p className="text-red-500 text-base mb-3">❌ Incorrect password</p>}
          <button onClick={() => pw === MANAGER_PASSWORD ? (setAuthed(true), setPwError(false)) : setPwError(true)}
            className="w-full py-3 rounded-xl font-black text-base"
            style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
            Login →
          </button>
        </div>
      </div>
    </main>
  );

  // ── SIDEBAR ──
  const NavLink = ({ id, icon, label }: { id: NavItem; icon: string; label: string }) => (
    <button onClick={() => setNav(id)}
      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-base font-semibold transition-all text-left"
      style={nav === id
        ? { background: "rgba(255,255,255,0.15)", color: C.sidebarT, fontWeight: 800 }
        : { color: "rgba(245,230,204,0.65)" }}>
      <span className="text-base">{icon}</span>{label}
    </button>
  );

  // ── ORDER CARD ──
  const OrderCard = ({ order }: { order: Order }) => {
    const total = order.items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
    const time  = new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const isTakeaway = order.note?.startsWith("TAKEAWAY");
    const isPending  = order.status === "pending";
    return (
      <div className="rounded-2xl overflow-hidden shadow-sm mb-4"
           style={{ background: C.bgCard, border: `1px solid ${isPending ? C.orange + "40" : C.border}` }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3"
             style={{ background: isPending ? "#FFF8F0" : C.bg, borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg"
                 style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
              {isTakeaway ? "🥡" : order.table_number}
            </div>
            <div>
              <p className="font-black text-base" style={{ color: C.rust }}>
                {isTakeaway ? `Takeaway` : `Table ${order.table_number}`}
              </p>
              <p className="text-base" style={{ color: C.muted }}>{order.items.length} item{order.items.length > 1 ? "s" : ""} · {time}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-black text-base" style={{ color: C.rust }}>₹{total}</span>
            <span className={`text-base font-bold px-2.5 py-1 rounded-full ${isPending ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
              {isPending ? "Pending" : "Done"}
            </span>
          </div>
        </div>
        {/* Items */}
        <div className="px-4 py-3 space-y-1.5">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-base">
              <span style={{ color: C.text }}>{item.quantity}× {item.name}</span>
              <span style={{ color: C.rust }}>{item.price ? `₹${item.price * item.quantity}` : "—"}</span>
            </div>
          ))}
          {order.note && !order.note.startsWith("TAKEAWAY") && (
            <p className="text-base mt-1 italic" style={{ color: C.muted }}>📝 {order.note}</p>
          )}
        </div>
        {/* Actions */}
        {isPending && (
          <div className="flex gap-2 px-4 pb-4">
            <button onClick={() => markDone(order.id)}
              className="flex-1 py-2 rounded-xl text-base font-black"
              style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
              ✅ Mark Done
            </button>
            <button onClick={() => deleteOrd(order.id)}
              className="px-3 py-2 rounded-xl text-base font-bold"
              style={{ background: "#FEE2E2", color: "#DC2626" }}>🗑</button>
          </div>
        )}
      </div>
    );
  };

  // ── DASHBOARD VIEW ──
  const DashboardView = () => (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black" style={{ color: C.rust }}>Dashboard</h1>
        <p className="text-base mt-0.5" style={{ color: C.muted }}>{today}</p>
      </div>

      {/* Stats */}
      <p className="text-base font-black tracking-widest uppercase mb-3" style={{ color: C.muted }}>TODAY'S ORDERS</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {[
          { icon: "📋", value: orders.length,    label: "Total Orders" },
          { icon: "₹",  value: `₹${todayRev}`,  label: "Revenue (₹)" },
          { icon: "⏳", value: pending.length,   label: "Pending" },
          { icon: "🍳", value: 0,                label: "Preparing" },
          { icon: "✅", value: done.length,      label: "Completed" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-4 shadow-sm" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
            <div className="text-xl mb-2" style={{ color: C.orange }}>{s.icon}</div>
            <div className="text-3xl font-black" style={{ color: C.rust }}>{s.value}</div>
            <div className="text-base mt-0.5" style={{ color: C.muted }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Active Orders + Tables side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Orders */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="font-black text-base" style={{ color: C.rust }}>Active Orders</p>
            <button onClick={() => setNav("live-orders")} className="text-base font-semibold" style={{ color: C.orange }}>View all →</button>
          </div>
          {pending.length === 0 ? (
            <div className="rounded-2xl p-8 text-center" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <p className="text-3xl mb-2">🎉</p>
              <p className="font-semibold text-base" style={{ color: C.rust }}>No pending orders</p>
            </div>
          ) : (
            pending.slice(0, 3).map(o => <OrderCard key={o.id} order={o} />)
          )}
        </div>

        {/* Tables */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="font-black text-base" style={{ color: C.rust }}>Tables</p>
            <span className="text-base font-semibold" style={{ color: C.muted }}>{occupiedTables.size} occupied</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 8 }, (_, i) => i + 1).map(t => {
              const occupied = occupiedTables.has(t);
              return (
                <div key={t} className="rounded-xl p-3 flex flex-col items-center gap-1"
                     style={{ background: occupied ? "#FFF0E8" : "#F0FFF4", border: `1px solid ${occupied ? C.orange + "50" : "#86EFAC50"}` }}>
                  <span className="text-lg">{occupied ? "🔴" : "🟢"}</span>
                  <span className="text-base font-black" style={{ color: occupied ? C.rust : "#16A34A" }}>T0{t}</span>
                  <span className="text-base" style={{ color: occupied ? C.orange : "#16A34A" }}>{occupied ? "Occupied" : "Available"}</span>
                </div>
              );
            })}
            {/* Takeaway spots */}
            {[1, 2].map(n => (
              <div key={`tk${n}`} className="rounded-xl p-3 flex flex-col items-center gap-1"
                   style={{ background: "#FFF8F0", border: `1px solid ${C.orange}30` }}>
                <span className="text-lg">🥡</span>
                <span className="text-base font-black" style={{ color: C.rust }}>TK{n}</span>
                <span className="text-base" style={{ color: C.muted }}>Takeaway</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ── LIVE ORDERS VIEW ──
  const LiveOrdersView = () => (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: C.rust }}>Live Orders</h1>
          <p className="text-base mt-0.5" style={{ color: C.muted }}>{pending.length} pending</p>
        </div>
        <button onClick={fetchOrders} className="px-4 py-2 rounded-xl text-base font-bold"
                style={{ background: C.bgCard, color: C.rust, border: `1px solid ${C.border}` }}>🔄 Refresh</button>
      </div>
      {loading && <p className="text-center py-8" style={{ color: C.muted }}>Loading...</p>}
      {!loading && tableOrd.length === 0 && (
        <div className="text-center py-16 rounded-2xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
          <p className="text-4xl mb-3">📭</p>
          <p className="font-black" style={{ color: C.rust }}>No table orders yet</p>
        </div>
      )}
      {tableOrd.map(o => <OrderCard key={o.id} order={o} />)}
    </div>
  );

  // ── TAKEAWAY VIEW ──
  const TakeawayView = () => (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: C.rust }}>Takeaway Orders</h1>
          <p className="text-base mt-0.5" style={{ color: C.muted }}>{takeaway.filter(o => o.status === "pending").length} pending</p>
        </div>
        <button onClick={fetchOrders} className="px-4 py-2 rounded-xl text-base font-bold"
                style={{ background: C.bgCard, color: C.rust, border: `1px solid ${C.border}` }}>🔄 Refresh</button>
      </div>
      {!loading && takeaway.length === 0 && (
        <div className="text-center py-16 rounded-2xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
          <p className="text-4xl mb-3">🥡</p>
          <p className="font-black" style={{ color: C.rust }}>No takeaway orders yet</p>
        </div>
      )}
      {takeaway.map(o => <OrderCard key={o.id} order={o} />)}
    </div>
  );

  return (
    <div className="flex min-h-screen" style={{ background: C.bg }}>

      {/* ── SIDEBAR ── */}
      <aside className="w-56 shrink-0 flex flex-col py-6 px-3 sticky top-0 h-screen"
             style={{ background: `linear-gradient(170deg, ${C.rust}, #6B1A00)` }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
               style={{ background: "rgba(255,255,255,0.15)" }}>☕</div>
          <div>
            <p className="font-black text-base leading-none" style={{ color: C.sidebarT }}>KOKO</p>
            <p className="text-base opacity-60" style={{ color: C.sidebarT }}>ADMIN PORTAL</p>
          </div>
        </div>

        {/* Nav */}
        <div className="mb-4">
          <p className="text-base tracking-widest uppercase px-4 mb-2 font-semibold opacity-50" style={{ color: C.sidebarT }}>Operations</p>
          <NavLink id="dashboard"   icon="📊" label="Dashboard" />
          <NavLink id="live-orders" icon="🔴" label="Live Orders" />
          <NavLink id="takeaway"    icon="🥡" label="Takeaway Orders" />
        </div>

        {/* Pending badge */}
        {pending.length > 0 && (
          <div className="mt-auto mx-2 rounded-xl p-3 text-center"
               style={{ background: "rgba(255,255,255,0.12)" }}>
            <p className="text-2xl font-black" style={{ color: C.sidebarT }}>{pending.length}</p>
            <p className="text-base opacity-70" style={{ color: C.sidebarT }}>pending order{pending.length > 1 ? "s" : ""}</p>
          </div>
        )}

        {/* Logout */}
        <button onClick={() => setAuthed(false)}
          className="mt-4 mx-2 py-2 rounded-xl text-base font-bold opacity-60 hover:opacity-100 transition-opacity"
          style={{ background: "rgba(255,255,255,0.1)", color: C.sidebarT }}>
          → Sign Out
        </button>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 px-6 py-8 overflow-y-auto">
        {nav === "dashboard"   && <DashboardView />}
        {nav === "live-orders" && <LiveOrdersView />}
        {nav === "takeaway"    && <TakeawayView />}
      </main>
    </div>
  );
}
