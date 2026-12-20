
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { getSession } from "@/lib/auth/session";
import { getHotelById } from "@/lib/data/hotels";
import { createBooking } from "@/lib/data/bookings";
import type { HotelBookingItem } from "@/types";

interface BookingRequestItem {
  hotelId: string;
  checkInDate: string;
  checkOutDate: string;
  rooms: number;
}

interface BookingRequest {
  hotels: BookingRequestItem[];
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function calculateNights(
  checkInDate: string,
  checkOutDate: string
): number {
  const start = new Date(`${checkInDate}T00:00:00.000Z`);
  const end = new Date(`${checkOutDate}T00:00:00.000Z`);

  return Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (user.role !== "traveller") {
      return NextResponse.json(
        { success: false, message: "Only travellers can create bookings." },
        { status: 403 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("hotels" in body) ||
      !Array.isArray((body as BookingRequest).hotels)
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide hotel booking details." },
        { status: 400 }
      );
    }

    const requestedHotels = (body as BookingRequest).hotels;

    if (
      requestedHotels.length === 0 ||
      requestedHotels.length > 10
    ) {
      return NextResponse.json(
        { success: false, message: "Select between 1 and 10 hotels." },
        { status: 400 }
      );
    }

    const hotelIds = requestedHotels.map((item) => item?.hotelId);

    if (
      hotelIds.some((id) => typeof id !== "string" || !id.trim()) ||
      new Set(hotelIds).size !== hotelIds.length
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid or duplicate hotel selection." },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    const bookingHotels: HotelBookingItem[] = [];

    for (const item of requestedHotels) {
      if (
        !item ||
        typeof item.checkInDate !== "string" ||
        typeof item.checkOutDate !== "string" ||
        !Number.isInteger(item.rooms) ||
        item.rooms < 1 ||
        item.rooms > 10
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid hotel booking details." },
          { status: 400 }
        );
      }

      if (
        !isValidDate(item.checkInDate) ||
        !isValidDate(item.checkOutDate) ||
        item.checkInDate < today ||
        item.checkOutDate <= item.checkInDate
      ) {
        return NextResponse.json(
          { success: false, message: "Please provide valid future check-in and check-out dates." },
          { status: 400 }
        );
      }

      const hotel = getHotelById(item.hotelId);

      if (!hotel) {
        return NextResponse.json(
          { success: false, message: `Hotel ${item.hotelId} was not found.` },
          { status: 404 }
        );
      }

      const nights = calculateNights(
        item.checkInDate,
        item.checkOutDate
      );

      const subtotal = hotel.pricePerNight * item.rooms * nights;

      if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
        return NextResponse.json(
          { success: false, message: "Invalid booking amount." },
          { status: 400 }
        );
      }

      bookingHotels.push({
        hotelId: hotel.id,
        hotelName: hotel.name,
        destinationSlug: hotel.destinationSlug,
        pricePerNight: hotel.pricePerNight,
        rooms: item.rooms,
        checkInDate: item.checkInDate,
        checkOutDate: item.checkOutDate,
        nights,
        subtotal,
      });
    }

    const sortedHotels = [...bookingHotels].sort(
      (a, b) => a.checkInDate.localeCompare(b.checkInDate)
    );

    for (let index = 1; index < sortedHotels.length; index++) {
      if (
        sortedHotels[index].checkInDate <
        sortedHotels[index - 1].checkOutDate
      ) {
        return NextResponse.json(
          { success: false, message: "Hotel stay dates must not overlap." },
          { status: 400 }
        );
      }
    }

    const amount = bookingHotels.reduce(
      (total, hotel) => total + hotel.subtotal,
      0
    );

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid total booking amount." },
        { status: 400 }
      );
    }

    const booking = await createBooking({
      id: randomUUID(),
      userId: user.id,
      destinationSlug: bookingHotels[0].destinationSlug,
      nights: bookingHotels.reduce(
        (total, hotel) => total + hotel.nights,
        0
      ),
      amount,
      status: "pending",
      hotels: bookingHotels,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Booking created successfully.",
        data: {
          bookingId: booking.id,
          amount: booking.amount,
          status: booking.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking creation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create booking. Please try again." },
      { status: 500 }
    );
  }
}
