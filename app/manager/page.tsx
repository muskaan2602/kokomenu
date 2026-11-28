import { Suspense } from "react";
import ManagerContent from "@/app/_components/ManagerContent";

export default function ManagerPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#1A0D05" }}>
        <p style={{ color: "#F0DDB8" }}>Loading...</p>
      </div>
    }>
      <ManagerContent />
    </Suspense>
  );
}
