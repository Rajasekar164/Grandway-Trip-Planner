
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

import { getSession } from "@/lib/auth/session";
import {
  getBookingById,
  updateBooking,
} from "@/lib/data/bookings";

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured.");
  }

  return {
    keyId,
    client: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
  };
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (session.role !== "traveller") {
      return NextResponse.json(
        { success: false, message: "Only travellers can make payments." },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("bookingId" in body) ||
      typeof body.bookingId !== "string" ||
      !body.bookingId.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "A valid booking ID is required." },
        { status: 400 }
      );
    }

    const booking = await getBookingById(body.bookingId);

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.userId !== session.id) {
      return NextResponse.json(
        { success: false, message: "You cannot access this booking." },
        { status: 403 }
      );
    }

    if (booking.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "This booking is not pending payment." },
        { status: 409 }
      );
    }

    if (!Number.isSafeInteger(booking.amount * 100) || booking.amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid booking amount." },
        { status: 400 }
      );
    }

    const { keyId, client } = getRazorpayClient();

    const razorpayOrder = await client.orders.create({
      amount: Math.round(booking.amount * 100),
      currency: "INR",
      receipt: booking.id.slice(0, 40),
      notes: {
        bookingId: booking.id,
        userId: booking.userId,
      },
    });

    await updateBooking(booking.id, {
      orderId: razorpayOrder.id,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Razorpay order created successfully.",
      data: {
        bookingId: booking.id,
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId,
      },
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create Razorpay order.",
      },
      { status: 500 }
    );
  }
}
