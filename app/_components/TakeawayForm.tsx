"use client";

import { useState } from "react";

const BROWN = {
  bg: "#F5E6CC", bgDeep: "#EDD5A8",
  border: "#C4511A", beige: "#8B2500", beigeAlt: "#A63200",
  text: "#5C1A00", muted: "#C4511A",
};

interface TakeawayFormProps {
  orderNum: string;
  onConfirm: (name: string, phone: string) => void;
}

export default function TakeawayForm({ orderNum, onConfirm }: TakeawayFormProps) {
  const [name, setName]   = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const validate = () => {
    const e: { name?: string; phone?: string } = {};
    if (!name.trim()) e.name = "Please enter your name";
    if (!phone.trim()) e.phone = "Please enter your phone number";
    else if (!/^\d{10}$/.test(phone.trim())) e.phone = "Enter a valid 10-digit number";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onConfirm(name.trim(), phone.trim());
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4"
          style={{ background: `linear-gradient(160deg, ${BROWN.bg}, ${BROWN.bgDeep})` }}>
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🥡</div>
          <h1 className="text-3xl font-black" style={{ color: BROWN.beige }}>Takeaway Order</h1>
          <p className="text-sm mt-1" style={{ color: BROWN.muted }}>Order #{orderNum} · Please enter your details</p>
        </div>

        {/* Form */}
        <div className="rounded-2xl p-6 shadow-sm space-y-4"
             style={{ background: "#FFF8F0", border: `1px solid ${BROWN.border}30` }}>

          {/* Name */}
          <div>
            <label className="text-sm font-black tracking-wide mb-1.5 block" style={{ color: BROWN.beige }}>
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: undefined })); }}
              placeholder="e.g. Priya Sharma"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{
                background: BROWN.bg,
                border: `1px solid ${errors.name ? "#ef4444" : BROWN.border}50`,
                color: BROWN.text,
              }}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="text-sm font-black tracking-wide mb-1.5 block" style={{ color: BROWN.beige }}>
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => { setPhone(e.target.value); setErrors(p => ({ ...p, phone: undefined })); }}
              placeholder="10-digit mobile number"
              maxLength={10}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{
                background: BROWN.bg,
                border: `1px solid ${errors.phone ? "#ef4444" : BROWN.border}50`,
                color: BROWN.text,
              }}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            className="w-full py-4 rounded-2xl font-black text-base tracking-wide transition-all active:scale-95 mt-2"
            style={{ background: `linear-gradient(135deg, ${BROWN.beige}, ${BROWN.beigeAlt})`, color: "#F5E6CC" }}>
            Continue to Menu →
          </button>
        </div>

        <p className="text-center text-xs mt-4" style={{ color: BROWN.muted }}>
          Your details are only used to identify your takeaway order.
        </p>
      </div>
    </main>
  );
}
