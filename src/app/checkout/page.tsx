
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Hotel,
  ShieldCheck,
  LoaderCircle,
  MapPin,
  Moon,
  BedDouble,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useCart } from "@/context/cart-context";

interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      role: "traveller" | "agent";
    };
  };
}

interface BookingResponse {
  success: boolean;
  message?: string;
  data?: {
    bookingId: string;
    amount: number;
    status: string;
  };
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

function formatDate(date: string) {
  if (!date) return "Not selected";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function CheckoutContent() {
  const router = useRouter();

  const {
    items,
    cartCount,
    totalRooms,
    isLoaded,
  } = useCart();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const result: AuthResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          router.replace(
            `/login?redirect=${encodeURIComponent("/checkout")}`
          );
          return;
        }

        if (result.data.user.role !== "traveller") {
          router.replace("/403");
          return;
        }

        if (!active) return;

        setUserName(result.data.user.name);
        setIsAuthenticated(true);
      } catch {
        if (active) {
          setError("Unable to verify your account. Please try again.");
        }
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [router]);

  const validation = useMemo(() => {
    if (!isLoaded || items.length === 0) {
      return {
        valid: false,
        message: "Your cart is empty. Please select a hotel first.",
      };
    }

    const today = new Date().toLocaleDateString("en-CA");

    for (const item of items) {
      if (
        !item.checkInDate ||
        !item.checkOutDate ||
        calculateNights(item.checkInDate, item.checkOutDate) <= 0
      ) {
        return {
          valid: false,
          message: `Please select valid travel dates for ${item.hotelName}.`,
        };
      }

      if (item.checkInDate < today) {
        return {
          valid: false,
          message: `The check-in date for ${item.hotelName} cannot be in the past.`,
        };
      }

      if (
        !Number.isInteger(item.rooms) ||
        item.rooms < 1 ||
        item.rooms > 10
      ) {
        return {
          valid: false,
          message: `Please select a valid room quantity for ${item.hotelName}.`,
        };
      }
    }

    const sortedItems = [...items].sort((a, b) =>
      a.checkInDate.localeCompare(b.checkInDate)
    );

    for (let index = 1; index < sortedItems.length; index++) {
      const previous = sortedItems[index - 1];
      const current = sortedItems[index];

      if (current.checkInDate < previous.checkOutDate) {
        return {
          valid: false,
          message: `${current.hotelName} overlaps with ${previous.hotelName}. Adjust the stay dates in your cart.`,
        };
      }
    }

    return {
      valid: true,
      message: "",
    };
  }, [items, isLoaded]);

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

  async function handleCreateBooking() {
    if (!validation.valid || isCreatingBooking) {
      return;
    }

    setError("");
    setIsCreatingBooking(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hotels: items.map((item) => ({
            hotelId: item.hotelId,
            checkInDate: item.checkInDate,
            checkOutDate: item.checkOutDate,
            rooms: item.rooms,
          })),
        }),
      });

      const result: BookingResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to create your booking."
        );
      }

      // Navigate to the Razorpay payment page.
      router.push(`/payment/${result.data.bookingId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setIsCreatingBooking(false);
    }
  }

  if (checkingAuth || !isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7F4]">
        <div className="flex items-center gap-3 text-[#176B58]">
          <LoaderCircle className="animate-spin" size={22} />
          <span className="font-semibold">
            Preparing your checkout...
          </span>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7F4] px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={38}
            className="mx-auto text-[#176B58]"
          />

          <h1 className="mt-4 text-xl font-bold text-[#103C34]">
            Checkout unavailable
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "Please sign in to continue."}
          </p>

          <Link
            href="/cart"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#176B58] px-5 py-3 font-semibold text-white"
          >
            Return to cart
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-4 py-10 md:px-6 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#176B58] hover:text-[#103C34]"
        >
          <ArrowLeft size={17} />
          Back to cart
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold tracking-[0.25em] text-[#176B58]">
            GRANDWAY CHECKOUT
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103C34] md:text-4xl">
            Review your journey
          </h1>

          <p className="mt-3 text-gray-600">
            Welcome, {userName}. Review your selected
            accommodations before proceeding.
          </p>
        </div>

        {items.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-[#DCE4DF] bg-white p-8 text-center">
            <Hotel
              size={40}
              className="mx-auto text-[#176B58]"
            />

            <h2 className="mt-4 text-xl font-bold text-[#103C34]">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Add accommodations before continuing to checkout.
            </p>

            <Link
              href="/#destinations"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#176B58] px-5 py-3 font-semibold text-white"
            >
              Explore hotels
              <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#103C34]">
                  Your accommodations
                </h2>

                <span className="rounded-full bg-[#EAF2ED] px-3 py-1 text-sm font-semibold text-[#176B58]">
                  {cartCount} {cartCount === 1 ? "hotel" : "hotels"}
                </span>
              </div>

              {items.map((item, index) => {
                const nights = calculateNights(
                  item.checkInDate,
                  item.checkOutDate
                );

                const hotelTotal =
                  item.pricePerNight * item.rooms * nights;

                return (
                  <article
                    key={item.hotelId}
                    className="overflow-hidden rounded-2xl border border-[#DCE4DF] bg-white shadow-sm"
                  >
                    <div className="grid sm:grid-cols-[135px_1fr]">
                      <img
                        src={item.image}
                        alt={item.hotelName}
                        className="h-40 w-full object-cover sm:h-full"
                      />

                      <div className="p-5">
                        <span className="text-[11px] font-bold tracking-widest text-[#176B58]">
                          HOTEL {String(index + 1).padStart(2, "0")}
                        </span>

                        <h3 className="mt-2 text-lg font-bold text-[#103C34]">
                          {item.hotelName}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                          <MapPin size={15} />
                          <span className="capitalize">
                            {item.destinationSlug}
                          </span>
                        </p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-gray-500">
                              Check-in
                            </p>

                            <p className="mt-1 text-sm font-semibold text-[#103C34]">
                              {formatDate(item.checkInDate)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-500">
                              Check-out
                            </p>

                            <p className="mt-1 text-sm font-semibold text-[#103C34]">
                              {formatDate(item.checkOutDate)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-4">
                          <span className="flex items-center gap-2 text-sm text-gray-600">
                            <BedDouble size={17} />
                            {item.rooms}{" "}
                            {item.rooms === 1 ? "room" : "rooms"}
                          </span>

                          <span className="flex items-center gap-2 text-sm text-gray-600">
                            <Moon size={17} />
                            {nights}{" "}
                            {nights === 1 ? "night" : "nights"}
                          </span>

                          <strong className="ml-auto text-lg text-[#103C34]">
                            ₹{hotelTotal.toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              <div
                className={`rounded-xl border p-4 ${
                  validation.valid
                    ? "border-[#C8DCCF] bg-[#F0F5F1]"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {validation.valid ? (
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-[#176B58]"
                    />
                  ) : (
                    <AlertCircle
                      size={21}
                      className="shrink-0 text-amber-700"
                    />
                  )}

                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        validation.valid
                          ? "text-[#176B58]"
                          : "text-amber-800"
                      }`}
                    >
                      {validation.valid
                        ? "Your accommodation dates are valid"
                        : "Please review your booking"}
                    </p>

                    {!validation.valid && (
                      <p className="mt-1 text-sm text-amber-700">
                        {validation.message}
                      </p>
                    )}

                    {validation.valid && (
                      <p className="mt-1 text-xs text-gray-600">
                        All hotel stays have valid dates and
                        non-overlapping schedules.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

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
                        className="flex justify-between gap-3 text-xs"
                      >
                        <span className="max-w-[65%] text-gray-500">
                          {item.hotelName}
                        </span>

                        <strong className="text-[#103C34]">
                          ₹{amount.toLocaleString("en-IN")}
                        </strong>
                      </div>
                    );
                  })}
                </div>

                <div className="my-5 border-t border-gray-100" />

                <p className="text-sm text-gray-500">
                  Estimated booking total
                </p>

                <h3 className="mt-2 text-2xl font-bold text-[#103C34]">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </h3>

                <div className="mt-5 rounded-xl bg-[#F0F5F1] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#176B58]">
                    <ShieldCheck size={18} />
                    Secure checkout
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    The final booking price is recalculated
                    using trusted server-side hotel data.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCreateBooking}
                  disabled={!validation.valid || isCreatingBooking}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#176B58] px-5 py-4 font-semibold text-white transition hover:bg-[#103C34] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCreatingBooking ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Creating booking...
                    </>
                  ) : (
                    <>
                      Continue to payment
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <Link
                  href="/cart"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#176B58] px-5 py-4 font-semibold text-[#176B58] transition hover:bg-[#F0F5F1]"
                >
                  Edit cart
                  <ArrowLeft size={17} />
                </Link>

                {error && (
                  <p className="mt-3 text-center text-sm text-red-600">
                    {error}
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

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7F4] text-[#103C34]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
