
export type Role = "traveller" | "agent";

export type BookingStatus = "pending" | "paid" | "failed";

export type StopType =
  | "beach"
  | "restaurant"
  | "attraction"
  | "temple"
  | "nature"
  | "adventure"
  | "shopping"
  | "hotel"
  | "viewpoint";

export interface Stop {
  id: string;
  name: string;
  description: string;
  type: StopType;
  day: number;
  time: string;
  latitude: number;
  longitude: number;
}

export interface Destination {
  slug: string;
  name: string;
  country: string;
  state: string;
  description: string;
  shortDescription: string;
  pricePerNight: number;
  currency: string;
  image: string;
  featured: boolean;
  stops: Stop[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export interface HotelBookingItem {
  hotelId: string;
  hotelName: string;
  destinationSlug: string;
  pricePerNight: number;
  rooms: number;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  subtotal: number;
}

export interface Booking {
  id: string;
  userId: string;
  destinationSlug: string;
  nights: number;
  amount: number;
  status: BookingStatus;
  hotels?: HotelBookingItem[];
  orderId?: string;
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlightEvent {
  bookingId: string;
  flightNumber: string;
  airline: string;
  status: string;
  gate: string;
  terminal: string;
  updatedAt: string;
  message: string;
}

export interface RouteLeg {
  fromStopId: string;
  toStopId: string;
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][];
}

export interface ItineraryRoute {
  destinationSlug: string;
  legs: RouteLeg[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface CreateOrderInput {
  destinationSlug: string;
  nights: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
