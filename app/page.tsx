import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center"
          style={{ background: "linear-gradient(160deg, #F5E6CC 0%, #EDD5A8 100%)" }}>
      <div className="text-center px-6">
        <h1 className="text-5xl font-bold mb-3 tracking-wide" style={{ color: "#8B2500" }}>
          KokoMenu
        </h1>
        <p className="text-lg mb-10" style={{ color: "#C4511A" }}>
          Cafe QR Ordering System
        </p>
        <Link
          href="/qr-codes"
          className="inline-block font-semibold px-8 py-3 rounded-full text-base transition-opacity hover:opacity-80"
          style={{ background: "linear-gradient(135deg, #8B2500, #A63200)", color: "#F5E6CC" }}
        >
          View Table QR Codes
        </Link>
      </div>
    </main>
  );
}
