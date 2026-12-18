"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCodeCard from "@/app/_components/QRCodeCard";
import { QRCodeSVG } from "qrcode.react";

const TOTAL_TABLES = 8;
const TOTAL_TAKEAWAY = 2;

function TakeawayQRCard({ number, baseUrl }: { number: number; baseUrl: string }) {
  const menuUrl = `${baseUrl}/menu?type=takeaway&order=${number}`;

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const svgEl = document.getElementById(`qr-takeaway-${number}`);
    const svgContent = svgEl ? svgEl.outerHTML : "";
    printWindow.document.write(`
      <html>
        <head>
          <title>Takeaway ${number} QR Code - Koko Cafe</title>
          <style>
            body { display:flex; flex-direction:column; align-items:center; justify-content:center;
                   min-height:100vh; margin:0; font-family:Arial,sans-serif; background:#F5E6CC; }
            h1 { font-size:28px; margin-bottom:8px; color:#8B2500; }
            p  { font-size:14px; color:#C4511A; margin-bottom:20px; }
            svg { width:200px; height:200px; }
          </style>
        </head>
        <body>
          <h1>Takeaway ${number}</h1>
          <p>Scan to place takeaway order</p>
          ${svgContent}
          <p style="margin-top:16px;font-size:12px;color:#C4511A;">${menuUrl}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="rounded-2xl p-5 flex flex-col items-center gap-3 shadow-md"
         style={{ background: "#FFF8F0", border: "2px solid #8B2500" }}>
      {/* Takeaway badge */}
      <div className="px-3 py-1 rounded-full text-xs font-black tracking-widest uppercase"
           style={{ background: "linear-gradient(135deg, #8B2500, #A63200)", color: "#F5E6CC" }}>
        🥡 Takeaway {number}
      </div>

      <div className="bg-black p-3 rounded-xl" style={{ border: "1px solid #333" }}>
        <QRCodeSVG
          id={`qr-takeaway-${number}`}
          value={menuUrl}
          size={150}
          bgColor="#000000"
          fgColor="#CCCCCC"
          level="M"
        />
      </div>

      <p className="text-xs text-center break-all max-w-[170px]" style={{ color: "#C4511A" }}>
        {menuUrl}
      </p>

      <button onClick={handlePrint}
        className="w-full font-bold py-2 rounded-lg text-sm transition-opacity hover:opacity-80"
        style={{ background: "linear-gradient(135deg, #8B2500, #A63200)", color: "#F5E6CC" }}>
        Print
      </button>
    </div>
  );
}

export default function QRCodesContent() {
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  return (
    <main className="min-h-screen px-4 py-10" style={{ background: "linear-gradient(160deg, #F5E6CC 0%, #EDD5A8 100%)" }}>

      {/* ── TABLE QR CODES ── */}
      <div className="max-w-5xl mx-auto mb-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: "#8B2500" }}>Table QR Codes</h1>
            <p className="mt-1 text-sm" style={{ color: "#C4511A" }}>
              Print and place on each table.
            </p>
          </div>
          <Link href="/" className="text-sm font-semibold" style={{ color: "#8B2500" }}>← Back</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1).map(table => (
            <QRCodeCard key={table} tableNumber={table} baseUrl={baseUrl} />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="max-w-5xl mx-auto mb-10 flex items-center gap-4">
        <div className="flex-1 h-px" style={{ background: "linear-gradient(to right, transparent, #C4511A)" }} />
        <span className="text-xs font-black tracking-widest uppercase px-3" style={{ color: "#8B2500" }}>
          🥡 Takeaway QR Codes
        </span>
        <div className="flex-1 h-px" style={{ background: "linear-gradient(to left, transparent, #C4511A)" }} />
      </div>

      {/* ── TAKEAWAY QR CODES ── */}
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <p className="text-sm" style={{ color: "#C4511A" }}>
            Place these at the counter for walk-in takeaway customers.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-6 max-w-sm">
          {Array.from({ length: TOTAL_TAKEAWAY }, (_, i) => i + 1).map(n => (
            <TakeawayQRCard key={n} number={n} baseUrl={baseUrl} />
          ))}
        </div>
      </div>

    </main>
  );
}
