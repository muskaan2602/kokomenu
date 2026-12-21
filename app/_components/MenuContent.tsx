"use client";

import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";
import { menuCategories, flavours, wraps, subs, mocktails, shakes, pizzas, burgers, salads, sandwiches, pastas, pastaAddOn, sides, desserts, chais } from "@/app/_lib/menuData";
import { useCart } from "@/app/_lib/CartContext";
import CartDrawer from "@/app/_components/CartDrawer";
import FlavourPicker from "@/app/_components/FlavourPicker";
import PastaPicker from "@/app/_components/PastaPicker";
import AddOnPicker, { ADDON_CONFIG } from "@/app/_components/AddOnPicker";
import TakeawayForm from "@/app/_components/TakeawayForm";
import { getUnavailableItems } from "@/app/_lib/supabase";

// Brown from the actual menu images: #B53A00 warm medium chocolate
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

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  Popular:    { bg: "#78350f", text: "#fcd34d" },
  Bestseller: { bg: "#713f12", text: "#fde68a" },
  Signature:  { bg: "#4c1d95", text: "#c4b5fd" },
  "Must Try": { bg: "#881337", text: "#fda4af" },
  New:        { bg: "#064e3b", text: "#6ee7b7" },
};

// All categories with their preview images
const ALL_CATEGORIES = [
  { id: "hot-coffee",   label: "Hot Coffee",   icon: "☕", image: "/drinks/cappuccino.jpg"         },
  { id: "cafe-frappe",  label: "Cafe Frappe",  icon: "🥤", image: "/drinks/cafe_frappe.jpg"         },
  { id: "matcha",       label: "Matcha",       icon: "🍵", image: "/drinks/matcha_latte.jpg"        },
  { id: "ice-tea",      label: "Ice Tea",      icon: "🍋", image: "/drinks/peach_iced_tea.jpg"      },
  { id: "chai",         label: "Chai",         icon: "🍵", image: "/chai/masala_chai.jpg"           },
  { id: "mocktails",    label: "Mocktails",    icon: "🍹", image: "/mockatails/blueberry.jpg"       },
  { id: "shakes",       label: "Shakes",       icon: "🥤", image: "/shakes/oreo_shake_new.jpg"      },
  { id: "wraps",        label: "Wraps",        icon: "🌯", image: "/wraps/paneer_tikka.jpg"         },
  { id: "subs",         label: "Subs",         icon: "🥖", image: "/subs/pesto_sub_new.jpg"         },
  { id: "pizzas",       label: "Pizzas",       icon: "🍕", image: "/pizzas/margherita_pizza.jpg"    },
  { id: "burgers",      label: "Burgers",      icon: "🍔", image: "/burgers/crispy_chicken_burger.jpg" },
  { id: "salads",       label: "Salads",       icon: "🥗", image: "/salads/paneer_salad.jpg"        },
  { id: "sandwiches",   label: "Sandwiches",   icon: "🥪", image: "/sandwich/paneer_sandwich.jpg"   },
  { id: "pasta",        label: "Pasta",        icon: "🍝", image: "/pasta/pesto_pasta.jpg"          },
  { id: "sides",        label: "Sides",        icon: "🍟", image: "/sides/cheesy_fries.jpg"         },
  { id: "desserts",     label: "Desserts",     icon: "🍰", image: "/desserts/lotus_biscoff_cheesecake.jpg" },
];

// ── CATEGORY LANDING PAGE ──
function CategoryLanding({ tableNumber, isValidTable, isTakeaway, orderNum, onSelect }: {
  tableNumber: number | null;
  isValidTable: boolean;
  isTakeaway?: boolean;
  orderNum?: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <main className="min-h-screen" style={{ background: `linear-gradient(160deg, #F5E6CC 0%, #EDD5A8 100%)` }}>
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[250px] rounded-full opacity-25"
             style={{ background: `radial-gradient(ellipse, #C4511A20 0%, transparent 65%)`, filter: "blur(60px)" }} />
      </div>

      <div className="relative z-10 max-w-xl mx-auto px-4 pt-10 pb-16"
           style={{ borderLeft: `1px solid ${BROWN.border}50`, borderRight: `1px solid ${BROWN.border}50`, minHeight: "100vh" }}>

        {/* Header */}
        <div className="text-center mb-8">
          {/* Logo */}
          <div className="flex justify-center mb-4">
            <div className="relative w-20 h-20">
              <Image src="/logo.png" alt="Koko Cafe" fill className="object-contain rounded-full" sizes="80px"
                     onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          </div>
          <p style={{ color: BROWN.muted }} className="text-[11px] tracking-[0.35em] uppercase mb-1">Welcome to</p>
          <h1 className="text-4xl font-black tracking-tight" style={{ color: BROWN.beige }}>Koko</h1>
          <p className="text-sm font-bold tracking-[0.15em] uppercase" style={{ color: BROWN.beigeAlt }}>Cafe &amp; Bakers</p>

          {isValidTable && (
            <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full"
                 style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})` }}>
              <span className="text-sm font-black" style={{ color: BROWN.bgDeep }}>
                {isTakeaway ? `🥡 Takeaway ${orderNum ?? ""}` : `Table ${tableNumber}`}
              </span>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 mt-5">
            <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${BROWN.border})` }} />
            <span className="text-[10px] tracking-[0.4em] uppercase font-bold" style={{ color: BROWN.accent }}>What would you like?</span>
            <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${BROWN.border})` }} />
          </div>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 gap-3">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className="relative overflow-hidden rounded-2xl text-left transition-transform active:scale-95"
              style={{
                background: '#FFF8F0',
                border: `1px solid ${BROWN.border}80`,
                boxShadow: `0 2px 12px rgba(196,81,26,0.2)`,
                height: "130px",
              }}
            >
              {/* Background image */}
              <div className="absolute inset-0">
                <Image src={cat.image} alt={cat.label} fill className="object-cover opacity-70" sizes="200px" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${BROWN.bgDeep} 0%, rgba(237,213,168,0.5) 50%, transparent 100%)` }} />
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="inline-block px-2.5 py-1 rounded-lg mb-1"
                     style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})` }}>
                  <span className="text-xs font-black tracking-wide" style={{ color: BROWN.bgDeep }}>{cat.label}</span>
                </div>
              </div>

              {/* Icon top right */}
              <div className="absolute top-2.5 right-3 text-2xl">{cat.icon}</div>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function MenuContent() {
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("table");
  const typeParam = searchParams.get("type");
  const isTakeaway = typeParam === "takeaway";
  const orderNum = searchParams.get("order");
  const tableNumber = tableParam ? parseInt(tableParam, 10) : null;
  const isValidTable = isTakeaway || (tableNumber !== null && tableNumber >= 1 && tableNumber <= 8);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { addItem } = useCart();
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());

  // Load unavailable items on mount
  useEffect(() => {
    getUnavailableItems().then(setUnavailable);
  }, []);
  // Takeaway customer info
  const [customerName, setCustomerName]   = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [takeawayConfirmed, setTakeawayConfirmed] = useState(false);

  // Show takeaway form first for takeaway scans
  if (isTakeaway && !takeawayConfirmed) {
    return (
      <TakeawayForm
        orderNum={orderNum ?? "1"}
        onConfirm={(name, phone) => {
          setCustomerName(name);
          setCustomerPhone(phone);
          setTakeawayConfirmed(true);
        }}
      />
    );
  }

  // Flavour picker state
  const [flavourItem, setFlavourItem] = useState<{ name: string; price: number | null; category: string } | null>(null);
  // Pasta picker state
  const [pastaItem, setPastaItem] = useState<{ name: string; price: number | null; category: string } | null>(null);
  // Add-on picker state
  const [addonItem, setAddonItem] = useState<{ name: string; price: number | null; category: string } | null>(null);

  const CATEGORIES_WITH_ADDONS = Object.keys(ADDON_CONFIG);

  const handleAddItem = (item: { name: string; price: number | null; category: string }) => {
    if (item.category === "hot-coffee" || item.category === "cafe-frappe") {
      setFlavourItem(item);
    } else if (item.category === "pasta") {
      setPastaItem(item);
    } else if (CATEGORIES_WITH_ADDONS.includes(item.category)) {
      setAddonItem(item);
    } else {
      addItem(item);
    }
  };

  if (!activeCategory) {
    return (
      <CategoryLanding
        tableNumber={tableNumber}
        isValidTable={isValidTable}
        isTakeaway={isTakeaway}
        orderNum={orderNum}
        onSelect={(id) => { setActiveCategory(id); window.scrollTo(0, 0); }}
      />
    );
  }

  const cat = ALL_CATEGORIES.find(c => c.id === activeCategory)!;

  return (
    <main
      className="min-h-screen"
      style={{ background: `linear-gradient(160deg, #F5E6CC 0%, #EDD5A8 100%)` }}
    >
      {/* Ambient orb */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[250px] rounded-full opacity-25"
             style={{ background: `radial-gradient(ellipse, #C4511A20 0%, transparent 65%)`, filter: "blur(60px)" }} />
      </div>

      {/* ── STICKY HEADER ── */}
      <header className="sticky top-0 z-20 px-4 py-3"
        style={{
          background: `#F5E6CCF5`,
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${BROWN.border}50`,
          borderLeft: `1px solid ${BROWN.border}50`,
          borderRight: `1px solid ${BROWN.border}50`,
          maxWidth: "576px", margin: "0 auto", width: "100%",
        }}>
        <div className="flex items-center justify-between gap-3">
          {/* Back button */}
          <button onClick={() => { setActiveCategory(null); window.scrollTo(0,0); }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl transition-colors"
            style={{ background: `#EDD5A8`, border: `1px solid ${BROWN.border}` }}>
            <span style={{ color: BROWN.beige }} className="text-sm">←</span>
            <span style={{ color: BROWN.muted }} className="text-[11px] font-semibold">Menu</span>
          </button>

          {/* Category title */}
          <div className="flex items-center gap-2">
            <span className="text-xl">{cat.icon}</span>
            <span className="text-base font-black" style={{ color: BROWN.beige }}>{cat.label}</span>
          </div>

          {/* Table badge */}
          {isValidTable && (
            <div className="px-3 py-1.5 rounded-xl"
                 style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})` }}>
              <span className="text-xs font-black" style={{ color: BROWN.bgDeep }}>
                {isTakeaway ? `🥡 Takeaway` : `T${tableNumber}`}
              </span>
            </div>
          )}
          {!isValidTable && <div className="w-16" />}
        </div>
      </header>

      {/* ── CATEGORY CONTENT ── */}
      <div className="relative z-10 max-w-xl mx-auto px-4 pt-6 pb-20"
           style={{ borderLeft: `1px solid ${BROWN.border}50`, borderRight: `1px solid ${BROWN.border}50` }}>
        <CategorySection id={activeCategory} BROWN={BROWN} addItem={handleAddItem} unavailable={unavailable} />
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-6 max-w-xl mx-auto"
              style={{ borderTop: `1px solid ${BROWN.border}50` }}>
        <p className="text-[10px] tracking-[0.4em] uppercase font-semibold" style={{ color: BROWN.muted }}>
          Koko Cafe &amp; Bakers ☕
        </p>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer tableNumber={tableNumber} isValidTable={isValidTable} isTakeaway={isTakeaway} orderNum={orderNum} customerName={customerName} customerPhone={customerPhone} />

      {/* Flavour picker modal */}
      {flavourItem && (
        <FlavourPicker
          itemName={flavourItem.name}
          itemPrice={flavourItem.price}
          category={flavourItem.category}
          onConfirm={(name, price, _addons) => addItem({ name, price, category: flavourItem.category })}
          onClose={() => setFlavourItem(null)}
        />
      )}

      {pastaItem && (
        <PastaPicker
          itemName={pastaItem.name}
          itemPrice={pastaItem.price}
          category={pastaItem.category}
          onConfirm={(name, price) => addItem({ name, price, category: pastaItem.category })}
          onClose={() => setPastaItem(null)}
        />
      )}

      {addonItem && (
        <AddOnPicker
          itemName={addonItem.name}
          itemPrice={addonItem.price}
          category={addonItem.category}
          onConfirm={(name, price) => addItem({ name, price, category: addonItem.category })}
          onClose={() => setAddonItem(null)}
        />
      )}
    </main>
  );
}

// ── CATEGORY SECTION — renders only the selected category ──
function CategorySection({ id, BROWN, addItem, unavailable }: { id: string; BROWN: Record<string, string>; addItem: (item: { name: string; price: number | null; category: string }) => void; unavailable: Set<string> }) {

  // ── HOT COFFEE / CAFE FRAPPE / MATCHA / ICE TEA ──
  const drinkCat = menuCategories.find((c: import("@/app/_lib/menuData").MenuCategory) => c.id === id);
  if (drinkCat) {
    return (
      <div className="space-y-4">
        {drinkCat.items.map((item: import("@/app/_lib/menuData").MenuItem) => (
          <DrinkSimpleCard key={item.name} name={item.name} description={item.description} price={item.price} image={item.image} BROWN={BROWN} onAdd={unavailable.has(`${id}::${item.name}`) ? undefined : () => addItem({ name: item.name, price: item.price, category: id })} soldOut={unavailable.has(`${id}::${item.name}`)} />
        ))}
        {drinkCat.flavourNote && (
          <div className="mt-4 rounded-xl p-4" style={{ background: '#FFF8F0', border: `1px solid ${BROWN.border}50` }}>
            <div className="flex items-center gap-3 mb-3">
              <span style={{ color: BROWN.beige }}>✦</span>
              <p className="text-[10px] font-black tracking-[0.3em] uppercase" style={{ color: BROWN.beige }}>Flavour Shots</p>
              <div className="inline-block ml-1">
                <span className="text-base font-black" style={{ color: BROWN.beige }}>+₹20</span>
                <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, transparent)` }} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {flavours.map((f: string) => (
                <div key={f} className="px-3 py-1 rounded-lg" style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})` }}>
                  <span className="font-bold text-xs tracking-wide" style={{ color: BROWN.bgDeep }}>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── CHAI ──
  if (id === "chai") return (
    <div className="space-y-4">
      {chais.map((c: import("@/app/_lib/menuData").ChaiItem) => (
        <div key={c.name} className="relative overflow-hidden rounded-2xl"
             style={{ background: '#FFF8F0', border: `1px solid ${BROWN.border}80`, boxShadow: `0 2px 12px rgba(196,81,26,0.15)` }}>
          <div className="flex">
            <div className="relative w-36 h-44 shrink-0 overflow-hidden rounded-l-2xl">
              <Image src={c.image} alt={c.name} fill className="object-cover scale-105 hover:scale-110 transition-transform duration-700" sizes="144px" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to right, transparent 40%, rgba(245,230,204,0.6) 100%)` }} />
            </div>
            <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
              <div>
                <div className="inline-block px-3 py-1.5 rounded-lg mb-2"
                     style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, boxShadow: "0 2px 8px rgba(139,37,0,0.2)" }}>
                  <h3 className="font-black text-sm leading-none tracking-wide" style={{ color: BROWN.bgDeep }}>{c.name}</h3>
                </div>
                <p className="text-xs leading-relaxed mt-1" style={{ color: BROWN.text }}>{c.description}</p>
              </div>
              <div className="mt-3 inline-block">
                <span className="text-2xl font-black tracking-tight" style={{ color: BROWN.beige }}>₹{c.price}</span>
                <span className="text-xs font-semibold ml-1" style={{ color: BROWN.muted }}>(2 cups)</span>
                <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, ${BROWN.beigeAlt}80, transparent)` }} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // ── MOCKTAILS ──
  if (id === "mocktails") return (
    <div className="space-y-4">
      {[...mocktails].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((item: import("@/app/_lib/menuData").MocktailItem) => (
        <DrinkSimpleCard key={item.name} name={item.name} description={item.description} price={item.price} image={item.image} BROWN={BROWN} onAdd={unavailable.has(`${id}::${item.name}`) ? undefined : () => addItem({ name: item.name, price: item.price, category: id })} soldOut={unavailable.has(`${id}::${item.name}`)} />
      ))}
    </div>
  );

  // ── SHAKES ──
  if (id === "shakes") return (
    <div className="space-y-4">
      {[...shakes].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((item: import("@/app/_lib/menuData").ShakeItem) => (
        <DrinkSimpleCard key={item.name} name={item.name} description={item.description} price={item.price} image={item.image} BROWN={BROWN} onAdd={unavailable.has(`${id}::${item.name}`) ? undefined : () => addItem({ name: item.name, price: item.price, category: id })} soldOut={unavailable.has(`${id}::${item.name}`)} />
      ))}
    </div>
  );

  // ── WRAPS ──
  if (id === "wraps") return (
    <div>
      <div className="flex items-center gap-4 mb-4 px-1">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: BROWN.beige }} /><span className="text-xs font-semibold" style={{ color: BROWN.text }}>Regular</span></div>
        <div className="w-px h-4" style={{ background: BROWN.border }} />
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: BROWN.beige }} /><span className="text-xs font-semibold" style={{ color: BROWN.text }}>Jumbo</span></div>
      </div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}>
        <span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg
      </p>
      <div className="space-y-4 mb-6">{[...wraps].filter((w: {isVeg:boolean}) => w.isVeg).sort((a, b) => (a.regular ?? 0) - (b.regular ?? 0)).map((wrap: import("@/app/_lib/menuData").WrapItem) => <WrapCard key={wrap.name} wrap={wrap} BROWN={BROWN} onAdd={(name, price) => addItem({ name, price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}>
        <span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg
      </p>
      <div className="space-y-4">{[...wraps].filter((w: {isVeg:boolean}) => !w.isVeg).sort((a, b) => (a.regular ?? 0) - (b.regular ?? 0)).map((wrap: import("@/app/_lib/menuData").WrapItem) => <WrapCard key={wrap.name} wrap={wrap} BROWN={BROWN} onAdd={(name, price) => addItem({ name, price, category: id })} />)}</div>
    </div>
  );

  // ── SUBS ──
  if (id === "subs") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...subs].filter((s: {isVeg:boolean}) => s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((sub: import("@/app/_lib/menuData").SubItem) => <SubCard key={sub.name} sub={sub} BROWN={BROWN} onAdd={() => addItem({ name: sub.name, price: sub.price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...subs].filter((s: {isVeg:boolean}) => !s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((sub: import("@/app/_lib/menuData").SubItem) => <SubCard key={sub.name} sub={sub} BROWN={BROWN} onAdd={() => addItem({ name: sub.name, price: sub.price, category: id })} />)}</div>
    </div>
  );

  // ── PIZZAS ──
  if (id === "pizzas") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...pizzas].filter((p: {isVeg:boolean}) => p.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((p: import("@/app/_lib/menuData").PizzaItem) => <VegNonVegCard key={p.name} name={p.name} description={p.description} price={p.price} image={p.image} isVeg={p.isVeg} BROWN={BROWN} onAdd={unavailable.has(`pasta::${p.name}`) ? undefined : () => addItem({ name: p.name, price: p.price, category: id })} soldOut={unavailable.has(`pasta::${p.name}`)} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...pizzas].filter((p: {isVeg:boolean}) => !p.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((p: import("@/app/_lib/menuData").PizzaItem) => <VegNonVegCard key={p.name} name={p.name} description={p.description} price={p.price} image={p.image} isVeg={p.isVeg} BROWN={BROWN} onAdd={unavailable.has(`pasta::${p.name}`) ? undefined : () => addItem({ name: p.name, price: p.price, category: id })} soldOut={unavailable.has(`pasta::${p.name}`)} />)}</div>
    </div>
  );

  // ── BURGERS ──
  if (id === "burgers") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...burgers].filter((b: {isVeg:boolean}) => b.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((b: import("@/app/_lib/menuData").BurgerItem) => <VegNonVegCard key={b.name} name={b.name} description={b.description} price={b.price} image={b.image} isVeg={b.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: b.name, price: b.price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...burgers].filter((b: {isVeg:boolean}) => !b.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((b: import("@/app/_lib/menuData").BurgerItem) => <VegNonVegCard key={b.name} name={b.name} description={b.description} price={b.price} image={b.image} isVeg={b.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: b.name, price: b.price, category: id })} />)}</div>
    </div>
  );

  // ── SALADS ──
  if (id === "salads") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...salads].filter((s: {isVeg:boolean}) => s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SaladItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...salads].filter((s: {isVeg:boolean}) => !s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SaladItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
    </div>
  );

  // ── SANDWICHES ──
  if (id === "sandwiches") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...sandwiches].filter((s: {isVeg:boolean}) => s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SandwichItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...sandwiches].filter((s: {isVeg:boolean}) => !s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SandwichItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
    </div>
  );

  // ── PASTA ──
  if (id === "pasta") return (
    <div>
      <div className="space-y-4">
        {[...pastas].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((p: import("@/app/_lib/menuData").PastaItem) => (
          <DrinkSimpleCard key={p.name} name={p.name} description={p.description} price={p.price} image={p.image} BROWN={BROWN} onAdd={unavailable.has(`pasta::${p.name}`) ? undefined : () => addItem({ name: p.name, price: p.price, category: id })} soldOut={unavailable.has(`pasta::${p.name}`)} />
        ))}
      </div>
    </div>
  );

  // ── SIDES ──
  if (id === "sides") return (
    <div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-green-500" />Veg</p>
      <div className="space-y-4 mb-6">{[...sides].filter((s: {isVeg:boolean}) => s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SideItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
      <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-3 flex items-center gap-2" style={{ color: BROWN.beige }}><span className="inline-block w-3 h-3 rounded-sm border-2 border-red-500" />Non-Veg</p>
      <div className="space-y-4">{[...sides].filter((s: {isVeg:boolean}) => !s.isVeg).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((s: import("@/app/_lib/menuData").SideItem) => <VegNonVegCard key={s.name} name={s.name} description={s.description} price={s.price} image={s.image} isVeg={s.isVeg} BROWN={BROWN} onAdd={() => addItem({ name: s.name, price: s.price, category: id })} />)}</div>
    </div>
  );

  // ── DESSERTS ──
  if (id === "desserts") return (
    <div className="space-y-4">
      {[...desserts].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).map((d: import("@/app/_lib/menuData").DessertItem) => (
        <DrinkSimpleCard key={d.name} name={d.name} description={d.description} price={d.price} image={d.image} BROWN={BROWN} onAdd={unavailable.has(`desserts::${d.name}`) ? undefined : () => addItem({ name: d.name, price: d.price, category: id })} soldOut={unavailable.has(`desserts::${d.name}`)} />
      ))}
    </div>
  );

  return null;
}

// ── WRAP CARD COMPONENT ──
function WrapCard({ wrap, BROWN, onAdd }: { wrap: import("@/app/_lib/menuData").WrapItem; BROWN: Record<string, string>; onAdd?: (size: string, price: number) => void }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: '#FFF8F0',
        border: `1px solid ${BROWN.border}80`,
        boxShadow: `0 2px 12px rgba(196,81,26,0.15), 0 1px 4px rgba(139,37,0,0.1)`,
      }}
    >
      <div className="flex">
        {/* Image */}
        <div className="relative w-36 h-44 shrink-0 overflow-hidden rounded-l-2xl">
          <Image
            src={wrap.image}
            alt={wrap.name}
            fill
            className="object-cover scale-105 hover:scale-110 transition-transform duration-700"
            sizes="144px"
          />
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(to right, transparent 40%, rgba(245,230,204,0.6) 100%)` }}
          />
          {/* Veg/Non-veg dot */}
          <div
            className="absolute top-2 left-2 w-5 h-5 rounded-sm flex items-center justify-center"
            style={{ background: '#EDD5A8', border: `2px solid ${wrap.isVeg ? "#22c55e" : "#ef4444"}` }}
          >
            <div className={`w-2.5 h-2.5 rounded-full ${wrap.isVeg ? "bg-green-500" : "bg-red-500"}`} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            {/* Name in beige box */}
            <div
              className="inline-block px-3 py-1.5 rounded-lg mb-2"
              style={{
                background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`,
                boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
              }}
            >
              <h3 className="font-black text-sm leading-none tracking-wide" style={{ color: BROWN.bgDeep }}>
                {wrap.name}
              </h3>
            </div>
            <p className="text-xs leading-relaxed line-clamp-2 mt-1" style={{ color: BROWN.text }}>
              {wrap.description}
            </p>
          </div>

          {/* Two size prices + Add buttons */}
          <div className="mt-3 flex items-end gap-3">
            {/* Regular */}
            <div className="flex-1">
              <p className="text-[10px] font-semibold tracking-wide uppercase mb-0.5" style={{ color: BROWN.muted }}>Regular</p>
              {wrap.regular !== null ? (
                <button onClick={() => onAdd && onAdd(`${wrap.name} (Regular)`, wrap.regular!)}
                  className="inline-flex items-center gap-1.5 transition-transform active:scale-95">
                  <div className="inline-block">
                    <span className="text-lg font-black" style={{ color: BROWN.beige }}>₹{wrap.regular}</span>
                    <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, transparent)` }} />
                  </div>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center font-black text-sm"
                        style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>+</span>
                </button>
              ) : <span className="text-xs italic" style={{ color: BROWN.muted }}>—</span>}
            </div>
            <div className="w-px h-8 mb-1" style={{ background: `${BROWN.border}60` }} />
            {/* Jumbo */}
            <div className="flex-1">
              <p className="text-[10px] font-semibold tracking-wide uppercase mb-0.5" style={{ color: BROWN.muted }}>Jumbo</p>
              {wrap.jumbo !== null ? (
                <button onClick={() => onAdd && onAdd(`${wrap.name} (Jumbo)`, wrap.jumbo!)}
                  className="inline-flex items-center gap-1.5 transition-transform active:scale-95">
                  <div className="inline-block">
                    <span className="text-lg font-black" style={{ color: BROWN.beige }}>₹{wrap.jumbo}</span>
                    <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, transparent)` }} />
                  </div>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center font-black text-sm"
                        style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>+</span>
                </button>
              ) : <span className="text-xs italic" style={{ color: BROWN.muted }}>—</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom shine */}
      <div className="absolute bottom-0 left-4 right-4 h-px"
           style={{ background: `linear-gradient(to right, transparent, ${BROWN.border}80, transparent)` }} />
    </div>
  );
}

// ── SUB CARD COMPONENT ──
function SubCard({ sub, BROWN, onAdd }: { sub: import("@/app/_lib/menuData").SubItem; BROWN: Record<string, string>; onAdd?: () => void }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: '#FFF8F0',
        border: `1px solid ${BROWN.border}80`,
        boxShadow: `0 2px 12px rgba(196,81,26,0.15), 0 1px 4px rgba(139,37,0,0.1)`,
      }}
    >
      <div className="flex">
        {/* Image */}
        <div className="relative w-36 h-44 shrink-0 overflow-hidden rounded-l-2xl">
          <Image
            src={sub.image}
            alt={sub.name}
            fill
            className="object-cover scale-105 hover:scale-110 transition-transform duration-700"
            sizes="144px"
          />
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(to right, transparent 40%, rgba(245,230,204,0.6) 100%)` }}
          />
          {/* Veg/Non-veg dot */}
          <div
            className="absolute top-2 left-2 w-5 h-5 rounded-sm flex items-center justify-center"
            style={{ background: '#EDD5A8', border: `2px solid ${sub.isVeg ? "#22c55e" : "#ef4444"}` }}
          >
            <div className={`w-2.5 h-2.5 rounded-full ${sub.isVeg ? "bg-green-500" : "bg-red-500"}`} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            {/* Name in beige box */}
            <div
              className="inline-block px-3 py-1.5 rounded-lg mb-2"
              style={{
                background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`,
                boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
              }}
            >
              <h3 className="font-black text-sm leading-none tracking-wide" style={{ color: BROWN.bgDeep }}>
                {sub.name}
              </h3>
            </div>
            <p className="text-xs leading-relaxed line-clamp-2 mt-1" style={{ color: BROWN.text }}>
              {sub.description}
            </p>
          </div>

          {/* Price with beige underline */}
          <div className="mt-3 flex items-end justify-between">
            {sub.price !== null ? (
              <div className="inline-block">
                <span className="text-2xl font-black tracking-tight" style={{ color: BROWN.beige }}>₹{sub.price}</span>
                <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, ${BROWN.beigeAlt}80, transparent)` }} />
              </div>
            ) : (
              <span className="text-xs italic" style={{ color: BROWN.muted }}>Price on request</span>
            )}
            {onAdd && (
              <button onClick={onAdd}
                className="w-8 h-8 rounded-full flex items-center justify-center font-black text-lg transition-transform active:scale-90"
                style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>+</button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom shine */}
      <div className="absolute bottom-0 left-4 right-4 h-px"
           style={{ background: `linear-gradient(to right, transparent, ${BROWN.border}80, transparent)` }} />
    </div>
  );
}

// ── SIMPLE DRINK CARD (Mocktails & Shakes) ──
function DrinkSimpleCard({ name, description, price, image, BROWN, onAdd, soldOut }: {
  name: string;
  description: string;
  price: number | null;
  image: string;
  BROWN: Record<string, string>;
  onAdd?: () => void;
  soldOut?: boolean;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: '#FFF8F0',
        border: `1px solid ${BROWN.border}80`,
        boxShadow: `0 2px 12px rgba(196,81,26,0.15), 0 1px 4px rgba(139,37,0,0.1)`,
      }}
    >
      <div className="flex">
        <div className="relative w-36 h-44 shrink-0 overflow-hidden rounded-l-2xl">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover scale-105 hover:scale-110 transition-transform duration-700"
            sizes="144px"
          />
          <div className="absolute inset-0"
               style={{ background: `linear-gradient(to right, transparent 40%, rgba(245,230,204,0.6) 100%)` }} />
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            <div className="inline-block px-3 py-1.5 rounded-lg mb-2"
                 style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, boxShadow: "0 2px 8px rgba(139,37,0,0.2)" }}>
              <h3 className="font-black text-sm leading-none tracking-wide" style={{ color: BROWN.bgDeep }}>{name}</h3>
            </div>
            <p className="text-xs leading-relaxed line-clamp-2 mt-1" style={{ color: BROWN.text }}>{description}</p>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div className="inline-block">
              {soldOut ? (
                <span className="text-sm font-black px-3 py-1 rounded-lg" style={{ background: "#FEE2E2", color: "#DC2626" }}>
                  ❌ Sold Out
                </span>
              ) : price !== null ? (
                <>
                  <span className="text-2xl font-black tracking-tight" style={{ color: BROWN.beige }}>₹{price}</span>
                  <div className="h-[2px] rounded-full mt-0.5"
                       style={{ background: `linear-gradient(to right, ${BROWN.beige}, ${BROWN.beigeAlt}80, transparent)` }} />
                </>
              ) : (
                <span className="text-xs italic" style={{ color: BROWN.muted }}>Price on request</span>
              )}
            </div>
            {onAdd && !soldOut && (
              <button onClick={onAdd}
                className="w-8 h-8 rounded-full flex items-center justify-center font-black text-lg transition-transform active:scale-90"
                style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>
                +
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-4 right-4 h-px"
           style={{ background: `linear-gradient(to right, transparent, ${BROWN.border}80, transparent)` }} />
    </div>
  );
}

// ── VEG/NON-VEG CARD (Pizzas & Burgers) ──
function VegNonVegCard({ name, description, price, image, isVeg, BROWN, onAdd, soldOut }: {
  name: string; description: string; price: number; image: string; isVeg: boolean; BROWN: Record<string, string>; onAdd?: () => void; soldOut?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl"
         style={{ background: '#FFF8F0', border: `1px solid ${BROWN.border}80`, boxShadow: `0 2px 12px rgba(196,81,26,0.15), 0 1px 4px rgba(139,37,0,0.1)` }}>
      <div className="flex">
        <div className="relative w-36 h-44 shrink-0 overflow-hidden rounded-l-2xl">
          <Image src={image} alt={name} fill className="object-cover scale-105 hover:scale-110 transition-transform duration-700" sizes="144px" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to right, transparent 40%, rgba(245,230,204,0.6) 100%)` }} />
          <div className="absolute top-2 left-2 w-5 h-5 rounded-sm flex items-center justify-center"
               style={{ background: '#EDD5A8', border: `2px solid ${isVeg ? "#22c55e" : "#ef4444"}` }}>
            <div className={`w-2.5 h-2.5 rounded-full ${isVeg ? "bg-green-500" : "bg-red-500"}`} />
          </div>
        </div>
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            <div className="inline-block px-3 py-1.5 rounded-lg mb-2"
                 style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, boxShadow: "0 2px 8px rgba(139,37,0,0.2)" }}>
              <h3 className="font-black text-sm leading-none tracking-wide" style={{ color: BROWN.bgDeep }}>{name}</h3>
            </div>
            <p className="text-xs leading-relaxed line-clamp-2 mt-1" style={{ color: BROWN.text }}>{description}</p>
          </div>
          <div className="mt-3 flex items-end justify-between">
            {soldOut ? (
              <span className="text-sm font-black px-3 py-1 rounded-lg" style={{ background: "#FEE2E2", color: "#DC2626" }}>
                ❌ Sold Out
              </span>
            ) : (
              <div className="inline-block">
                <span className="text-2xl font-black tracking-tight" style={{ color: BROWN.beige }}>₹{price}</span>
                <div className="h-[2px] rounded-full mt-0.5" style={{ background: `linear-gradient(to right, ${BROWN.beige}, ${BROWN.beigeAlt}80, transparent)` }} />
              </div>
            )}
            {onAdd && !soldOut && (
              <button onClick={onAdd}
                className="w-8 h-8 rounded-full flex items-center justify-center font-black text-lg transition-transform active:scale-90"
                style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: BROWN.bgDeep }}>
                +
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-4 right-4 h-px" style={{ background: `linear-gradient(to right, transparent, ${BROWN.border}80, transparent)` }} />
    </div>
  );
}
