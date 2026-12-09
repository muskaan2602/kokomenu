"use client";

import { useState } from "react";

const BROWN = {
  bg: "#F5E6CC", bgDeep: "#EDD5A8", bgMid: "#F0DDB8",
  border: "#C4511A", beige: "#8B2500", beigeAlt: "#A63200",
  text: "#5C1A00", muted: "#C4511A",
};

const FLAVOURS = [
  "Hazelnut", "Caramel", "Irish", "Vanilla",
  "Tiramisu", "Roasted Hazelnut", "Rose", "Cheese Cake",
];

interface FlavourPickerProps {
  itemName: string;
  itemPrice: number | null;
  category: string;
  onConfirm: (name: string, price: number | null) => void;
  onClose: () => void;
}

export default function FlavourPicker({ itemName, itemPrice, category, onConfirm, onClose }: FlavourPickerProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleAdd = () => {
    if (selected) {
      // Add flavour to name and +20 to price
      onConfirm(
        `${itemName} (${selected})`,
        itemPrice !== null ? itemPrice + 20 : null
      );
    } else {
      onConfirm(itemName, itemPrice);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative z-10 max-w-xl w-full mx-auto rounded-t-3xl px-5 pt-4 pb-8"
           style={{ background: BROWN.bg, border: `1px solid ${BROWN.border}50` }}>

        {/* Handle */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full" style={{ background: BROWN.border }} />
        </div>

        {/* Title */}
        <div className="mb-4">
          <h3 className="text-lg font-black" style={{ color: BROWN.beige }}>{itemName}</h3>
          <p className="text-xs mt-0.5" style={{ color: BROWN.muted }}>
            Add a flavour shot? <span className="font-bold">+₹20</span>
          </p>
        </div>

        {/* Flavour grid */}
        <div className="flex flex-wrap gap-2 mb-6">
          {/* No flavour option */}
          <button
            onClick={() => setSelected(null)}
            className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
            style={selected === null
              ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }
              : { background: BROWN.bgDeep, color: BROWN.muted, border: `1px solid ${BROWN.border}50` }
            }>
            No Flavour
          </button>
          {FLAVOURS.map(f => (
            <button
              key={f}
              onClick={() => setSelected(f)}
              className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
              style={selected === f
                ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC", boxShadow: `0 2px 8px rgba(139,37,0,0.3)` }
                : { background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }
              }>
              {f}
            </button>
          ))}
        </div>

        {/* Price summary */}
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="text-sm font-semibold" style={{ color: BROWN.text }}>
            {selected ? `${itemName} + ${selected}` : itemName}
          </span>
          <span className="font-black text-lg" style={{ color: BROWN.beige }}>
            {itemPrice !== null ? `₹${itemPrice + (selected ? 20 : 0)}` : "—"}
          </span>
        </div>

        {/* Add to cart button */}
        <button
          onClick={handleAdd}
          className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95"
          style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }}>
          Add to Cart
        </button>
      </div>
    </div>
  );
}
