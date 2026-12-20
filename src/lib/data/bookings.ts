
import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

import type { Booking } from "@/types";

const hotelBookingSchema = z.object({
  hotelId: z.string().min(1),
  hotelName: z.string().min(1),
  destinationSlug: z.string().min(1),
  pricePerNight: z.number().positive(),
  rooms: z.number().int().min(1).max(10),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  nights: z.number().int().positive(),
  subtotal: z.number().nonnegative(),
});

const bookingSchema = z.object({
  id: z.string(),
  userId: z.string(),
  destinationSlug: z.string(),
  nights: z.number().int().positive(),
  amount: z.number().nonnegative(),
  status: z.enum(["pending", "paid", "failed"]),
  hotels: z.array(hotelBookingSchema).optional(),
  orderId: z.string().optional(),
  paymentId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const bookingsSchema = z.array(bookingSchema);

function getBookingsFilePath() {
  return join(process.cwd(), "src", "data", "bookings.json");
}

export async function getAllBookings(): Promise<Booking[]> {
  const fileContent = await readFile(
    getBookingsFilePath(),
    "utf-8"
  );

  const parsedData: unknown = JSON.parse(fileContent);

  return bookingsSchema.parse(parsedData);
}

export async function getBookingById(
  bookingId: string
): Promise<Booking | undefined> {
  const bookings = await getAllBookings();

  return bookings.find((booking) => booking.id === bookingId);
}

export async function getBookingsByUserId(
  userId: string
): Promise<Booking[]> {
  const bookings = await getAllBookings();

  return bookings.filter((booking) => booking.userId === userId);
}

export async function createBooking(
  booking: Booking
): Promise<Booking> {
  const validatedBooking = bookingSchema.parse(booking);
  const bookings = await getAllBookings();

  bookings.push(validatedBooking);

  await writeFile(
    getBookingsFilePath(),
    JSON.stringify(bookings, null, 2),
    "utf-8"
  );

  return validatedBooking;
}

export async function updateBooking(
  bookingId: string,
  updates: Partial<Booking>
): Promise<Booking | undefined> {
  const bookings = await getAllBookings();

  const index = bookings.findIndex(
    (booking) => booking.id === bookingId
  );

  if (index === -1) {
    return undefined;
  }

  const updatedBooking = bookingSchema.parse({
    ...bookings[index],
    ...updates,
  });

  bookings[index] = updatedBooking;

  await writeFile(
    getBookingsFilePath(),
    JSON.stringify(bookings, null, 2),
    "utf-8"
  );

  return updatedBooking;
}
