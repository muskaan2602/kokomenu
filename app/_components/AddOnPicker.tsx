"use client";

import { useState } from "react";

const BROWN = {
  bg: "#F5E6CC", bgDeep: "#EDD5A8",
  border: "#C4511A", beige: "#8B2500", beigeAlt: "#A63200",
  text: "#5C1A00", muted: "#C4511A",
};

export interface AddOnOption {
  label: string;
  price: number;
  emoji?: string;
  multi?: boolean; // can select qty > 1
}

export interface AddOnSection {
  title: string;
  options: AddOnOption[];
  maxSelect?: number; // undefined = unlimited
  required?: boolean;
  type: "single" | "multi"; // single = radio, multi = toggle
}

// ── PER CATEGORY CONFIG ──
export const ADDON_CONFIG: Record<string, AddOnSection[]> = {
  "pizzas": [
    {
      title: "Extra Toppings",
      type: "multi",
      options: [
        { label: "Extra Cheese",   price: 50, emoji: "🧀" },
        { label: "Extra Paneer",   price: 50, emoji: "🧆" },
        { label: "Extra Chicken",  price: 50, emoji: "🍗" },
        { label: "Extra Topping",  price: 30, emoji: "🌶️" },
      ],
    },
  ],
  "wraps": [
    {
      title: "Wrap Type",
      type: "single",
      options: [
        { label: "Multigrain Wrap", price: 0, emoji: "🌾" },
        { label: "Tortilla Wrap",   price: 0, emoji: "🫓" },
      ],
    },
    {
      title: "Add-Ons",
      type: "multi",
      options: [
        { label: "Extra Chicken",      price: 30, emoji: "🍗" },
        { label: "Extra Paneer",       price: 30, emoji: "🧆" },
        { label: "Extra Cheese Slice", price: 30, emoji: "🧀" },
      ],
    },
  ],
  "subs": [
    {
      title: "Add-Ons",
      type: "multi",
      options: [
        { label: "Extra Cheese", price: 20, emoji: "🧀" },
      ],
    },
    {
      title: "Choice of Sauce",
      type: "multi",
      options: [
        { label: "Thousand Island",    price: 0, emoji: "🫙" },
        { label: "Sweet Onion",        price: 0, emoji: "🫙" },
        { label: "Fat Free",           price: 0, emoji: "🫙" },
        { label: "Sweet Chilli",       price: 0, emoji: "🫙" },
        { label: "BBQ",                price: 0, emoji: "🫙" },
        { label: "All Sauce",          price: 0, emoji: "🫙" },
        { label: "Chipotle Southwest", price: 0, emoji: "🫙" },
        { label: "Chef's Choice",      price: 0, emoji: "🫙" },
        { label: "Mayonnaise",         price: 0, emoji: "🫙" },
        { label: "Harissa",            price: 0, emoji: "🫙" },
      ],
    },
  ],
  "salads": [
    {
      title: "Protein Add-Ons",
      type: "multi",
      options: [
        { label: "Extra Chicken", price: 30, emoji: "🍗" },
        { label: "Egg",           price: 20, emoji: "🥚" },
        { label: "Salami",        price: 30, emoji: "🥩" },
      ],
    },
    {
      title: "Choice of Sauce",
      type: "multi",
      options: [
        { label: "Thousand Island",    price: 0, emoji: "🫙" },
        { label: "Sweet Onion",        price: 0, emoji: "🫙" },
        { label: "Fat Free",           price: 0, emoji: "🫙" },
        { label: "Sweet Chilli",       price: 0, emoji: "🫙" },
        { label: "BBQ",                price: 0, emoji: "🫙" },
        { label: "All Sauce",          price: 0, emoji: "🫙" },
        { label: "Chipotle Southwest", price: 0, emoji: "🫙" },
        { label: "Chef's Choice",      price: 0, emoji: "🫙" },
        { label: "Mayonnaise",         price: 0, emoji: "🫙" },
        { label: "Harissa",            price: 0, emoji: "🫙" },
      ],
    },
  ],
};

interface AddOnPickerProps {
  itemName: string;
  itemPrice: number | null;
  category: string;
  onConfirm: (name: string, price: number | null) => void;
  onClose: () => void;
}

export default function AddOnPicker({ itemName, itemPrice, category, onConfirm, onClose }: AddOnPickerProps) {
  const sections = ADDON_CONFIG[category] || [];
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const toggle = (label: string, type: "single" | "multi", sectionOptions: AddOnOption[]) => {
    if (type === "single") {
      // Deselect all in this section then select this one
      const newSelected = { ...selected };
      sectionOptions.forEach(o => { newSelected[o.label] = false; });
      newSelected[label] = !selected[label];
      setSelected(newSelected);
    } else {
      setSelected(prev => ({ ...prev, [label]: !prev[label] }));
    }
  };

  const selectedAddons = Object.entries(selected).filter(([, v]) => v).map(([k]) => k);
  const extraCost = sections.flatMap(s => s.options)
    .filter(o => selected[o.label])
    .reduce((sum, o) => sum + o.price, 0);
  const finalPrice = itemPrice !== null ? itemPrice + extraCost : null;
  const finalName = selectedAddons.length > 0
    ? `${itemName} (${selectedAddons.join(", ")})`
    : itemName;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 max-w-xl w-full mx-auto rounded-t-3xl overflow-y-auto"
           style={{ background: BROWN.bg, border: `1px solid ${BROWN.border}50`, maxHeight: "85vh" }}>

        <div className="flex justify-center pt-3 pb-1 sticky top-0 z-10" style={{ background: BROWN.bg }}>
          <div className="w-10 h-1 rounded-full" style={{ background: BROWN.border }} />
        </div>

        <div className="px-5 pb-8">
          {/* Header */}
          <div className="flex items-start justify-between py-3 mb-4">
            <div>
              <h3 className="text-xl font-black" style={{ color: BROWN.beige }}>{itemName}</h3>
              <p className="text-xs mt-0.5" style={{ color: BROWN.muted }}>Customise your order</p>
            </div>
            <button onClick={onClose} className="text-2xl mt-1" style={{ color: BROWN.muted }}>✕</button>
          </div>

          {/* Add-on sections */}
          {sections.map(section => (
            <div key={section.title} className="mb-5">
              <p className="text-xs font-black tracking-widest uppercase mb-3" style={{ color: BROWN.beige }}>
                ✦ {section.title}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {section.options.map(opt => {
                  const isSelected = !!selected[opt.label];
                  return (
                    <button key={opt.label} onClick={() => toggle(opt.label, section.type, section.options)}
                      className="py-3 rounded-xl font-bold text-sm transition-all active:scale-95 flex flex-col items-center"
                      style={isSelected
                        ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC", boxShadow: `0 2px 8px rgba(139,37,0,0.25)` }
                        : { background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }}>
                      {opt.emoji && <span className="text-xl mb-1">{opt.emoji}</span>}
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="text-[11px] mt-0.5 opacity-80">+₹{opt.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Price summary */}
          {selectedAddons.length > 0 && (
            <div className="rounded-xl p-3 mb-5" style={{ background: BROWN.bgDeep, border: `1px solid ${BROWN.border}30` }}>
              <div className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
                <span>{itemName}</span><span>₹{itemPrice ?? 0}</span>
              </div>
              {sections.flatMap(s => s.options).filter(o => selected[o.label]).map(o => (
                <div key={o.label} className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
                  <span>{o.label}</span><span>+₹{o.price}</span>
                </div>
              ))}
              <div className="flex justify-between font-black mt-2 pt-2"
                   style={{ borderTop: `1px solid ${BROWN.border}30`, color: BROWN.beige }}>
                <span>Total</span><span>₹{finalPrice ?? 0}</span>
              </div>
            </div>
          )}

          {/* Add to cart */}
          <button onClick={() => { onConfirm(finalName, finalPrice); onClose(); }}
            className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95"
            style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }}>
            Add to Cart · ₹{finalPrice ?? 0}
          </button>
        </div>
      </div>
    </div>
  );
}
