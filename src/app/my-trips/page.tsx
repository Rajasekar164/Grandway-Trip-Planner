import { Suspense } from "react";
import Link from "next/link";
import {
  Plane,
  MapPin,
  CalendarDays,
  ArrowRight,
  Compass,
  Ticket,
} from "lucide-react";

import { requireRole } from "@/lib/auth/authorization";
import { getBookingsByUserId } from "@/lib/data/bookings";
import { getAllDestinations } from "@/lib/data/destinations";
import LiveFlightCard from "@/components/flights/live-flight-card";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function MyTripsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F7F4]">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#103C34]" />
            <p className="text-sm font-medium text-[#103C34]">
              Loading your trips...
            </p>
          </div>
        </main>
      }
    >
      <MyTripsContent />
    </Suspense>
  );
}

async function MyTripsContent() {
  const user = await requireRole("traveller");

  const [bookings, destinations] = await Promise.all([
    getBookingsByUserId(user.id),
    getAllDestinations(),
  ]);

  const destinationMap = new Map(
    destinations.map((destination) => [
      destination.slug,
      destination,
    ])
  );

  const sortedBookings = [...bookings].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const paidBookings = bookings.filter(
    (booking) => booking.status === "paid"
  );

  const upcomingJourneys = paidBookings.filter((booking) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = booking.hotels?.map(
      (hotel) => hotel.checkInDate
    ) ?? [];

    if (dates.length === 0) {
      return true;
    }

    return dates.some((date) => {
      const checkIn = new Date(`${date}T00:00:00`);
      return !Number.isNaN(checkIn.getTime()) && checkIn >= today;
    });
  });

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">
        <section className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-widest text-emerald-700">
            <Plane size={17} />
            YOUR TRAVEL JOURNEY
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#103C34] md:text-4xl">
            My Trips
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Welcome back, {user.name}. Manage your reservations
            and follow your upcoming journeys.
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
            <Ticket className="mb-4 text-emerald-700" size={23} />
            <p className="text-sm text-gray-500">Total bookings</p>
            <p className="mt-2 text-3xl font-bold text-[#103C34]">
              {bookings.length}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
            <CalendarDays className="mb-4 text-emerald-700" size={23} />
            <p className="text-sm text-gray-500">Paid bookings</p>
            <p className="mt-2 text-3xl font-bold text-[#103C34]">
              {paidBookings.length}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm">
            <Plane className="mb-4 text-emerald-700" size={23} />
            <p className="text-sm text-gray-500">Upcoming journeys</p>
            <p className="mt-2 text-3xl font-bold text-[#103C34]">
              {upcomingJourneys.length}
            </p>
          </div>
        </section>

        <section className="mb-8 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6">
            <h2 className="text-xl font-bold text-[#103C34]">
              Your reservations
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your booking history and travel information.
            </p>
          </div>

          {sortedBookings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                <Compass size={30} />
              </div>

              <h3 className="text-xl font-bold text-[#103C34]">
                Your next adventure starts here.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                You haven&apos;t booked any trips yet. Explore our
                destinations, discover your favourite places and
                start planning your next journey.
              </p>

              <Link
                href="/#destinations"
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#103C34] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-[#176B58] hover:shadow-xl"
              >
                Explore destinations
                <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {sortedBookings.map((booking) => {
                const destination = destinationMap.get(
                  booking.destinationSlug
                );

                return (
                  <article
                    key={booking.id}
                    className="p-6 transition hover:bg-emerald-50/30"
                  >
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                      <div className="min-w-0">
                        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                          <MapPin size={15} />
                          {destination?.state ?? "Destination"}
                        </div>

                        <h3 className="text-xl font-bold text-[#103C34]">
                          {destination?.name ?? booking.destinationSlug}
                        </h3>

                        <p className="mt-2 break-all text-sm text-gray-500">
                          Booking ID: {booking.id}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {booking.nights} nights
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 md:items-end">
                        <p className="text-lg font-bold text-[#103C34]">
                          {currencyFormatter.format(booking.amount)}
                        </p>

                        <span
                          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                            booking.status === "paid"
                              ? "bg-green-50 text-green-700"
                              : booking.status === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          {booking.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {paidBookings.length > 0 && (
          <section>
            <div className="mb-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-widest text-emerald-700">
                <Plane size={17} />
                TRAVEL UPDATES
              </div>

              <h2 className="text-2xl font-extrabold text-[#103C34]">
                Your flight information
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Follow simulated flight updates, gate changes and
                connection status.
              </p>
            </div>

            <div className="space-y-5">
              {paidBookings.map((booking) => (
                <LiveFlightCard
                  key={booking.id}
                  bookingId={booking.id}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}