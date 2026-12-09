"use client";

import { useState } from "react";

const BROWN = {
  bg: "#F5E6CC", bgDeep: "#EDD5A8", bgMid: "#F0DDB8",
  border: "#C4511A", beige: "#8B2500", beigeAlt: "#A63200",
  text: "#5C1A00", muted: "#C4511A",
};

const PASTA_TYPES = ["Penne", "Spaghetti"];

interface PastaPickerProps {
  itemName: string;
  itemPrice: number | null;
  category: string;
  onConfirm: (name: string, price: number | null) => void;
  onClose: () => void;
}

export default function PastaPicker({ itemName, itemPrice, onConfirm, onClose }: PastaPickerProps) {
  const [pastaType, setPastaType] = useState<string>("Penne");

  const finalName = `${itemName} (${pastaType})`;

  const handleAdd = () => {
    onConfirm(finalName, itemPrice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 max-w-xl w-full mx-auto rounded-t-3xl px-5 pt-4 pb-8"
           style={{ background: BROWN.bg, border: `1px solid ${BROWN.border}50` }}>

        {/* Handle */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full" style={{ background: BROWN.border }} />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="text-xl font-black" style={{ color: BROWN.beige }}>{itemName}</h3>
            <p className="text-xs mt-0.5" style={{ color: BROWN.muted }}>Choose your pasta type</p>
          </div>
          <button onClick={onClose} className="text-2xl" style={{ color: BROWN.muted }}>✕</button>
        </div>

        {/* Pasta type */}
        <div className="mb-6">
          <p className="text-xs font-black tracking-widest uppercase mb-3" style={{ color: BROWN.beige }}>
            🍝 Pasta Type
          </p>
          <div className="flex gap-3">
            {PASTA_TYPES.map(type => (
              <button key={type} onClick={() => setPastaType(type)}
                className="flex-1 py-4 rounded-xl font-black text-sm transition-all active:scale-95"
                style={pastaType === type
                  ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC", boxShadow: `0 2px 12px rgba(139,37,0,0.25)` }
                  : { background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Price summary */}
        <div className="rounded-xl p-3 mb-5" style={{ background: BROWN.bgDeep, border: `1px solid ${BROWN.border}30` }}>
          <div className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
            <span>{itemName}</span>
            <span>₹{itemPrice ?? 0}</span>
          </div>
          <div className="flex justify-between text-xs" style={{ color: BROWN.muted }}>
            <span>Pasta type</span>
            <span>{pastaType}</span>
          </div>
          <div className="flex justify-between font-black mt-2 pt-2"
               style={{ borderTop: `1px solid ${BROWN.border}30`, color: BROWN.beige }}>
            <span>Total</span>
            <span>₹{itemPrice ?? 0}</span>
          </div>
        </div>

        {/* Add to cart */}
        <button onClick={handleAdd}
          className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95"
          style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }}>
          Add to Cart · ₹{itemPrice ?? 0}
        </button>
      </div>
    </div>
  );
}
