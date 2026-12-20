
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  XCircle,
  MapPin,
  CalendarDays,
  BedDouble,
  CreditCard,
  Ticket,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import { requireRole } from "@/lib/auth/authorization";
import { getBookingById } from "@/lib/data/bookings";
import PrintConfirmationButton from "@/components/bookings/print-confirmation-button";

interface ConfirmationPageProps {
  params: Promise<{
    bookingId: string;
  }>;
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export default function ConfirmationPage({
  params,
}: ConfirmationPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F7F4]">
          <div className="flex items-center gap-3 text-[#176B58]">
            <LoaderCircle size={24} className="animate-spin" />
            <span className="font-semibold">
              Loading your booking confirmation...
            </span>
          </div>
        </main>
      }
    >
      <ConfirmationContent params={params} />
    </Suspense>
  );
}

async function ConfirmationContent({
  params,
}: ConfirmationPageProps) {
  const user = await requireRole("traveller");
  const { bookingId } = await params;

  const booking = await getBookingById(bookingId);

  if (!booking || booking.userId !== user.id) {
    notFound();
  }

  const isPaid = booking.status === "paid";
  const isPending = booking.status === "pending";
  const hotels = booking.hotels ?? [];

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-4 py-12 md:px-6">
      <div className="mx-auto max-w-3xl">

        <section className="text-center">
          <div
            className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
              isPaid
                ? "bg-[#E5F3E9] text-[#176B58]"
                : isPending
                  ? "bg-amber-50 text-amber-600"
                  : "bg-red-50 text-red-600"
            }`}
          >
            {isPaid ? (
              <CheckCircle2 size={42} />
            ) : isPending ? (
              <Clock3 size={42} />
            ) : (
              <XCircle size={42} />
            )}
          </div>

          <p className="mt-6 text-xs font-bold tracking-[0.25em] text-[#176B58]">
            GRANDWAY BOOKING UPDATE
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103C34] md:text-4xl">
            {isPaid
              ? "Your journey is confirmed!"
              : isPending
                ? "Payment is pending"
                : "Payment was unsuccessful"}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray-500">
            {isPaid
              ? `Thank you, ${user.name}. Your payment has been verified and your booking is confirmed.`
              : isPending
                ? "Your booking has been created, but payment has not yet been confirmed. Complete payment to confirm your journey."
                : "Your booking payment was not completed. You can review your booking and try again."}
          </p>
        </section>

        <section className="mt-10 rounded-3xl border border-[#DCE4DF] bg-white p-6 shadow-sm md:p-8">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-gray-400">
                BOOKING REFERENCE
              </p>

              <h2 className="mt-2 break-all text-lg font-bold text-[#103C34]">
                {booking.id}
              </h2>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                isPaid
                  ? "bg-green-50 text-green-700"
                  : isPending
                    ? "bg-amber-50 text-amber-700"
                    : "bg-red-50 text-red-700"
              }`}
            >
              {booking.status.toUpperCase()}
            </span>
          </div>

          <div className="my-7 border-t border-gray-100" />

          <div className="grid gap-6 sm:grid-cols-2">

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#EAF2ED] p-3 text-[#176B58]">
                <MapPin size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Destination</p>
                <p className="mt-1 font-semibold capitalize text-[#103C34]">
                  {booking.destinationSlug}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#EAF2ED] p-3 text-[#176B58]">
                <CalendarDays size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Total nights</p>
                <p className="mt-1 font-semibold text-[#103C34]">
                  {booking.nights}{" "}
                  {booking.nights === 1 ? "night" : "nights"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#EAF2ED] p-3 text-[#176B58]">
                <CreditCard size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Payment amount</p>
                <p className="mt-1 text-xl font-bold text-[#103C34]">
                  {currencyFormatter.format(booking.amount)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#EAF2ED] p-3 text-[#176B58]">
                <Ticket size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Payment reference</p>
                <p className="mt-1 break-all text-sm font-semibold text-[#103C34]">
                  {booking.paymentId || "Not available"}
                </p>
              </div>
            </div>
          </div>

          {hotels.length > 0 && (
            <>
              <div className="my-7 border-t border-gray-100" />

              <h2 className="mb-5 text-lg font-bold text-[#103C34]">
                Your accommodations
              </h2>

              <div className="space-y-4">
                {hotels.map((hotel) => (
                  <article
                    key={hotel.hotelId}
                    className="rounded-2xl border border-[#DCE4DF] bg-[#FAFCFA] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-[#103C34]">
                          {hotel.hotelName}
                        </h3>

                        <p className="mt-1 text-xs capitalize text-gray-500">
                          {hotel.destinationSlug}
                        </p>
                      </div>

                      <p className="font-bold text-[#176B58]">
                        {currencyFormatter.format(hotel.subtotal)}
                      </p>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-gray-400">Check-in</p>
                        <p className="mt-1 text-sm font-semibold text-[#103C34]">
                          {formatDate(hotel.checkInDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Check-out</p>
                        <p className="mt-1 text-sm font-semibold text-[#103C34]">
                          {formatDate(hotel.checkOutDate)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <BedDouble size={17} className="text-[#176B58]" />
                        <span className="text-sm font-semibold text-[#103C34]">
                          {hotel.rooms}{" "}
                          {hotel.rooms === 1 ? "room" : "rooms"}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#F0F5F1] p-4">
            <ShieldCheck size={21} className="shrink-0 text-[#176B58]" />

            <p className="text-xs leading-5 text-gray-600">
              {isPaid
                ? "Your payment has been verified by the Grandway server using Razorpay payment signature verification."
                : "Your booking information is securely associated with your authenticated Grandway account."}
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isPaid ? (
              <Link
                href="/my-trips"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#176B58] px-6 py-4 font-semibold text-white transition hover:bg-[#103C34] print:hidden"
              >
                View My Trips
                <ArrowRight size={18} />
              </Link>
            ) : (
              <Link
                href={`/payment/${booking.id}`}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#176B58] px-6 py-4 font-semibold text-white transition hover:bg-[#103C34] print:hidden"
              >
                Continue to payment
                <ArrowRight size={18} />
              </Link>
            )}

            <PrintConfirmationButton />

            <Link
              href="/"
              className="flex flex-1 items-center justify-center rounded-xl border border-[#176B58] px-6 py-4 font-semibold text-[#176B58] transition hover:bg-[#F0F5F1] print:hidden"
            >
              Explore Grandway
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400 print:hidden">
          Thank you for choosing Grandway. Explore beyond.
        </p>
      </div>
    </main>
  );
}
