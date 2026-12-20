
"use client";

import { Printer } from "lucide-react";

export default function PrintConfirmationButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#176B58] px-6 py-4 font-semibold text-[#176B58] transition hover:bg-[#F0F5F1] print:hidden"
    >
      <Printer size={18} />
      Print Confirmation
    </button>
  );
}
