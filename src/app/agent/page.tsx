
import { Suspense } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  IndianRupee,
  CheckCircle2,
  Clock3,
  XCircle,
  MapPin,
  ArrowRight,
} from "lucide-react";

import { requireRole } from "@/lib/auth/authorization";
import { getAllBookings } from "@/lib/data/bookings";
import { getAllDestinations } from "@/lib/data/destinations";
import usersData from "@/data/users.json";
import type { User } from "@/types";

const users = usersData as User[];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Agent dashboard loading boundary.
export default function AgentDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F7F4]">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#103C34]" />
            <p className="text-sm font-medium text-[#103C34]">
              Loading Agent Dashboard...
            </p>
          </div>
        </main>
      }
    >
      <AgentDashboardContent />
    </Suspense>
  );
}

// Server component containing authenticated dashboard data.
async function AgentDashboardContent() {
  const agent = await requireRole("agent");

  const [bookings, destinations] = await Promise.all([
    getAllBookings(),
    getAllDestinations(),
  ]);

  const totalBookings = bookings.length;

  const paidBookings = bookings.filter(
    (booking) => booking.status === "paid"
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const failedBookings = bookings.filter(
    (booking) => booking.status === "failed"
  );

  const totalRevenue = paidBookings.reduce(
    (total, booking) => total + booking.amount,
    0
  );

  const destinationMap = new Map(
    destinations.map((destination) => [
      destination.slug,
      destination.name,
    ])
  );

  const userMap = new Map(
    users.map((user) => [user.id, user.name])
  );

  const sortedBookings = [...bookings].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const stats = [
    {
      label: "Total bookings",
      value: totalBookings,
      icon: CalendarDays,
      color: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "Paid bookings",
      value: paidBookings.length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Pending bookings",
      value: pendingBookings.length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Failed bookings",
      value: failedBookings.length,
      icon: XCircle,
      color: "bg-red-50 text-red-700",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Dashboard heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-widest text-emerald-700">
              <LayoutDashboard size={17} />
              AGENT WORKSPACE
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#103C34] md:text-4xl">
              Welcome, {agent.name}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage Grandway bookings and monitor reservation activity.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-900/15 bg-white px-5 py-3 text-sm font-semibold text-[#103C34] transition hover:bg-emerald-50"
          >
            View website
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Revenue overview */}
        <section className="mb-8 rounded-2xl bg-[#103C34] p-7 text-white shadow-lg md:p-9">
          <div className="flex items-center gap-2 text-sm text-emerald-100">
            <IndianRupee size={17} />
            PAID BOOKING REVENUE
          </div>

          <p className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">
            {currencyFormatter.format(totalRevenue)}
          </p>

          <p className="mt-3 text-sm text-emerald-100">
            Calculated from successfully paid bookings.
          </p>
        </section>

        {/* Booking statistics */}
        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-emerald-900/10 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </span>

                  <span className={`rounded-lg p-2 ${stat.color}`}>
                    <Icon size={19} />
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#103C34]">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Bookings table */}
        <section className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#103C34]">
                All bookings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review reservations across all travellers.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users size={17} />
              {totalBookings} records
            </div>
          </div>

          {sortedBookings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                <CalendarDays size={25} />
              </div>

              <h3 className="text-lg font-bold text-[#103C34]">
                No bookings yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                New traveller reservations will appear here after
                they complete the booking process.
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#103C34] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#176B58]"
              >
                Explore destinations
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#F5F7F4] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Booking ID</th>
                    <th className="px-6 py-4">Traveller</th>
                    <th className="px-6 py-4">Destination</th>
                    <th className="px-6 py-4">Nights</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {sortedBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-emerald-50/40"
                    >
                      <td className="px-6 py-4 font-semibold text-[#103C34]">
                        {booking.id}
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {userMap.get(booking.userId) ??
                          "Unknown traveller"}
                      </td>

                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-gray-700">
                          <MapPin
                            size={15}
                            className="text-emerald-700"
                          />
                          {destinationMap.get(booking.destinationSlug) ??
                            booking.destinationSlug}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {booking.nights}
                      </td>

                      <td className="px-6 py-4 font-semibold text-gray-800">
                        {currencyFormatter.format(booking.amount)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            booking.status === "paid"
                              ? "bg-green-50 text-green-700"
                              : booking.status === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          {booking.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          Grandway Agent Workspace · Signed in as {agent.email}
        </p>
      </div>
    </main>
  );
}
