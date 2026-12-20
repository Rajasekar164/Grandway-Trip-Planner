
import { NextResponse } from "next/server";
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import {
  getAllBookings,
  updateBooking,
} from "@/lib/data/bookings";

interface RazorpayPaymentEntity {
  id?: string;
  order_id?: string;
  status?: string;
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: RazorpayPaymentEntity;
    };
  };
}

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getPaymentEntity(
  body: unknown
): RazorpayPaymentEntity | null {
  if (!isObject(body) || !isObject(body.payload)) {
    return null;
  }

  const payment = body.payload.payment;

  if (!isObject(payment) || !isObject(payment.entity)) {
    return null;
  }

  const entity = payment.entity;

  return {
    id: typeof entity.id === "string" ? entity.id : undefined,
    order_id:
      typeof entity.order_id === "string"
        ? entity.order_id
        : undefined,
    status:
      typeof entity.status === "string"
        ? entity.status
        : undefined,
  };
}

function verifyWebhookSignature(
  rawBody: string,
  receivedSignature: string,
  webhookSecret: string
): boolean {
  if (!/^[a-fA-F0-9]{64}$/.test(receivedSignature)) {
    return false;
  }

  const expectedSignature = createHmac(
    "sha256",
    webhookSecret
  )
    .update(rawBody)
    .digest("hex");

  const expectedBuffer = Buffer.from(
    expectedSignature,
    "hex"
  );

  const receivedBuffer = Buffer.from(
    receivedSignature,
    "hex"
  );

  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

export async function POST(request: Request) {
  try {
    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error(
        "Razorpay webhook secret is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Webhook configuration is missing.",
        },
        { status: 500 }
      );
    }

    // Read the original raw request body.
    const rawBody = await request.text();

    const receivedSignature = request.headers.get(
      "x-razorpay-signature"
    );

    if (!receivedSignature) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing webhook signature.",
        },
        { status: 400 }
      );
    }

    // Verify the Razorpay webhook signature.
    const signatureIsValid = verifyWebhookSignature(
      rawBody,
      receivedSignature,
      webhookSecret
    );

    if (!signatureIsValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid webhook signature.",
        },
        { status: 400 }
      );
    }

    const body: unknown = JSON.parse(rawBody);

    if (!isObject(body) || typeof body.event !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid webhook event.",
        },
        { status: 400 }
      );
    }

    const event = body.event;

    // We only process payment events relevant to bookings.
    if (
      event !== "payment.captured" &&
      event !== "order.paid" &&
      event !== "payment.failed"
    ) {
      return NextResponse.json({
        success: true,
        message: "Event ignored.",
      });
    }

    const payment = getPaymentEntity(body);

    if (!payment?.order_id) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment order information is missing.",
        },
        { status: 400 }
      );
    }

    const bookings = await getAllBookings();

    const booking = bookings.find(
      (item) => item.orderId === payment.order_id
    );

    if (!booking) {
      // Acknowledge unrelated orders so Razorpay does not
      // repeatedly send an event we cannot process.
      return NextResponse.json({
        success: true,
        message: "No matching booking. Event ignored.",
      });
    }

    // Ignore duplicate events and already verified payments.
    if (booking.status === "paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already processed. Duplicate ignored.",
        data: {
          bookingId: booking.id,
          status: booking.status,
        },
      });
    }

    if (event === "payment.failed") {
      await updateBooking(booking.id, {
        status: "failed",
        updatedAt: new Date().toISOString(),
      });

      return NextResponse.json({
        success: true,
        message: "Failed payment event processed.",
        data: {
          bookingId: booking.id,
          status: "failed",
        },
      });
    }

    if (!payment.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment ID is missing.",
        },
        { status: 400 }
      );
    }

    // Mark paid only after the authenticated Razorpay
    // webhook reports a captured or paid payment.
    await updateBooking(booking.id, {
      status: "paid",
      paymentId: payment.id,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Payment webhook processed successfully.",
      data: {
        bookingId: booking.id,
        paymentId: payment.id,
        status: "paid",
      },
    });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process payment webhook.",
      },
      { status: 500 }
    );
  }
}
