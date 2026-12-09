"use client";

import { QRCodeSVG } from "qrcode.react";

interface QRCodeCardProps {
  tableNumber: number;
  baseUrl: string;
}

export default function QRCodeCard({ tableNumber, baseUrl }: QRCodeCardProps) {
  const menuUrl = `${baseUrl}/menu?table=${tableNumber}`;

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const svgElement = document.getElementById(`qr-table-${tableNumber}`);
    const svgContent = svgElement ? svgElement.outerHTML : "";

    printWindow.document.write(`
      <html>
        <head>
          <title>Table ${tableNumber} QR Code - Koko Cafe</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              font-family: Arial, sans-serif;
              background: #F5E6CC;
            }
            h1 { font-size: 28px; margin-bottom: 8px; color: #8B2500; }
            p { font-size: 14px; color: #C4511A; margin-bottom: 20px; }
            svg { width: 200px; height: 200px; }
          </style>
        </head>
        <body>
          <h1>Table ${tableNumber}</h1>
          <p>Scan to view menu</p>
          ${svgContent}
          <p style="margin-top:16px; font-size:12px; color:#C4511A;">${menuUrl}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="rounded-2xl p-5 flex flex-col items-center gap-3 shadow-md"
         style={{ background: "#FFF8F0", border: "1px solid #C4511A" }}>
      <div className="font-black text-lg tracking-wide" style={{ color: "#8B2500" }}>
        Table {tableNumber}
      </div>

      <div className="bg-white p-3 rounded-xl" style={{ border: "1px solid #EDD5A8" }}>
        <QRCodeSVG
          id={`qr-table-${tableNumber}`}
          value={menuUrl}
          size={150}
          bgColor="#ffffff"
          fgColor="#8B2500"
          level="M"
        />
      </div>

      <p className="text-xs text-center break-all max-w-[170px]" style={{ color: "#C4511A" }}>
        {menuUrl}
      </p>

      <button
        onClick={handlePrint}
        className="w-full font-bold py-2 rounded-lg text-sm transition-opacity hover:opacity-80"
        style={{ background: "linear-gradient(135deg, #8B2500, #A63200)", color: "#F5E6CC" }}
      >
        Print
      </button>
    </div>
  );
}
