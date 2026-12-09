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
  "Pistachio", "Popcorn",
];

const MILK_OPTIONS = [
  { label: "Normal Milk", extra: 0 },
  { label: "Oat Milk", extra: 50 },
];

interface FlavourPickerProps {
  itemName: string;
  itemPrice: number | null;
  category: string;
  onConfirm: (name: string, price: number | null, addons: string[]) => void;
  onClose: () => void;
}

export default function FlavourPicker({ itemName, itemPrice, category, onConfirm, onClose }: FlavourPickerProps) {
  const [selectedFlavours, setSelectedFlavours] = useState<string[]>([]);
  const [milk, setMilk] = useState("Normal Milk");
  const [extraShot, setExtraShot] = useState(false);

  const toggleFlavour = (f: string) => {
    setSelectedFlavours(prev => {
      if (prev.includes(f)) return prev.filter(x => x !== f);
      if (prev.length >= 2) return prev; // max 2
      return [...prev, f];
    });
  };

  const milkExtra   = milk === "Oat Milk" ? 50 : 0;
  const shotExtra   = extraShot ? 50 : 0;
  const flavourExtra = selectedFlavours.length * 20;
  const totalExtra  = milkExtra + shotExtra + flavourExtra;
  const finalPrice  = itemPrice !== null ? itemPrice + totalExtra : null;

  const addons: string[] = [...selectedFlavours];
  if (milk !== "Normal Milk") addons.push(milk);
  if (extraShot) addons.push("Extra Shot");

  const finalName = addons.length > 0 ? `${itemName} (${addons.join(", ")})` : itemName;

  const handleAdd = () => {
    onConfirm(finalName, finalPrice, addons);
    onClose();
  };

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
              <p className="text-xs mt-0.5" style={{ color: BROWN.muted }}>Customise your drink</p>
            </div>
            <button onClick={onClose} className="text-2xl mt-1" style={{ color: BROWN.muted }}>✕</button>
          </div>

          {/* ── FLAVOUR SHOTS ── */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black tracking-widest uppercase" style={{ color: BROWN.beige }}>
                ✦ Flavour Shot
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: BROWN.bgDeep, color: BROWN.muted }}>+₹20 each</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: selectedFlavours.length > 0 ? BROWN.beige : BROWN.bgDeep, color: selectedFlavours.length > 0 ? "#F5E6CC" : BROWN.muted }}>
                  {selectedFlavours.length}/2
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {FLAVOURS.map(f => {
                const isSelected = selectedFlavours.includes(f);
                const isDisabled = selectedFlavours.length >= 2 && !isSelected;
                return (
                  <button key={f} onClick={() => toggleFlavour(f)}
                    disabled={isDisabled}
                    className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                    style={isSelected
                      ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC", boxShadow: `0 2px 8px rgba(139,37,0,0.3)` }
                      : { background: BROWN.bgDeep, color: isDisabled ? BROWN.muted : BROWN.text, border: `1px solid ${BROWN.border}50`, opacity: isDisabled ? 0.4 : 1 }
                    }>
                    {f}
                  </button>
                );
              })}
            </div>
            {selectedFlavours.length >= 2 && (
              <p className="text-[11px] mt-1.5 font-semibold" style={{ color: BROWN.muted }}>
                ✓ Max 2 flavours selected
              </p>
            )}
          </div>

          {/* ── MILK TYPE ── */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black tracking-widest uppercase" style={{ color: BROWN.beige }}>✦ Milk Type</p>
            </div>
            <div className="flex gap-2">
              {MILK_OPTIONS.map(m => (
                <button key={m.label} onClick={() => setMilk(m.label)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-center"
                  style={milk === m.label
                    ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }
                    : { background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }}>
                  {m.label}
                  <span className="text-[10px] mt-0.5 opacity-80">{m.extra > 0 ? `+₹${m.extra}` : "Free"}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── EXTRA SHOT ── */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black tracking-widest uppercase" style={{ color: BROWN.beige }}>✦ Extra Coffee Shot</p>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: BROWN.bgDeep, color: BROWN.muted }}>+₹50</span>
            </div>
            <button onClick={() => setExtraShot(!extraShot)}
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
              style={extraShot
                ? { background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }
                : { background: BROWN.bgDeep, color: BROWN.text, border: `1px solid ${BROWN.border}50` }}>
              {extraShot ? "✓ Extra Shot Added" : "+ Add Extra Shot"}
            </button>
          </div>

          {/* ── PRICE SUMMARY ── */}
          <div className="rounded-xl p-3 mb-5" style={{ background: BROWN.bgDeep, border: `1px solid ${BROWN.border}30` }}>
            <div className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
              <span>Base price</span><span>₹{itemPrice ?? 0}</span>
            </div>
            {selectedFlavours.map(f => (
              <div key={f} className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
                <span>{f}</span><span>+₹20</span>
              </div>
            ))}
            {milk === "Oat Milk" && (
              <div className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
                <span>Oat Milk</span><span>+₹50</span>
              </div>
            )}
            {extraShot && (
              <div className="flex justify-between text-xs mb-1" style={{ color: BROWN.muted }}>
                <span>Extra Shot</span><span>+₹50</span>
              </div>
            )}
            <div className="flex justify-between font-black mt-2 pt-2"
                 style={{ borderTop: `1px solid ${BROWN.border}30`, color: BROWN.beige }}>
              <span>Total</span><span>₹{finalPrice ?? 0}</span>
            </div>
          </div>

          {/* ── ADD TO CART ── */}
          <button onClick={handleAdd}
            className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95"
            style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }}>
            Add to Cart · ₹{finalPrice ?? 0}
          </button>
        </div>
      </div>
    </div>
  );
}
