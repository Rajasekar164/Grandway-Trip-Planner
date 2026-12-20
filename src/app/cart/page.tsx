
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Minus,
  Plus,
  CalendarDays,
  Moon,
} from "lucide-react";

import { useCart } from "@/context/cart-context";

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function calculateNights(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);

  const difference = end.getTime() - start.getTime();

  return difference > 0
    ? Math.round(difference / (1000 * 60 * 60 * 24))
    : 0;
}

export default function CartPage() {
  const router = useRouter();

  const {
    items,
    cartCount,
    totalRooms,
    isLoaded,
    removeFromCart,
    updateRooms,
    updateHotelDates,
  } = useCart();

  const today = getLocalDateString();

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7F4]">
        <p className="font-semibold text-[#176B58]">
          Loading your cart...
        </p>
      </main>
    );
  }

  const totalNights = items.reduce(
    (total, item) =>
      total + calculateNights(item.checkInDate, item.checkOutDate),
    0
  );

  const grandTotal = items.reduce((total, item) => {
    const nights = calculateNights(
      item.checkInDate,
      item.checkOutDate
    );

    return total + item.pricePerNight * item.rooms * nights;
  }, 0);

  const allDatesSelected =
    items.length > 0 &&
    items.every(
      (item) =>
        calculateNights(item.checkInDate, item.checkOutDate) > 0
    );

  function handleCheckInChange(
    hotelId: string,
    checkIn: string,
    currentCheckOut: string
  ) {
    const checkOut =
      currentCheckOut && currentCheckOut > checkIn
        ? currentCheckOut
        : "";

    updateHotelDates(hotelId, checkIn, checkOut);
  }

  function handleContinueToCheckout() {
    if (!allDatesSelected) return;

    router.push("/checkout");
  }

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-4 py-10 md:px-6 md:py-12">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#176B58] transition hover:text-[#103C34]"
        >
          <ArrowLeft size={17} />
          Continue exploring
        </Link>

        {/* Page heading */}
        <div className="mt-8">
          <p className="text-xs font-bold tracking-[0.25em] text-[#176B58]">
            GRANDWAY COLLECTION
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103C34] md:text-4xl">
            Your travel cart
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
            Organise your accommodation, choose individual
            travel dates and customise the number of rooms
            for every hotel.
          </p>
        </div>

        {/* Empty cart */}
        {items.length === 0 ? (
          <section className="mt-10 rounded-3xl border border-[#DCE4DF] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF2ED]">
              <ShoppingBag
                size={35}
                className="text-[#176B58]"
              />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#103C34]">
              Your cart is waiting for an adventure
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              You haven't added any accommodations yet.
              Explore our destinations and find your perfect stay.
            </p>

            <Link
              href="/#destinations"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#176B58] px-6 py-4 font-semibold text-white shadow-md transition hover:bg-[#103C34]"
            >
              Explore destinations
              <ArrowRight size={18} />
            </Link>
          </section>
        ) : (
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">

            {/* Hotel cards */}
            <section className="min-w-0 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#103C34]">
                  Selected accommodations
                </h2>

                <span className="shrink-0 rounded-full bg-[#EAF2ED] px-3 py-1 text-sm font-semibold text-[#176B58]">
                  {cartCount}{" "}
                  {cartCount === 1 ? "hotel" : "hotels"}
                </span>
              </div>

              {items.map((item, index) => {
                const nights = calculateNights(
                  item.checkInDate,
                  item.checkOutDate
                );

                const hotelTotal =
                  item.pricePerNight * item.rooms * nights;

                const checkOutMinimum = item.checkInDate
                  ? (() => {
                      const nextDay = new Date(
                        `${item.checkInDate}T00:00:00`
                      );

                      nextDay.setDate(nextDay.getDate() + 1);

                      return getLocalDateString(nextDay);
                    })()
                  : today;

                return (
                  <article
                    key={item.hotelId}
                    className="overflow-hidden rounded-2xl border border-[#DCE4DF] bg-white shadow-sm transition duration-200 hover:shadow-md"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-[155px_minmax(0,1fr)_205px] lg:grid-cols-[165px_minmax(0,1fr)_215px]">

                      {/* LEFT COLUMN: HOTEL IMAGE */}
                      <div className="h-44 sm:h-full sm:min-h-[230px]">
                        <img
                          src={item.image}
                          alt={item.hotelName}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* CENTER COLUMN: HOTEL DETAILS AND DATES */}
                      <div className="min-w-0 p-4 md:p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold tracking-[0.18em] text-[#176B58]">
                              HOTEL{" "}
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <h3 className="mt-2 break-words text-lg font-bold leading-tight text-[#103C34]">
                              {item.hotelName}
                            </h3>

                            <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                              <MapPin size={15} />

                              <span className="capitalize">
                                {item.destinationSlug}
                              </span>
                            </p>
                          </div>

                          {/* Remove hotel */}
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.hotelId)
                            }
                            aria-label={`Remove ${item.hotelName}`}
                            className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        {/* Individual hotel dates */}
                        <div className="mt-5">
                          <div className="mb-3 flex items-center gap-2">
                            <CalendarDays
                              size={17}
                              className="text-[#176B58]"
                            />

                            <h4 className="text-sm font-semibold text-[#103C34]">
                              Select stay dates
                            </h4>
                          </div>

                          <div className="grid grid-cols-2 gap-2">

                            {/* Check-in */}
                            <div className="min-w-0">
                              <label
                                htmlFor={`checkin-${item.hotelId}`}
                                className="mb-1.5 block text-xs font-medium text-gray-500"
                              >
                                Check-in
                              </label>

                              <input
                                id={`checkin-${item.hotelId}`}
                                type="date"
                                min={today}
                                value={item.checkInDate}
                                onChange={(event) =>
                                  handleCheckInChange(
                                    item.hotelId,
                                    event.target.value,
                                    item.checkOutDate
                                  )
                                }
                                className="w-full min-w-0 rounded-lg border border-[#DCE4DF] bg-[#F8FAF8] px-2 py-2.5 text-xs text-[#103C34] outline-none transition focus:border-[#176B58] focus:ring-2 focus:ring-[#176B58]/10"
                              />
                            </div>

                            {/* Check-out */}
                            <div className="min-w-0">
                              <label
                                htmlFor={`checkout-${item.hotelId}`}
                                className="mb-1.5 block text-xs font-medium text-gray-500"
                              >
                                Check-out
                              </label>

                              <input
                                id={`checkout-${item.hotelId}`}
                                type="date"
                                min={checkOutMinimum}
                                value={item.checkOutDate}
                                disabled={!item.checkInDate}
                                onChange={(event) =>
                                  updateHotelDates(
                                    item.hotelId,
                                    item.checkInDate,
                                    event.target.value
                                  )
                                }
                                className="w-full min-w-0 rounded-lg border border-[#DCE4DF] bg-[#F8FAF8] px-2 py-2.5 text-xs text-[#103C34] outline-none transition focus:border-[#176B58] focus:ring-2 focus:ring-[#176B58]/10 disabled:cursor-not-allowed disabled:opacity-50"
                              />
                            </div>
                          </div>

                          {/* Duration */}
                          <div className="mt-3 flex items-center gap-2 text-xs text-[#176B58]">
                            <Moon size={15} />

                            {nights > 0
                              ? `${nights} ${
                                  nights === 1 ? "night" : "nights"
                                } selected`
                              : "Select your travel dates"}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: ROOMS AND PRICE */}
                      <div className="flex flex-col justify-between border-t border-[#DCE4DF] bg-[#F8FAF8] p-4 sm:border-l sm:border-t-0 md:p-5">

                        {/* Room selector */}
                        <div>
                          <p className="text-sm font-semibold text-[#103C34]">
                            Number of rooms
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            Maximum 10 rooms
                          </p>

                          <div className="mt-3 flex w-fit items-center gap-3 rounded-xl border border-[#DCE4DF] bg-white p-1.5">
                            <button
                              type="button"
                              disabled={item.rooms <= 1}
                              onClick={() =>
                                updateRooms(
                                  item.hotelId,
                                  item.rooms - 1
                                )
                              }
                              aria-label="Decrease rooms"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#176B58] transition hover:bg-[#EAF2ED] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Minus size={16} />
                            </button>

                            <span className="min-w-5 text-center text-sm font-bold text-[#103C34]">
                              {item.rooms}
                            </span>

                            <button
                              type="button"
                              disabled={item.rooms >= 10}
                              onClick={() =>
                                updateRooms(
                                  item.hotelId,
                                  item.rooms + 1
                                )
                              }
                              aria-label="Increase rooms"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176B58] text-white transition hover:bg-[#103C34] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>

                        {/* Price calculation */}
                        <div className="mt-5 border-t border-[#DCE4DF] pt-4">
                          <p className="text-xs leading-5 text-gray-500">
                            ₹
                            {item.pricePerNight.toLocaleString("en-IN")}
                            {" × "}
                            {item.rooms} rooms
                            {" × "}
                            {nights} nights
                          </p>

                          <p className="mt-2 text-xs font-medium text-gray-500">
                            Accommodation total
                          </p>

                          <p className="mt-1 text-2xl font-bold text-[#103C34]">
                            {nights > 0
                              ? `₹${hotelTotal.toLocaleString("en-IN")}`
                              : "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* BOOKING SUMMARY */}
            <aside>
              <div className="sticky top-24 rounded-2xl border border-[#DCE4DF] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-[#103C34]">
                  Booking summary
                </h2>

                <div className="my-6 border-t border-gray-100" />

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    Selected hotels
                  </span>

                  <strong className="text-[#103C34]">
                    {cartCount}
                  </strong>
                </div>

                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-gray-500">
                    Total rooms
                  </span>

                  <strong className="text-[#103C34]">
                    {totalRooms}
                  </strong>
                </div>

                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-gray-500">
                    Combined nights
                  </span>

                  <strong className="text-[#103C34]">
                    {totalNights}
                  </strong>
                </div>

                <div className="my-6 border-t border-gray-100" />

                {/* Individual hotel totals */}
                <div className="space-y-3">
                  {items.map((item) => {
                    const nights = calculateNights(
                      item.checkInDate,
                      item.checkOutDate
                    );

                    const amount =
                      item.pricePerNight * item.rooms * nights;

                    return (
                      <div
                        key={item.hotelId}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <span className="max-w-[65%] leading-5 text-gray-500">
                          {item.hotelName}
                        </span>

                        <strong className="shrink-0 text-[#103C34]">
                          {nights > 0
                            ? `₹${amount.toLocaleString("en-IN")}`
                            : "Pending dates"}
                        </strong>
                      </div>
                    );
                  })}
                </div>

                <div className="my-5 border-t border-gray-100" />

                {/* Grand total */}
                <p className="text-sm text-gray-500">
                  Combined accommodation total
                </p>

                <h3 className="mt-2 text-2xl font-bold text-[#103C34]">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </h3>

                {/* Security information */}
                <div className="mt-5 rounded-xl bg-[#F0F5F1] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#176B58]">
                    <ShieldCheck size={18} />
                    Booking information
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    Every hotel has independent travel dates
                    and room quantities. Final prices will be
                    validated securely by the server.
                  </p>
                </div>

                {/* Checkout */}
                <button
                  type="button"
                  onClick={handleContinueToCheckout}
                  disabled={!allDatesSelected}
                  className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 font-semibold text-white transition ${
                    allDatesSelected
                      ? "bg-[#176B58] hover:bg-[#103C34]"
                      : "cursor-not-allowed bg-[#176B58]/50"
                  }`}
                >
                  Continue to checkout
                  <ArrowRight size={18} />
                </button>

                {!allDatesSelected && (
                  <p className="mt-3 text-center text-xs text-amber-700">
                    Select valid dates for every hotel to continue.
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
