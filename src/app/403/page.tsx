
import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-700">
          <ShieldAlert size={32} />
        </div>

        <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-emerald-700">
          ACCESS RESTRICTED
        </p>

        <h1 className="mb-4 font-heading text-6xl font-bold text-emerald-950">
          403
        </h1>

        <h2 className="mb-3 text-xl font-semibold text-emerald-950">
          You don't have permission.
        </h2>

        <p className="mb-8 text-sm leading-7 text-gray-500">
          Your account does not have the required access
          privileges to view this page.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md bg-emerald-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          <ArrowLeft size={16} />
          Return home
        </Link>
      </div>
    </section>
  );
}
