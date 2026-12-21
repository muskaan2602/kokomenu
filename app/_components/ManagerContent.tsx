"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, Order } from "@/app/_lib/supabase";
import MenuManager from "@/app/_components/MenuManager";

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

type NavItem = "dashboard" | "live-orders" | "takeaway" | "menu";

export default function ManagerContent() {
  const [authed, setAuthed]   = useState(false);
  const [pw, setPw]           = useState("");
  const [pwError, setPwError] = useState(false);
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [nav, setNav]         = useState<NavItem>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<{ id: string; message: string; time: Date }[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const dismissNotif = (id: string) => setNotifications(n => n.filter(x => x.id !== id));

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    const newOrders = (data as Order[]) || [];
    setOrders(prev => {
      if (prev.length > 0 && newOrders.length > prev.length) {
        const prevIds = new Set(prev.map(o => o.id));
        const added = newOrders.filter(o => !prevIds.has(o.id) && o.status === "pending");
        added.forEach(o => {
          const tableAlreadyBusy = prev.some(p => p.table_number === o.table_number && p.status === "pending");
          const isTakeaway = o.note?.startsWith("TAKEAWAY");
          const msg = tableAlreadyBusy
            ? isTakeaway ? `🥡 Takeaway added another order!` : `🔔 Table ${o.table_number} added more items!`
            : isTakeaway ? `🥡 New takeaway order!` : `🍽️ New order — Table ${o.table_number}!`;
          setNotifications(n => [{ id: o.id + Date.now(), message: msg, time: new Date() }, ...n].slice(0, 20));
        });
      }
      return newOrders;
    });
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

  // ── PRINT BILL ──
  const printBill = (order: Order) => {
    const total = order.items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
    const isTakeaway = order.note?.startsWith("TAKEAWAY");
    const time = new Date(order.created_at).toLocaleString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
    const itemRows = order.items.map(item =>
      `<tr>
        <td style="padding:6px 0;color:#5C1A00;">${item.name}</td>
        <td style="padding:6px 0;text-align:center;color:#5C1A00;">${item.quantity}</td>
        <td style="padding:6px 0;text-align:right;color:#8B2500;font-weight:bold;">${item.price ? `₹${item.price * item.quantity}` : "—"}</td>
      </tr>`
    ).join("");

    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>Bill - ${isTakeaway ? "Takeaway" : `Table ${order.table_number}`}</title>
          <style>
            * { margin:0; padding:0; box-sizing:border-box; }
            body { font-family: 'Courier New', monospace; background:#fff; padding:20px; max-width:320px; margin:0 auto; }
            .header { text-align:center; border-bottom:2px dashed #C4511A; padding-bottom:12px; margin-bottom:12px; }
            .cafe-name { font-size:22px; font-weight:900; color:#8B2500; letter-spacing:2px; }
            .cafe-sub { font-size:11px; color:#C4511A; margin-top:2px; letter-spacing:1px; }
            .info { font-size:12px; color:#5C1A00; margin-bottom:12px; }
            .info span { font-weight:bold; }
            table { width:100%; border-collapse:collapse; margin-bottom:12px; }
            th { font-size:11px; color:#C4511A; text-align:left; padding:4px 0; border-bottom:1px solid #EDD5A8; }
            th:nth-child(2) { text-align:center; }
            th:nth-child(3) { text-align:right; }
            td { font-size:13px; }
            .divider { border-top:1px dashed #C4511A; margin:8px 0; }
            .total-row { display:flex; justify-content:space-between; font-size:16px; font-weight:900; color:#8B2500; padding:8px 0; border-top:2px solid #8B2500; }
            .footer { text-align:center; margin-top:16px; font-size:11px; color:#C4511A; border-top:2px dashed #C4511A; padding-top:12px; }
            @media print { body { padding:0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="cafe-name">☕ KOKO</div>
            <div class="cafe-sub">CAFE &amp; BAKERS</div>
          </div>
          <div class="info">
            <div>${isTakeaway ? `🥡 <span>Takeaway Order</span>` : `Table: <span>${order.table_number}</span>`}</div>
            ${order.customer_name ? `<div>Name: <span>${order.customer_name}</span></div>` : ""}
            ${order.customer_phone ? `<div>Phone: <span>${order.customer_phone}</span></div>` : ""}
            <div>Date: <span>${time}</span></div>
          </div>
          <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead>
            <tbody>${itemRows}</tbody>
          </table>
          ${order.note && !order.note.startsWith("TAKEAWAY") ? `<div class="info">📝 Note: ${order.note}</div>` : ""}
          <div class="total-row"><span>TOTAL</span><span>₹${total}</span></div>
          <div class="footer">
            <p>Thank you for visiting!</p>
            <p style="margin-top:4px;">Koko Cafe &amp; Bakers</p>
          </div>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    w.document.close();
  };
  // ── LIVE TIMER HOOK ──
  const useTimer = (createdAt: string) => {
    const [elapsed, setElapsed] = useState(0);
    useEffect(() => {
      const calc = () => setElapsed(Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000));
      calc();
      const id = setInterval(calc, 1000);
      return () => clearInterval(id);
    }, [createdAt]);
    const m = Math.floor(elapsed / 60);
    const s = elapsed % 60;
    // Turn red after 15 mins
    const isLate = elapsed > 900;
    const isWarning = elapsed > 600;
    return { display: `${m}:${String(s).padStart(2, "0")}`, isLate, isWarning };
  };

  const OrderCard = ({ order }: { order: Order }) => {
    const timer = useTimer(order.created_at);
    const total = order.items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
    const time  = new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const isTakeaway = order.note?.startsWith("TAKEAWAY");
    const isPending  = order.status === "pending";

    // Colors: orange for dine-in, purple for takeaway
    const cardColor = isTakeaway
      ? { bg: "#F5F0FF", border: "#7C3AED50", header: "#F0EBFF", badge: "bg-purple-100 text-purple-700", accent: "#7C3AED", iconBg: "linear-gradient(135deg, #7C3AED, #6D28D9)" }
      : { bg: "#FFF8F0", border: "#C4511A50", header: "#FFF0E8", badge: "bg-orange-100 text-orange-700", accent: "#C4511A", iconBg: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})` };

    return (
      <div className="rounded-2xl overflow-hidden shadow-sm mb-4"
           style={{ background: isPending ? cardColor.bg : C.bgCard, border: `1px solid ${isPending ? cardColor.border : C.border}` }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3"
             style={{ background: isPending ? cardColor.header : C.bg, borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-lg"
                 style={{ background: isPending ? cardColor.iconBg : `linear-gradient(135deg, #999, #666)`, color: "#fff" }}>
              {isTakeaway ? "🥡" : order.table_number}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-black text-base" style={{ color: isPending ? cardColor.accent : C.muted }}>
                  {isTakeaway ? "Takeaway" : `Table ${order.table_number}`}
                </p>
                {/* Type badge */}
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isTakeaway ? "bg-purple-100 text-purple-700" : "bg-orange-100 text-orange-700"}`}>
                  {isTakeaway ? "🥡 Takeaway" : "🍽️ Dine-in"}
                </span>
              </div>
              <p className="text-sm" style={{ color: C.muted }}>
                {order.items.length} item{order.items.length > 1 ? "s" : ""} · {time}
                {order.customer_name && <span className="ml-2 font-semibold">· {order.customer_name}</span>}
                {order.customer_phone && <span className="ml-1">📞 {order.customer_phone}</span>}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-black text-lg" style={{ color: C.rust }}>₹{total}</span>
            {/* Live timer — only for pending */}
            {isPending ? (
              <span className="text-sm font-black px-2.5 py-0.5 rounded-full"
                    style={{
                      background: timer.isLate ? "#FEE2E2" : timer.isWarning ? "#FEF3C7" : "#F0FFF4",
                      color: timer.isLate ? "#DC2626" : timer.isWarning ? "#D97706" : "#16A34A",
                    }}>
                ⏱ {timer.display}
              </span>
            ) : (
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-bold">✅ Done</span>
            )}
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
        <div className="flex gap-2 px-4 pb-4">
          {isPending && (
            <button onClick={() => markDone(order.id)}
              className="flex-1 py-2 rounded-xl text-base font-black"
              style={{ background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }}>
              ✅ Mark Done
            </button>
          )}
          <button onClick={() => printBill(order)}
            className="flex-1 py-2 rounded-xl text-base font-bold"
            style={{ background: "#FFF8F0", color: C.rust, border: `1px solid ${C.orange}50` }}>
            🖨️ Print Bill
          </button>
          <button onClick={() => deleteOrd(order.id)}
            className="px-3 py-2 rounded-xl text-base font-bold"
            style={{ background: "#FEE2E2", color: "#DC2626" }}>🗑</button>
        </div>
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
          <NavLink id="menu"        icon="📋" label="Menu" />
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
      <main className="flex-1 px-6 py-8 overflow-y-auto relative">

        {/* Bell notification button */}
        <div className="absolute top-4 right-6 z-30">
          <button onClick={() => setShowNotifs(!showNotifs)}
            className="relative w-11 h-11 rounded-xl flex items-center justify-center transition-all"
            style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
            <span className="text-xl">🔔</span>
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black text-white"
                    style={{ background: "#DC2626" }}>
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
          </button>

          {/* Notification dropdown */}
          {showNotifs && (
            <div className="absolute right-0 top-14 w-80 rounded-2xl shadow-xl overflow-hidden z-50"
                 style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <div className="flex items-center justify-between px-4 py-3"
                   style={{ background: C.bg, borderBottom: `1px solid ${C.border}` }}>
                <span className="font-black text-sm" style={{ color: C.rust }}>🔔 Notifications</span>
                <button onClick={() => { setNotifications([]); setShowNotifs(false); }}
                  className="text-xs font-bold" style={{ color: C.orange }}>Clear all</button>
              </div>
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm" style={{ color: C.muted }}>No notifications</p>
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map((n, i) => (
                    <div key={i} className="flex items-start justify-between px-4 py-3"
                         style={{ borderBottom: `1px solid ${C.border}30` }}>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: C.text }}>{n.message}</p>
                        <p className="text-xs mt-0.5" style={{ color: C.muted }}>
                          {n.time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      <button onClick={() => dismissNotif(n.id)} className="text-sm ml-3 mt-0.5" style={{ color: C.muted }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {nav === "dashboard"   && <DashboardView />}
        {nav === "live-orders" && <LiveOrdersView />}
        {nav === "takeaway"    && <TakeawayView />}
        {nav === "menu"        && <MenuManager />}
      </main>
    </div>
  );
}
