"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/app/_lib/supabase";
import { menuCategories, wraps, subs, mocktails, shakes, pizzas, burgers, salads, sandwiches, pastas, sides, desserts, chais } from "@/app/_lib/menuData";

const C = {
  bg: "#F5E6CC", bgDeep: "#EDD5A8", bgCard: "#FFFFFF",
  rust: "#8B2500", rustMid: "#A63200", orange: "#C4511A",
  text: "#5C1A00", muted: "#A07040", border: "#EDD5A8",
};

// Flatten all menu items with category
const getAllItems = () => {
  const items: { id: string; name: string; category: string; price: number | null }[] = [];
  menuCategories.forEach(cat => cat.items.forEach(item =>
    items.push({ id: `${cat.id}::${item.name}`, name: item.name, category: cat.title, price: item.price })
  ));
  chais.forEach(i => items.push({ id: `chai::${i.name}`, name: i.name, category: "Chai", price: i.price }));
  mocktails.forEach(i => items.push({ id: `mocktails::${i.name}`, name: i.name, category: "Mocktails", price: i.price }));
  shakes.forEach(i => items.push({ id: `shakes::${i.name}`, name: i.name, category: "Shakes", price: i.price }));
  wraps.forEach(i => items.push({ id: `wraps::${i.name}`, name: i.name, category: "Wraps", price: i.regular }));
  subs.forEach(i => items.push({ id: `subs::${i.name}`, name: i.name, category: "Subs", price: i.price }));
  pizzas.forEach(i => items.push({ id: `pizzas::${i.name}`, name: i.name, category: "Pizzas", price: i.price }));
  burgers.forEach(i => items.push({ id: `burgers::${i.name}`, name: i.name, category: "Burgers", price: i.price }));
  salads.forEach(i => items.push({ id: `salads::${i.name}`, name: i.name, category: "Salads", price: i.price }));
  sandwiches.forEach(i => items.push({ id: `sandwiches::${i.name}`, name: i.name, category: "Sandwiches", price: i.price }));
  pastas.forEach(i => items.push({ id: `pasta::${i.name}`, name: i.name, category: "Pasta", price: i.price }));
  sides.forEach(i => items.push({ id: `sides::${i.name}`, name: i.name, category: "Sides", price: i.price }));
  desserts.forEach(i => items.push({ id: `desserts::${i.name}`, name: i.name, category: "Desserts", price: i.price }));
  return items;
};

const ALL_ITEMS = getAllItems();
const CATEGORIES = [...new Set(ALL_ITEMS.map(i => i.category))];

export default function MenuManager() {
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabase.from("menu_status").select("*").then(({ data }) => {
      const map: Record<string, boolean> = {};
      (data || []).forEach((row: { id: string; available: boolean }) => { map[row.id] = row.available; });
      setAvailability(map);
      setLoading(false);
    });
  }, []);

  const toggleAvailability = async (id: string, current: boolean) => {
    setSaving(id);
    const newVal = !current;
    const { error } = await supabase.from("menu_status").upsert({ id, available: newVal, updated_at: new Date().toISOString() });
    if (!error) setAvailability(prev => ({ ...prev, [id]: newVal }));
    setSaving(null);
  };

  const isAvailable = (id: string) => availability[id] !== false; // default true

  const filtered = ALL_ITEMS.filter(item => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const unavailableCount = ALL_ITEMS.filter(i => availability[i.id] === false).length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: C.rust }}>Menu Management</h1>
          <p className="text-sm mt-0.5" style={{ color: C.muted }}>
            {ALL_ITEMS.length} items · {unavailableCount > 0 ? <span className="text-red-600 font-bold">{unavailableCount} unavailable</span> : "All available"}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search items..."
          className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: C.bgCard, border: `1px solid ${C.border}`, color: C.text }} />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap mb-5">
        {["All", ...CATEGORIES].map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className="px-3 py-1.5 rounded-full text-sm font-bold transition-all"
            style={activeCategory === cat
              ? { background: `linear-gradient(135deg, ${C.rust}, ${C.rustMid})`, color: C.bg }
              : { background: C.bgCard, color: C.orange, border: `1px solid ${C.border}` }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Items list */}
      {loading ? (
        <div className="text-center py-10" style={{ color: C.muted }}>Loading menu...</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => {
            const avail = isAvailable(item.id);
            const isSaving = saving === item.id;
            return (
              <div key={item.id}
                className="flex items-center justify-between px-4 py-3 rounded-xl transition-all"
                style={{
                  background: avail ? C.bgCard : "#FFF1F2",
                  border: `1px solid ${avail ? C.border : "#FECDD3"}`,
                  opacity: isSaving ? 0.6 : 1,
                }}>
                <div className="flex items-center gap-3 min-w-0">
                  {/* Status dot */}
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${avail ? "bg-green-500" : "bg-red-500"}`} />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: avail ? C.text : "#9F1239" }}>
                      {item.name}
                    </p>
                    <p className="text-xs" style={{ color: C.muted }}>
                      {item.category}{item.price ? ` · ₹${item.price}` : ""}
                    </p>
                  </div>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleAvailability(item.id, avail)}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ml-3"
                  style={avail
                    ? { background: "#DCFCE7", color: "#16A34A", border: "1px solid #BBF7D0" }
                    : { background: "#FEE2E2", color: "#DC2626", border: "1px solid #FECACA" }}>
                  {isSaving ? "..." : avail ? "✅ Available" : "❌ Unavailable"}
                </button>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10 rounded-2xl" style={{ background: C.bgCard, border: `1px solid ${C.border}` }}>
              <p className="text-sm" style={{ color: C.muted }}>No items found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
