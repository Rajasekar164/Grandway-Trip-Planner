
import { getSession } from "@/lib/auth/session";
import { getBookingById } from "@/lib/data/bookings";

const UPDATE_INTERVAL = 4000;

export async function GET(
  request: Request,
  context: {
    params: Promise<{ bookingId: string }>;
  }
) {
  const session = await getSession();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (session.role !== "traveller") {
    return new Response("Forbidden", { status: 403 });
  }

  const { bookingId } = await context.params;
  const booking = await getBookingById(bookingId);

  if (!booking || booking.userId !== session.id) {
    return new Response("Booking not found", { status: 404 });
  }

  const encoder = new TextEncoder();

  let interval: ReturnType<typeof setInterval> | undefined;
  let eventId = 0;
  let updateCount = 0;
  let closed = false;

  const gates = ["A2", "B4", "C4", "D2"];
  const terminals = ["T1", "T2"];

  let gateIndex = 0;
  let terminalIndex = 0;

  const flight = {
    flightNumber: "GW 204",
    airline: "Grandway Airways",
    departure: "COK",
    arrival: "GOI",
    status: "On Time",
    gate: "A2",
    terminal: "T1",
    delay: 0,
    updatedAt: new Date().toISOString(),
    message: "Flight is operating on schedule.",
  };

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      function closeStream() {
        if (closed) return;

        closed = true;

        if (interval !== undefined) {
          clearInterval(interval);
        }

        request.signal.removeEventListener(
          "abort",
          closeStream
        );

        try {
          controller.close();
        } catch {
          // Stream may already be closed.
        }
      }

      function sendEvent() {
        if (closed) return;

        updateCount += 1;

        let message = "Flight information updated.";

        // Simulate a gate change every third update.
        if (updateCount % 3 === 0) {
          const previousGate = flight.gate;

          gateIndex = (gateIndex + 1) % gates.length;
          flight.gate = gates[gateIndex];

          message = `Gate changed from ${previousGate} to ${flight.gate}.`;
        }

        // Simulate a terminal change every sixth update.
        if (updateCount % 6 === 0) {
          terminalIndex =
            (terminalIndex + 1) % terminals.length;

          flight.terminal = terminals[terminalIndex];

          message = `Terminal changed to ${flight.terminal}.`;
        }

        flight.updatedAt = new Date().toISOString();
        flight.message = message;

        eventId += 1;

        const payload = {
          id: eventId,
          bookingId,
          ...flight,
        };

        const event =
          `id: ${eventId}\n` +
          `data: ${JSON.stringify(payload)}\n\n`;

        try {
          controller.enqueue(encoder.encode(event));
        } catch {
          closeStream();
        }
      }

      request.signal.addEventListener(
        "abort",
        closeStream
      );

      // Send the first event immediately.
      sendEvent();

      // Send subsequent events every 4 seconds.
      interval = setInterval(
        sendEvent,
        UPDATE_INTERVAL
      );
    },

    cancel() {
      closed = true;

      if (interval !== undefined) {
        clearInterval(interval);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
