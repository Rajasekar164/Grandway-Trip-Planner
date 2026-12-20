
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

import { getSession } from "@/lib/auth/session";
import {
  getBookingById,
  updateBooking,
} from "@/lib/data/bookings";

interface VerifyPaymentBody {
  bookingId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

function isValidBody(body: unknown): body is VerifyPaymentBody {
  if (typeof body !== "object" || body === null) {
    return false;
  }

  const data = body as Record<string, unknown>;

  return (
    typeof data.bookingId === "string" &&
    data.bookingId.trim().length > 0 &&
    typeof data.razorpay_order_id === "string" &&
    data.razorpay_order_id.trim().length > 0 &&
    typeof data.razorpay_payment_id === "string" &&
    data.razorpay_payment_id.trim().length > 0 &&
    typeof data.razorpay_signature === "string" &&
    /^[a-fA-F0-9]{64}$/.test(data.razorpay_signature)
  );
}

export async function POST(request: Request) {
  try {
    // 1. Check user session
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to continue.",
        },
        { status: 401 }
      );
    }

    // 2. Only travellers can verify booking payments
    if (session.role !== "traveller") {
      return NextResponse.json(
        {
          success: false,
          message: "Only travellers can verify payments.",
        },
        { status: 403 }
      );
    }

    // 3. Validate request data
    const body: unknown = await request.json();

    if (!isValidBody(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment verification details.",
        },
        { status: 400 }
      );
    }

    // 4. Find the booking
    const booking = await getBookingById(body.bookingId);

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking not found.",
        },
        { status: 404 }
      );
    }

    // 5. Confirm booking ownership
    if (booking.userId !== session.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot access this booking.",
        },
        { status: 403 }
      );
    }

    // 6. Check booking payment status
    if (booking.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "This booking has already been processed.",
        },
        { status: 409 }
      );
    }

    // 7. Confirm Razorpay order matches our booking
    if (booking.orderId !== body.razorpay_order_id) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment order does not match this booking.",
        },
        { status: 400 }
      );
    }

    // 8. Get secret key from server environment
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      throw new Error("Razorpay secret key is not configured.");
    }

    // 9. Generate expected Razorpay signature
    const generatedSignature = createHmac("sha256", keySecret)
      .update(
        `${body.razorpay_order_id}|${body.razorpay_payment_id}`
      )
      .digest("hex");

    // 10. Compare signatures safely
    const generatedBuffer = Buffer.from(generatedSignature, "hex");
    const receivedBuffer = Buffer.from(
      body.razorpay_signature,
      "hex"
    );

    const signatureIsValid =
      generatedBuffer.length === receivedBuffer.length &&
      timingSafeEqual(generatedBuffer, receivedBuffer);

    if (!signatureIsValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment signature verification failed.",
        },
        { status: 400 }
      );
    }

    // 11. Mark booking as paid only after valid verification
    await updateBooking(booking.id, {
      status: "paid",
      paymentId: body.razorpay_payment_id,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully.",
      data: {
        bookingId: booking.id,
        paymentId: body.razorpay_payment_id,
        status: "paid",
      },
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}
