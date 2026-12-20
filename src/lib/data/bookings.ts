
import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

import type { Booking } from "@/types";

const bookingSchema = z.object({
  id: z.string(),
  userId: z.string(),
  destinationSlug: z.string(),
  nights: z.number().int().positive(),
  amount: z.number().nonnegative(),
  status: z.enum(["pending", "paid", "failed"]),
  orderId: z.string().optional(),
  paymentId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const bookingsSchema = z.array(bookingSchema);

export async function getAllBookings(): Promise<Booking[]> {
  const filePath = join(process.cwd(), "src", "data", "bookings.json");

  const fileContent = await readFile(filePath, "utf-8");
  const parsedData: unknown = JSON.parse(fileContent);

  return bookingsSchema.parse(parsedData);
}

export async function getBookingsByUserId(
  userId: string
): Promise<Booking[]> {
  const bookings = await getAllBookings();

  return bookings.filter((booking) => booking.userId === userId);
}
