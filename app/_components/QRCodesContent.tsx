"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCodeCard from "@/app/_components/QRCodeCard";

const TOTAL_TABLES = 8;

export default function QRCodesContent() {
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  return (
    <main className="min-h-screen px-4 py-10" style={{ background: "linear-gradient(160deg, #F5E6CC 0%, #EDD5A8 100%)" }}>
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: "#8B2500" }}>Table QR Codes</h1>
          <p className="mt-1 text-sm" style={{ color: "#C4511A" }}>
            Print each QR code and place it on the corresponding table.
          </p>
        </div>
        <Link href="/" className="text-sm font-semibold transition-colors" style={{ color: "#8B2500" }}>
          ← Back
        </Link>
      </div>

      {/* QR Grid */}
      <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1).map((table) => (
          <QRCodeCard key={table} tableNumber={table} baseUrl={baseUrl} />
        ))}
      </div>
    </main>
  );
}
